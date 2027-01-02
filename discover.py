"""Build the GitHub Pages publication from dist, with a crawlable Arabic reader."""
from html import escape
import json
from pathlib import Path
import re
import shutil
from xml.etree import ElementTree as ET
from playwright.sync_api import sync_playwright
from browser_support import CHROMIUM
from course import compile_course
from indexnow import prepare
from hosted_assets import split_bundle

BASE = 'https://mahersaleem.github.io/palestine-touria-website/'
OUT = Path('_site')
SRC = Path('discover')
BRAND = 'تؤوريا الخصوصي في فلسطين'
SUMMARY = 'تعلّم التؤوريا لرخصة السياقة الخصوصي في فلسطين. شروحات ورسومات متحرّكة للأولوية والمسالك والوقوف، وصور الشاخصات ومعانيها، وأسئلة وامتحانات تجريبية.'
# Public ownership proofs. Keep them in the hosted homepage head across builds.
VERIFICATION = {
    'google-site-verification': 'ciwSgr1Uypc7-TScm7A1X_ZbFQg4DkarWB27on5JJbg',
    'msvalidate.01': 'D84CB57D85538D4F42ACC9DB279AA333',
}
pages = {}


def extract():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=CHROMIUM)
        page = browser.new_page(viewport={'width': 1300, 'height': 1000}, reduced_motion='reduce')
        page.route('http://localhost/**',lambda r:r.fulfill(path='dist/index.html',content_type='text/html'))
        page.goto('http://localhost/')
        page.evaluate('document.fonts.ready')
        data = page.evaluate((SRC/'extract.js').read_text())
        page.evaluate("document.body.innerHTML='<main id=main></main>'")
        render = (SRC/'render.js').read_text()
        for key,img in data['images'].items():
            assert img['alt'] and (img.get('src') or img['width'] and img['height']), key
            img['width'],img['height'] = page.evaluate(render,img)
            assert 0 < img['height'] < 6000, key
            page.locator('#main').screenshot(path=OUT/'images'/f'{key}.png',animations='disabled')
        browser.close()
    return data


def picture(key, root='../../'):
    item = images[key]
    src = f'{root}images/{key}.png'
    alt = escape(item['alt'])
    return (f'<figure><a href="{src}" title="افتح الصورة بحجمها الكامل">'
            f'<img loading="lazy" src="{src}" width="{item["width"]}" height="{item["height"]}" alt="{alt}">'
            f'</a><figcaption>{alt}</figcaption></figure>')


def metadata(path,title,desc,refs,kind):
    url = BASE + path
    pages[path] = list(dict.fromkeys(refs))
    objects = [{'@type':'ImageObject','contentUrl':BASE+'images/'+key+'.png',
                'width':images[key]['width'], 'height':images[key]['height'],
                'caption':images[key]['alt'],'inLanguage':'ar'} for key in pages[path]]
    schema = {'@context':'https://schema.org','@type':kind,'name':title,
              'description':desc,'url':url,'inLanguage':'ar','isAccessibleForFree':True,
              'image':objects}
    if path:
        schema['isPartOf']={'@type':'WebSite','name':BRAND,'url':BASE}
    if kind == 'AboutPage':
        schema.pop('image')
        schema['author'] = {'@type':'Person','name':'Maher Khdeir','url':PROFILE}
    if kind == 'LearningResource':
        schema['learningResourceType'] = 'درس مصوّر'
        schema['educationalLevel'] = 'مبتدئ'
        schema['teaches'] = title.split(' | ')[0]
    preview = next((im for im in objects if im['width'] >= 1200), objects[0] if objects else None)
    tags = {'description':desc,'robots':'index,follow,max-image-preview:large',
            'og:locale':'ar_PS','og:title':title,'og:site_name':BRAND,
            'og:type':'article' if kind=='LearningResource' else 'website',
            'og:description':desc,'og:url':url,'twitter:card':'summary_large_image'}
    if not path:
        tags.update(VERIFICATION)
    if not preview:
        tags['twitter:card'] = 'summary'
    if preview:
        tags.update({'og:image:width':str(preview['width']), 'og:image:height':str(preview['height']),
                     'twitter:image':preview['contentUrl'], 'twitter:image:alt':preview['caption']})
        tags.update({'og:image':preview['contentUrl'],'og:image:alt':preview['caption']})
    head = f'<link rel="canonical" href="{url}">'
    for k,v in tags.items():
        attr = 'property' if k.startswith('og:') else 'name'
        head += f'<meta {attr}="{k}" content="{escape(v)}">\n'
    return head + '<script type="application/ld+json">' + json.dumps(schema,ensure_ascii=False).replace('<',r'\u003c') + '</script>'


