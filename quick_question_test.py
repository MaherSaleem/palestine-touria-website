"""Keep the ungraded inline question visually distinct without changing scores."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
from browser_support import ARTIFACTS, CHROMIUM

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=CHROMIUM)
    html = Path(os.getenv('COURSE_HTML', 'Theory.html')).read_bytes()
    for width in (320, 360, 1280):
        page = browser.new_page(viewport={'width': width, 'height': 875},
                                is_mobile=width < 500, has_touch=width < 500)
        page.route('http://localhost/**', lambda r: r.fulfill(body=html, content_type='text/html'))
        page.goto('http://localhost/#/study/9/1')
        page.evaluate('document.fonts.ready')
        def check(selector, name):
            item = page.locator(selector).first
            assert 'سؤال سريع' in item.locator('.tryHeading').inner_text()
            assert item.evaluate("el=>getComputedStyle(el).backgroundColor") == 'rgb(237, 246, 255)'
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            item.screenshot(path=ARTIFACTS / f'{name}-{width}.png')
            return item
        state = 'JSON.stringify([st.done,st.wrong,st.trials,st.review,st.history])'
        before = page.evaluate(state)
        panel = check('.ideaTry', 'question')
        assert 'بدون علامة' not in panel.inner_text()
        panel.locator('button').first.click()
        assert panel.locator('.tryReason').is_visible()
        panel.locator('button').nth(1).click()
        assert panel.locator('.rightReason').is_visible()
        assert page.evaluate(state) == before
        page.evaluate('lesson(5)')
        check('.compareTry', 'compare')
        page.evaluate('intro()')
        check('.difference', 'intro')
        print('PASS inline questions, immediate feedback and unchanged progress', width)
        page.close()
    browser.close()
