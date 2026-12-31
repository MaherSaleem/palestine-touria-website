"""Test the Pages bundle at its real project subpath with a clean browser context."""
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET
import mimetypes
from playwright.sync_api import sync_playwright
from discover import OUT,BASE,CHROMIUM

urls = [n.text for n in ET.parse(OUT/'sitemap.xml').iterfind('.//{*}loc')]
assert len(set(urls))==357
for url in urls:
    assert url.startswith(BASE)
    assert (OUT/url[len(BASE):]/'index.html' if url.endswith('/') else OUT/url[len(BASE):]).stat().st_size
errors=[]
def serve(route):
    path = urlsplit(route.request.url).path
    prefix = urlsplit(BASE).path
    assert path.startswith(prefix), path
    f = OUT / path[len(prefix):]
    if f.is_dir(): f=f/'index.html'
    assert f.is_file(),f
    route.fulfill(path=f,content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=CHROMIUM)
    for width in (360,1280):
        tab=browser.new_page(viewport={'width':width,'height':850})
        tab.route('**/*',serve)
        tab.on('pageerror',lambda e:errors.append(str(e)))
        count=0
        for url in sorted(set(urls)):
            if not url.endswith('/'): continue
            tab.goto(url)
            tab.evaluate('document.fonts.ready')
            failures=tab.evaluate('''async () => {
              const errors=[];
              const data=JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
              if (data.url!==location.href || document.querySelector('link[rel=canonical]').href!==location.href) errors.push('metadata')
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
            if url.endswith(('/lessons/26/','/guide/','/lessons/1/','/lessons/24/','/lessons/2/')):
                tab.screenshot(path=f'.qa/reader-{url.split("/")[-2]}-{width}.png')
        assert count==91,count
        tab.goto(BASE+'lessons/26/#idea-3')
        tab.locator('#idea-3>a').click()
        tab.wait_for_url(BASE+'#/study/26/3',timeout=5000)
        tab.wait_for_selector('#concept2',timeout=5000)
        print(width,count,'players exercised. Errors:',errors[:6],flush=True)
        tab.close()
    browser.close()
assert not errors,errors[:10]