# Keep descriptive on-page headings while avoiding duplicated search branding.
SEARCH_TITLES = {
    'lessons/11/': 'أولوية المرور في المفترقات | '+BRAND,
    'lessons/26/': 'اتجاه العجلات عند الوقوف على منحدر | تؤوريا فلسطين',
    'practice/': 'نماذج وأسئلة امتحان التؤوريا الخصوصي في فلسطين',
    'signs/road/': 'دهان الشارع والرصيف | '+BRAND,
    'signs/markers/': 'الحواجز والعلامات المساعدة | '+BRAND,
}


def write_page(path,title,desc,refs,content,script='',kind='LearningResource'):
    folder = OUT/path
    folder.mkdir(parents=True,exist_ok=True)
    root = '../'*path.count('/')
    content = content.replace('<img loading="lazy"', '<img loading="eager"', 1)
    page_title = SEARCH_TITLES.get(path, title+' | '+BRAND)
    meta = metadata(path,page_title,desc,refs,kind)
    if kind == 'AboutPage':
        footer = f'<footer><a href="{root}#/references">مراجع الموقع</a></footer>'
    else:
        footer = f'''<footer>مادة تدريبية مستقلة لرخصة الخصوصي في فلسطين. راجع النصوص الأصلية عند اختلاف المصادر.
<nav><a href="https://al-shawa.ps/Content/subject9.pdf">منهاج الخصوصي 2015</a>
<a href="https://roknramalha.com/file/palestine-traffic-signs-ministry.pdf">منهاج الشاخصات 2022</a>
<a href="https://maqam.najah.edu/legislation/79/">قانون المرور</a>
<a href="https://maqam.najah.edu/legislation/784/">اللائحة التنفيذية</a>
<a href="{root}#/references">كل المراجع</a><a href="{root}Theory.pdf">كتاب الدراسة PDF</a></nav></footer>'''
    # A short path back to the relevant part of the long illustrated guide.
    guide_link = f'<a href="{root}guide/">فهرس الدروس والصور</a>'
    if path.startswith(('lessons/', 'signs/')):
        if path.startswith('lessons/'):
            number = int(path.split('/')[1])
            start, _, topic = next(row for row in compile_course()[1] if row[0] < number <= row[1])
            anchor, label = f'topic-{start+1}', escape(topic)
        else:
            anchor, label = 'signs', 'الشاخصات'
        guide_link = (f'<span class="guideTrail"><a href="{root}guide/">الفهرس</a>'
                      f'<span aria-hidden="true">‹</span><a href="{root}guide/#{anchor}">{label}</a></span>')
    (folder/'index.html').write_text(f'''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(page_title)}</title>{meta}
<link rel="preload" href="{root}400.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="{root}reader.css"></head>
<body><header><nav><a href="{root}">{BRAND}</a>
{guide_link}</nav></header>
<main><h1>{escape(title)}</h1>{content}</main>
{footer}
{script}</body></html>''')


# Cross-links belong beside the illustrated decision, outside the graded app.
RELATED_IDEAS = {
    (2, 1): (11, 1, 'كيف بتطبّق قاعدة اليمين من مقعد السائق؟'),
    (6, 3): (11, 2, 'شوف كيف شاخصة «قف» بتغيّر الأولوية بالمفترق'),
    (8, 5): (11, 3, 'كيف بترتّب مرور ثلاث مركبات بالمفترق؟'),
    (11, 1): (2, 1, 'كيف بتحدّد من وين جاية المركبة الزرقاء؟'),
    (11, 2): (6, 3, 'راجع الفرق بين «قف» و«أعطِ حق الأولوية»'),
    (13, 2): (11, 3, 'راجع ترتيب المرور بالمفترق خطوة خطوة'),
    (22, 1): (19, 1, 'شوف كيف بتنحجب الرؤية عند ممرّ المشاة'),
    (26, 1): (23, 3, 'شو بتعني ألوان الرصيف؟'),
}


PROFILE = 'https://www.linkedin.com/in/maher-khdeir/'


def about():
    desc = 'موقع مجاني ومستقل للتحضير لامتحان التؤوريا الخصوصي في فلسطين.'
    content = (f'<p>{desc}</p><p>إعداد وتطوير <bdi lang="en">Maher Khdeir</bdi>'
               f' · <a href="{PROFILE}" rel="noreferrer">لينكدإن</a></p>')
    write_page('about/', 'عن المشروع', desc, [], content, kind='AboutPage')


