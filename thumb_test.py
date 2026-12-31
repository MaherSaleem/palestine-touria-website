"""Rendered preview labels must be legible or absent; zoom always keeps original labels."""
from pathlib import Path
import os
from browser_support import CHROMIUM, ARTIFACTS
from playwright.sync_api import sync_playwright

html=Path(os.environ.get('COURSE_HTML','Theory.html')).read_bytes()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=CHROMIUM)
    page=browser.new_page(viewport={'width':360,'height':820},has_touch=True)
    page.route('http://localhost/**',lambda r:r.fulfill(body=html,content_type='text/html'))
    page.set_default_timeout(5000)
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    for name,selector,count in [('glossary','.tiny',106),('scenes','.picTile',138)]:
        page.goto('http://localhost/#/'+name)
        page.wait_for_selector(selector)
        assert page.locator(selector).count()==count
        for width in [360,1280,320,360]:
            page.set_viewport_size(dict(width=width,height=820))
            page.evaluate('document.fonts.ready')
            page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(1))))')
            result=page.evaluate("""selector=>{
                let small=0,readable=0,sample=null
                const errors=[]
                document.querySelectorAll(selector).forEach((btn,i)=>{
                    if(!(btn.ariaLabel||btn.innerText.trim()))errors.push(['no button name',i])
                    for(const t of btn.querySelectorAll('svg text')){
                        const css=getComputedStyle(t)
                        const m=t.parentElement.getScreenCTM()
                        const size=parseFloat(css.fontSize)*Math.min(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d))
                        if(size<12){
                            if(css.display!=='none'||t.getBoundingClientRect().width>0)errors.push(['too small',i,t.textContent,size])
                            if(!sample)sample=[i,t.textContent]
                            small++
                        }else{
                            if(css.display==='none'||css.visibility!=='visible')errors.push(['lost symbol',i,t.textContent,size])
                            readable++
                        }
                    }
                })
                if(document.documentElement.scrollWidth>innerWidth)errors.push('overflow')
                return {errors,small,readable,sample}
            }""",selector)
            assert not result['errors'],(name,width,result['errors'][:5])
            assert result['small'] and result['readable'],(name,width,result)
            print('PASS',name,width,result['small'],'hidden,',result['readable'],'readable')
        idx,label=result['sample']
        page.locator(selector).nth(idx).click()
        page.wait_for_selector('dialog[open]')
        assert page.evaluate("""label=>[...document.querySelectorAll('dialog[open] svg text')].some(t=>
            t.textContent===label&&getComputedStyle(t).visibility==='visible'&&t.getBoundingClientRect().width>0)""",label),label
        page.go_back()
        page.wait_for_selector('dialog[open]',state='hidden')
        assert page.url.endswith('#/'+name)
        print('PASS',name,'zoom labels and Back')
    assert not errors,errors
    browser.close()
