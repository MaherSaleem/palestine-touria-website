"""Check real entry points and RTL navigation with no learner history."""
import os
from playwright.sync_api import sync_playwright
from browser_support import CHROMIUM

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for width in (320, 360, 1280):
        page = browser.new_page(viewport={'width': width, 'height': 800})
        errors = []
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.route('http://localhost/**', lambda route: route.fulfill(
            path=os.environ.get('COURSE_HTML', 'dist/index.html'), content_type='text/html'))
        page.goto('http://localhost/')
        page.evaluate('document.fonts.ready')
        def check():
            assert not errors, errors
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, page.url)
            assert page.locator('#nav a').count() == 4
            assert 'سلسلة الجاهزية' not in page.locator('main').inner_text()
        check()
        assert page.locator('.planJump').evaluate('n=>parseFloat(getComputedStyle(n).paddingLeft)>=40')
        page.locator('.phase .unitLine').nth(9).click()
        page.locator('.backPlan').click()
        page.locator('.courseIntro').click()
        assert 'الدرس 10' in page.locator('.introGo').inner_text()
        page.locator('.introGo button').click()
        assert page.url.endswith('/10/1')
        page.locator('#nav a[href="#/review"]').click()
        links = page.locator('#reviewMenu a').evaluate_all('nodes=>nodes.map(a=>a.hash)')
        assert len(set(links)) == 14
        for href in links:
            page.locator('#reviewMenu a[href="'+href+'"]').click()
            check()
            assert page.url.endswith(href), page.url
            back = page.locator('.reviewNav a[href="#/review"]')
            assert back.locator('svg').count() == 1
            back.click()
            page.locator('#reviewMenu').wait_for()
        print('PASS intro continuation and 14 review links', width)
        page.close()
    browser.close()