def guides(data):
    lessons = data['lessons']
    index = '<p>'+SUMMARY+'</p><a class="action" href="../#/intro">ابدأ من المقدّمة ←</a>'
    index += '''<h2>شو بدّك تراجع اليوم؟</h2><ul>
<li><a href="../lessons/11/">أولوية المرور في المفترقات — مين بمرّ أوّل؟</a></li>
<li><a href="../lessons/23/">شو الفرق بين الوقوف والتوقّف؟</a></li>
<li><a href="../lessons/26/#idea-3">لو وقفت على منحدر، لوين بتلفّ العجلات؟</a></li>
<li><a href="../practice/">أسئلة ونماذج امتحان التؤوريا الفلسطيني</a></li></ul>'''
    index += '<h2 id="signs">إشارات المرور الفلسطينية ومعانيها</h2><p>شوف وين رأس المثلّث. قارن بين <a href="../signs/triangles/">مثلّثات التحذير</a> ورأسها لفوق، و<a href="../lessons/6/#idea-2">شاخصة «أعطِ حق الأولوية»</a> ورأسها لتحت.</p><div class="groups">'
    for group in data['shapes']:
        slug = group['slug']
        title = 'شاخصات المرور في فلسطين — '+group['name']
        index += f'<a href="../signs/{slug}/"><img width="76" height="76" src="../images/sign-{group["pic"]}.png" alt="">{group["name"]}</a>'
        rows = group['rule'].split('|')
        explanation = ''.join('<li>'+escape(t.replace('=',' — '))+'</li>' for t in rows)
        refs = ['sign-'+str(k) for k in group['ids']]
        content = (f'<ul>{explanation}</ul><div class="signs">'+''.join(map(picture,refs))+
                   f'</div><a class="action" href="../../#/signs/{slug}">راجع المجموعة في التطبيق ←</a>')
        related = {'priority':6, 'rail':21, 'road':5, 'lights':8, 'triangles':3,
                   'red':4, 'blue':4, 'boards':1, 'end':16, 'markers':1}[slug]
        content += f'<p>شوف كمان <a href="../../lessons/{related}/">{escape(lessons[related-1]["title"])}</a></p>'
        if slug == 'priority':
            content += '<p><a href="../../lessons/11/#idea-2">كيف بتغيّر الشاخصة حق الأولوية بالمفترق؟</a></p>'
        write_page('signs/'+slug+'/',title,rows[0].replace('=',' — '),refs,content)
    index += '</div>'
    for start,end,chapter in compile_course()[1]:
        index += f'<h2 id="topic-{start+1}">{chapter}</h2><ol start="{start+1}">'
        for i in range(start,end):
            index += f'<li><a href="../lessons/{i+1}/">{escape(lessons[i]["title"])}</a></li>'
        index += '</ol>'
    index += '<p><a href="../about/">عن المشروع ومصادر الشرح</a></p>'
    cover = [k for k in data['lessons'][1]['cards'][0]['refs'] if k.startswith('idea-')]
    assert cover
    write_page('guide/','دروس التؤوريا بالصور والشاخصات','فهرس 36 درس لتعليم السياقة في فلسطين. اختار موضوع، شوف الشاخصات حسب شكلها، وتابع حركة المركبات خطوة خطوة.',
               ['sign-'+str(g['pic']) for g in data['shapes']],index,kind='CollectionPage')
    practice = '''<p>التؤوريا هي امتحان السياقة النظري. هون بتقدر تتدرّب مجانًا على أسئلة فئة الخصوصي في فلسطين. الأسئلة مش نسخة رسمية من امتحان الوزارة.</p>
<h2>تدريب ولا امتحان تجريبي؟</h2>
<p>بالتدريب بتشوف الجواب وشرحه بعد كل سؤال، وما بتقدر تغيّر إجابتك.
بالامتحان التجريبي بتقدر تغيّر إجاباتك على الـ30 سؤال وبتشوف النتيجة بعد التسليم.</p>
<a class="action" href="../#/exam">افتح الامتحانات ←</a>
<h2>كيف أعيد نفس النموذج؟</h2>
<p>بعد ما تختار طريقة الحل، اضغط «بدي أختار نموذج» واختار رقمه من 1 إلى 20. نفس الرقم برجعك لنفس الأسئلة.
ولو بدّك تشكيلة مختلفة، اختار «اختارلي أسئلة عشوائية».</p>
<a href="../#/exam/models">تدرّب على نموذج ثابت</a>
<h2>جرّب هالموقف قبل الامتحان</h2>
<p>إنت سائق الخضراء. وين الزرقاء بالنسبة إلك؟ حدّد اليمين من مقعد السائق، وبعدين شوف الحركة بالدرس.</p>'''
    practice += picture('idea-30-1', '../')
    practice += '''<p>الزرقاء جاية من يمين سائق الخضراء، حتى لو سهمها رايح لليسار.
<a href="../lessons/11/">شوف مين بمرّ أوّل بالمفترق وليش</a>.</p>
<h2>شو أراجع إذا لخبطت بالسؤال؟</h2>
<ul><li>كيف بتفرّق بين التحذير من «قف» ووجوب التوقّف؟ شوف <a href="../signs/triangles/">مثلّث «أمامك شاخصة قف»</a> وقارنه مع <a href="../signs/priority/">شاخصة «قف» نفسها</a>.</li>
<li>إذا كان السؤال عن الوقوف على منحدر، حدّد إذا السيارة طالعة أو نازلة وإذا في رصيف. <a href="../lessons/26/#idea-3">شوف اتجاه العجلات بالحالات الثلاث</a>.</li></ul>'''
    write_page('practice/', 'نماذج امتحان التؤوريا الفلسطيني وأسئلة تدريبية',
               'تدرّب على امتحان الخصوصي في فلسطين. اختار نموذج ثابت أو امتحان عشوائي، وشوف متى تستخدم التصحيح الفوري ومتى تجرّب المحاكاة.',
               ['idea-30-1'], practice)
    for number,lesson in enumerate(lessons,1):
        cards = lesson['cards']
        names = '، '.join(c['label'] for c in cards)
        intro = lesson.get('intro')
        # Put the conditions before the illustration, even without a player.
        if number == 11:
            intro = ('بمفترق بين طريقين معبّدتين، إذا ما في شرطي أو إشارة ضوئية أو شاخصة بتنظّم الأولوية، '
                    'أعطِ حق الأولوية للي جاي من يمينك. حدّد يمينك من مقعد السائق.')
        elif number == 26:
            intro = ('إذا صفّيت عاليمين، وجّه العجلات الأمامية نحو الرصيف بالنزلة، ونحو وسط الطريق بالطلعة مع رصيف، '
                    'ونحو الحافّة بالطلعة بدون رصيف. فعّل فرامل الوقوف بكل حالة.')
        desc = intro or 'شرح بالصور في درس «'+lesson['title']+'» يشمل '+names+'.'
        body = f'<p>{escape(desc)}</p><a class="action" href="../../#/study/{number}/1">افتح الدرس مع الأسئلة ←</a>'
        if number == 11:
            body += '<p>الطريق المعبّدة يعني طريق مجهّزة للسير، زيّ الطريق المزفّتة.</p>'
        body += '<ol>'+''.join(f'<li><a href="#idea-{j}">{escape(c["name"])}</a></li>' for j,c in enumerate(cards,1))+'</ol>'
        refs, timelines = [], {}
        for j,card in enumerate(cards,1):
            refs.extend(card['refs'])
            html = re.sub(r'@@([A-Za-z0-9-]+)@@',lambda m:picture(m[1]),card['html'])
            assert '@@' not in html
            for key in re.findall(r'class="sample" data-id="(\d+)"',html):
                if key in data['motion']:
                    timelines[key] = data['motion'][key]
            if (number, j) in RELATED_IDEAS:
                target, idea, label = RELATED_IDEAS[number, j]
                assert 1 <= idea <= len(lessons[target-1]['cards'])
                html += f'<p><a href="../{target}/#idea-{idea}">{escape(label)}</a></p>'
            body += f'<article id="idea-{j}"><h2>{escape(card["name"])}</h2>{html}<a href="../../#/study/{number}/{j}">افتح هالشرح في الدرس ←</a></article>'
        if number < len(lessons):
            body += f'<a class="action" href="../{number+1}/">الدرس التالي — {escape(lessons[number]["title"])} ←</a>'
        script = ''
        if timelines:
            blob = json.dumps(timelines,ensure_ascii=False).replace('<',r'\u003c')
            script = f'<script id="timelines" type="application/json">{blob}</script><script src="../../reader.js"></script>'
        if number == 23:
            body += '''<p>للمراجعة، شوف تعريف الوقوف في
<a href="https://maqam.najah.edu/legislation/79/">قانون المرور، المادة 1</a>،
والشاخصتين 329 و330 في <a href="https://roknramalha.com/file/palestine-traffic-signs-ministry.pdf#page=18">منهاج الشاخصات، ص 18</a>.</p>'''
        title = {11:'أولوية المرور في المفترقات — مين بمرّ أوّل؟',
                 23:'شو الفرق بين الوقوف والتوقّف؟',
                 26:'الوقوف على منحدر — لوين بتلفّ العجلات؟'}.get(number,lesson['title'])
        body += '<nav><a href="../../practice/">تدرّب على أسئلة التؤوريا</a>'
        if number > 1:
            body += f'<a href="../{number-1}/">الدرس السابق — {escape(lessons[number-2]["title"])}</a>'
        body += '</nav>'
        if not intro and len(desc)>155:
            desc = 'درس مصوّر عن '+lesson['title']+'، من أمثلته '+cards[0]['name']+' و'+cards[1]['name']+'.'
        write_page(f'lessons/{number}/',title,desc,refs,body,script)
    return cover


