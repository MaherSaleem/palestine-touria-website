"""Test the Pages bundle at its real project subpath with a clean browser context."""
from pathlib import Path
from urllib.parse import urlsplit
from sitemap_check import validate
import mimetypes
from playwright.sync_api import sync_playwright
from discover import OUT,BASE,CHROMIUM,VERIFICATION
from indexnow import KEY, MANIFEST, payload
import json

assert (OUT/(KEY+'.txt')).read_text() == KEY
paths = json.loads((OUT/MANIFEST).read_text())
assert payload(BASE,paths)['keyLocation'] == BASE+KEY+'.txt'
for bad in ('../', '/other/', 'https://other/', '%2e%2e/'):
    try:
        payload(BASE,[bad])
    except ValueError:
        continue
    raise AssertionError(bad)
raw = (OUT/'index.html').read_text()
assert raw.index('<head>') < raw.index('</head>') < raw.index('<body>') < raw.index('</body>')
home = raw.split('<head>',1)[1].split('</head>',1)[0]
for name, value in VERIFICATION.items():
    assert home.count(f'<meta name="{name}" content="{value}">') == 1

locations, images = validate((OUT/'sitemap.xml').read_bytes())
urls = locations | images
assert len(locations)==51 and len(images)==308
for url in urls:
    assert url.startswith(BASE)
    assert (OUT/url[len(BASE):]/'index.html' if url.endswith('/') else OUT/url[len(BASE):]).stat().st_size
