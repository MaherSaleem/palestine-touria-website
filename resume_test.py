"""Home should preserve both the reading location and a separate exam session."""
from browser_support import CHROMIUM, ARTIFACTS
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox'])
    for width in (320, 390, 768, 1280):
        page = browser.new_page(viewport={'width':width,'height':800})
        page.set_default_timeout(5000)
        errors = []
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.route('http://localhost/**',lambda r:r.fulfill(path='Theory.html',content_type='text/html'))
        page.goto('http://localhost/')
        e = page.evaluate
        def click(selector):
            page.locator(selector).first.click()
        assert page.locator('.hero button').count()==1
        e('exam(false,true);selectAnswer(0);page(1);selectAnswer(1);home()')
        assert 'ابدأ بالمقدّمة' in page.locator('.studyLink').inner_text()
        click('.studyLink')
        page.wait_for_url('**/#/intro')
        e('lesson(9,2);home()')
        page.reload()
        assert 'كمّل الدرس 10' in page.locator('.studyLink').inner_text()
        assert 'كمّل التدريب' in page.locator('.go').inner_text()
        assert e("""[...document.querySelectorAll('.resumeActions button')].every(b=>{
            const r=b.getBoundingClientRect()
            return r.left>=0 && r.right<=innerWidth && r.height>=44 && r.bottom<=innerHeight
        })""")
        click('.studyLink')
        page.wait_for_url('**/#/study/10/1')
        click('.backPlan')
        click('.go')
        assert e('run.pos===1 && run.ans[0]===0 && run.ans[1]===1')
        e('run.ans.fill(0);finish();home()')
        assert not page.locator('.studyLink').count()
        e('lesson(0,1);exam(30);selectAnswer(0);home()')
        assert 'كمّل الامتحان' in page.locator('.go').inner_text()
        assert ':' in page.locator('#awayClock').inner_text()
        click('.studyLink')
        page.wait_for_url('**/#/study/1/1')
        assert page.locator('#awayClock').is_visible()
        e('st.open.end=Date.now()-1;save()')
        page.wait_for_function('!st.open && st.history[0].n===1')
        assert 'انتهى وقت' in page.locator('#timerNotice').inner_text()
        click('.backPlan')
        assert not page.locator('.studyLink').count()
        assert 'شوف النتيجة' in page.locator('.go').inner_text()
        click('.go')
        e('quick();home()')
        assert 'كمّل التدريب القصير' in page.locator('.go').inner_text()
        click('.go')
        assert e('run===st.shortRun')
        assert not errors,errors
        print('PASS dual resume and expiry while reading',width)
        page.close()
    browser.close()