def publish(data):
    global images
    images = data['images']
    cover = guides(data)
    about()
    html = Path('dist/index.html').read_text()
    # Verification clients require literal elements even where HTML allows omission.
    html = html.replace('<meta charset=', '<head><meta charset=', 1)
    html = html.replace('</style>', '</style></head><body>', 1)
    html = html.replace('</script></html>', '</script></body></html>', 1)
    html = split_bundle(html, OUT, images)
    meta = metadata('',BRAND,SUMMARY,cover,'WebSite')
    intro = f'<h1>{BRAND}</h1><p>{SUMMARY}</p><a href="guide/">تصفّح الدروس والشاخصات بالصور</a>'
    # Provide a usable starting point even if the interactive course cannot load.
    intro += '''<h2>مراجعة بالصور</h2><ul>
<li>بالمفترق، <a href="lessons/11/">مين بمرّ أوّل؟</a> وكيف بتغيّر <a href="signs/priority/">شاخصات الأولوية</a> القرار؟</li>
<li>شو بتعني <a href="signs/triangles/">الرموز جوّا مثلّثات التحذير</a>؟</li>
<li>كيف بتوجّه العجلات عند <a href="lessons/26/#idea-3">الوقوف على منحدر</a>؟</li>
</ul><a href="Theory.pdf">كتاب الدراسة PDF</a>'''
    # JS replaces the initial panel. Keep resource links on the home and review hubs.
    destinations = [('guide/', 'فهرس الدروس والشاخصات بالصور ←'),
                    ('practice/', 'نماذج الامتحان ←'), ('about/', 'عن المشروع')]
    links = ' '.join(f'<a style="display:inline-block;padding:12px;font-weight:700" href="{url}">{label}</a>'
                     for url,label in destinations)
    footer = f'<footer class="siteLinks" style="text-align:center;padding:20px 12px 100px">{links}</footer>'
    html = html.replace('</title>','</title>'+meta,1).replace('<main id="main"></main>',
        '<main id="main">'+intro+'</main>'+footer)
    (OUT/'index.html').write_text(html)
    for f in ('400.ttf','700.ttf'):
        shutil.copyfile(Path('assets')/f,OUT/f)
    shutil.copyfile('license',OUT/'font-license.txt')
    shutil.copyfile('dist/Theory.pdf',OUT/'Theory.pdf')
    (OUT/'reader.css').write_text((SRC/'reader.css').read_text()+Path('player.css').read_text())
    driving = Path('driving.js').read_text()
    player = driving[driving.index('let frame=0,playing=null'):driving.index('function roadSafety(')]
    (OUT/'reader.js').write_text((SRC/'reader.js').read_text()+'\n'+player)
    sitemap = ET.Element('urlset',xmlns='http://www.sitemaps.org/schemas/sitemap/0.9',
                         attrib={'xmlns:image':'http://www.google.com/schemas/sitemap-image/1.1'})
    for path,refs in [*pages.items(),('Theory.pdf',[])]:
        item = ET.SubElement(sitemap,'url')
        ET.SubElement(item,'loc').text = BASE+path
        for key in refs:
            img = ET.SubElement(item,'image:image')
            ET.SubElement(img,'image:loc').text = BASE+'images/'+key+'.png'
    ET.indent(sitemap)
    ET.ElementTree(sitemap).write(OUT/'sitemap.xml',encoding='utf-8',xml_declaration=True)
    assert len(pages)==50 and set(images)==set().union(*pages.values())
    prepare(OUT, BASE, pages)
    print(len(pages),'HTML pages,',len(images),'illustrations,',len(data['motion']),'motion transcripts')


if __name__ == '__main__':
    (OUT/'images').mkdir(parents=True, exist_ok=True)
    publish(extract())