assert {BASE+p for p in paths} == {url for url in urls if url.endswith('/')}
errors=[]
def serve(route):
    path = urlsplit(route.request.url).path
    prefix = urlsplit(BASE).path
    assert path.startswith(prefix), path
    f = OUT / path[len(prefix):]
    if f.is_dir(): f=f/'index.html'
    assert f.is_file(),f
    route.fulfill(path=f,content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')

def check_hosted(browser):
    assert len(raw.encode()) < 32000
    portable=Path('dist/index.html').read_bytes()
    assert b'<script src=' not in portable and b'data:font/ttf;base64,' in portable
    tab=browser.new_page(viewport={'width':360,'height':800})
    tab.on('pageerror',lambda e:errors.append(str(e)))
    tab.route('**/*',serve)
    # Start with an embedded app, then serve the Pages release at the same origin.
    tab.route(BASE,lambda route:route.fulfill(body=portable,content_type='text/html'), times=1)
    tab.goto(BASE)
    snapshot="""()=>JSON.stringify([
      signs.map(s=>signSource(s.k)), all.map(x=>[x.id,x.q]),
      units.map(([,ideas],i)=>ideas.map((_,j)=>readingCard(i,j)))
    ])"""
    before=tab.evaluate(snapshot)
    tab.evaluate('lesson(1)')
    tab.locator('#concept0 .saveIdea').click()
    tab.evaluate('beginTest(1);answerStudy(1);advanceStudy();home()')
    state="JSON.stringify([st.ideaKeys,st.trials,st.done,st.wrong])"
    saved=tab.evaluate(state)
    assert tab.evaluate("st.ideaKeys.includes('36') && !!st.trials[1] && !!localStorage.getItem('ps-theory-v2')")
    tab.reload()
    assert tab.evaluate("!!document.querySelector('script[src*=\"course.js\"]')")
    assert tab.evaluate(state)==saved
    tab.evaluate('document.fonts.ready')
    assert tab.evaluate("document.fonts.check('17px Readex')")
    tab.evaluate("st.ideaKeys=[]")
    assert tab.evaluate(snapshot)==before
    tab.close()
    print('Portable and hosted signs, questions, lesson markup and progress match')


def check_static_entries(browser):
    tab=browser.new_page(java_script_enabled=False,viewport={'width':360,'height':800})
    tab.route('**/*',serve)
    for path in ('','guide/','practice/'):
        tab.goto(BASE+path)
        links=tab.evaluate("Array.from(document.links).filter(a=>a.innerText.trim() && a.getClientRects().length).map(a=>a.href.split('#')[0])")
        for target in ('lessons/11/','lessons/26/','signs/triangles/','signs/priority/','Theory.pdf'):
            assert BASE+target in links, (path,target)
        assert tab.evaluate('document.documentElement.scrollWidth <= innerWidth'), path
        if path in ('','guide/'):
            assert BASE+'about/' in links
        if path=='guide/':
            groups=tab.locator('.groups a')
            assert groups.count()==10
            for link in groups.all():
                assert link.locator('img').get_attribute('alt')==''
                name=link.inner_text().strip()
                assert name and tab.locator('.groups').get_by_role('link',name=name,exact=True).count()==1, name
    # The answer and all qualifications must travel together in plain HTML.
    for number,terms in {
        11: ('طريقين معبّدتين','شرطي','إشارة ضوئية','شاخصة','من يمينك','مقعد السائق'),
        26: ('صفّيت عاليمين','نحو الرصيف بالنزلة','نحو وسط الطريق بالطلعة مع رصيف',
             'نحو الحافّة بالطلعة بدون رصيف','فرامل الوقوف'),
    }.items():
        tab.goto(BASE+f'lessons/{number}/')
        summary=tab.locator('main > p').first.inner_text()
        assert all(term in summary for term in terms), summary
        assert tab.locator('meta[name=description]').get_attribute('content') == summary
        assert tab.locator('article .steps').count()>0
    tab.close()


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=CHROMIUM)
    check_static_entries(browser)
    check_hosted(browser)
    for width in (360,1280):
        tab=browser.new_page(viewport={'width':width,'height':850})
        tab.route('**/*',serve)
        tab.on('pageerror',lambda e:errors.append(str(e)))
        count=0
        links={}
        anchors={}
        targets=set()
        descriptions=set()
        titles=set()
        for url in sorted(set(urls)):
            if not url.endswith('/'): continue
            tab.goto(url)
            tab.evaluate('document.fonts.ready')
            links[url]=tab.evaluate("Array.from(document.links, a=>a.href.split('#')[0])")
            anchors[url]=set(tab.locator('article[id]').evaluate_all('nodes=>nodes.map(n=>n.id)'))
            targets.update(tab.evaluate('Array.from(document.links, a=>a.href).filter(s=>s.includes("#idea-"))'))
            desc=tab.locator('meta[name=description]').get_attribute('content')
            assert desc and desc not in descriptions, url
            descriptions.add(desc)
            assert tab.title() and tab.title() not in titles, url
            titles.add(tab.title())
            if url in {BASE+p for p in ('practice/','signs/road/','signs/markers/')}:
                assert len(tab.title()) <= 60, url
                assert tab.locator('meta[property="og:title"]').get_attribute('content') == tab.title()
                assert json.loads(tab.locator('script[type="application/ld+json"]').text_content())['name'] == tab.title()
            if url==BASE+'about/':
                author=json.loads(tab.locator('script[type="application/ld+json"]').text_content())['author']
                profile=tab.get_by_role('link',name='لينكدإن',exact=True)
                assert tab.locator('main bdi').inner_text()==author['name']
                assert not tab.locator('main figure, main h2').count()
                assert author['name']=='Maher Khdeir'
                assert profile.get_attribute('href')==author['url']=='https://www.linkedin.com/in/maher-khdeir/'
            failures=tab.evaluate('''async () => {
              const errors=[];
              const data=JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
              if (data.url!==location.href || document.querySelector('link[rel=canonical]').href!==location.href) errors.push('metadata')
              if(document.querySelectorAll('h1').length!==1)errors.push('heading')
              if(data['@type']==='AboutPage'){
                if(data.image || document.images.length)errors.push('unexpected about image')
              }else if(!document.querySelector('meta[property="og:image"]') || !data.image.length)errors.push('preview')
              if(data.isPartOf && data.image){
                for(const item of data.image){
                  const img=Array.from(document.images).find(im=>im.src===item.contentUrl)
                  if(!img || !item.caption || item['@type']!=='ImageObject') errors.push('image schema')
                  if(img?.closest('figure') && img.alt!==item.caption)errors.push('caption')
                }
              }
              for(const steps of document.querySelectorAll('.steps')){
                if(!steps.textContent.trim() || !steps.closest('.sample').querySelector('figure img'))errors.push('transcript')
              }
              if(document.documentElement.scrollWidth>innerWidth)errors.push('overflow')
              for(const im of document.images){
                im.loading='eager'
                await im.decode()
                if(!im.alt && !im.closest('.groups') && im.src.includes('/images/'))errors.push('missing alt')
              }
              if(location.href.includes('/lessons/')){
                for(const p of document.querySelectorAll('.motion')){
                  if(p.hidden)errors.push('hidden motion')
                  p.querySelector('.drivePlay').click()
                  const range=p.querySelector('input')
                  range.value=520
                  range.dispatchEvent(new Event('input',{bubbles:true}))
                  if(!p.querySelector('.motionText').textContent || !p.closest('.sample').querySelector('svg'))errors.push('failed player')
                  p.querySelector('.restart').click()
                }
              }
              return errors
            }''')
            if failures:errors.append([url,failures])
            count+=tab.locator('.motion').count()
            if url.endswith(('/about/','/practice/','/lessons/26/','/guide/','/lessons/1/','/lessons/24/','/lessons/2/')):
                tab.screenshot(path=f'.qa/reader-{url.split("/")[-2]}-{width}.png')
        for target in targets:
            page_url, anchor=target.split('#')
            assert anchor in anchors[page_url], target
        for path in ('lessons/2/', 'lessons/6/', 'lessons/8/', 'lessons/13/', 'signs/priority/'):
            assert BASE+'lessons/11/' in links[BASE+path], path
        reachable={BASE}
        while True:
            more={link for page in reachable for link in links.get(page,[]) if link.startswith(BASE)}
            if more <= reachable: break
            reachable.update(more)
        assert set(links) <= reachable, set(links)-reachable
        assert count==91,count
        tab.goto(BASE+'lessons/26/#idea-3')
        tab.locator('#idea-3>a').click()
        tab.wait_for_url(BASE+'#/study/26/3',timeout=5000)
        tab.wait_for_selector('#concept2',timeout=5000)
        print(width,count,'players exercised. Errors:',errors[:6],flush=True)
        tab.close()
    browser.close()
assert not errors,errors[:10]
