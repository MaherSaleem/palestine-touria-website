"""Timed and early exam submission, including review state and navigation."""
from browser_support import CHROMIUM, ARTIFACTS
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 360, 'height': 660}, is_mobile=True, has_touch=True)
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.route('http://localhost/**', lambda route: route.fulfill(path='Theory.html', content_type='text/html'))
    page.goto('http://localhost/#/exam')
    e = page.evaluate
    def click(selector):
        page.locator(selector).first.click()

    click('#mock')
    click('#random')
    page.locator('#limit').select_option('30')
    assert page.locator('#timerHint').is_visible()
    click('#launch')
    click('.option[onclick="selectAnswer(1)"]')
    click('nav a:nth-child(2)')
    assert e("!!st.open.end && !!$('awayClock') && $('awayClock').innerText.includes(':')")
    assert e('document.documentElement.scrollWidth<=innerWidth')
    page.reload()
    click('.timerNotice button')
    assert page.locator('.chosen').count() == 1
    e('practice();quick()')
    click('.timerNotice button')
    page.reload()
    assert e('run.exam && run.ans[0]===1 && st.shortRun.items.length===5')
    click('.strip .primary')
    click('.option[onclick="selectAnswer(0)"]')
    # An unanswered item that was already wrong must retain its earlier review state.
    old = e("update(run.items[2].id,true);save();run.items[2].id")
    previous = e(f'st.review[{old}]')
    prompts = []
    def dismiss(dialog):
        prompts.append(dialog.message)
        dialog.dismiss()
    page.once('dialog', dismiss)
    click('.earlySubmit')
    assert '28' in prompts[0] and 'صفر' in prompts[0] and 'جاهزية' not in prompts[0]
    assert e('st.history.length===0 && run.ans[0]===1 && run.ans[1]===0')
    page.once('dialog', lambda dialog: dialog.accept())
    click('.earlySubmit')
    assert e('st.history.length===1 && st.history[0].n===1 && !st.open')
    assert e(f'st.wrong.includes({old}) && st.wrong.includes(run.items[0].id) && st.wrong.length===2')
    assert e(f'st.review[{old}]') == previous
    assert e('Object.keys(st.review).length===3')
    assert 'بدون إجابة 28' in page.locator('.scoreBreakdown').inner_text()
    assert page.locator('#corrections ~ .card').count() == 1
    page.reload()
    click('[onclick="retry()"]')
    assert e('run.items.length===1 && run.items[0].id===st.history[0].items[0].id')
    click('.option[onclick="selectAnswer(0)"]')
    click('.shortNav .primary')
    e('review(0)')
    click('.retryUnanswered')
    assert e('run.items.length===28 && run.guided && run.items[0].id===st.history[0].items[2].id')
    assert e('st.history.length===1 && st.wrong.length===1')
    e('exam(40);selectAnswer(0);page(1);selectAnswer(2);run.end=Date.now()+900;save();home()')
    page.wait_for_function('!st.open && st.expired===st.history[0].uid')
    assert e('st.history.length===2 && st.history[0].n===1')
    click('.go')
    assert 'انتهى الوقت' in page.locator('main').inner_text()
    assert 'بدون إجابة 28' in page.locator('.scoreBreakdown').inner_text()
    page.reload()
    assert e('st.history.length===2 && !st.open')
    e('exam(false);run.ans.fill(0,0,28);page(28)')
    page.once('dialog', lambda dialog: dialog.accept())
    click('.earlySubmit')
    assert e('st.history[0].n===28 && streak()===1')
    assert not page.locator('#corrections').count()
    assert page.locator('.retryUnanswered').count()==1
    e('exam(false,true)')
    assert not page.locator('.earlySubmit').count()
    assert not errors, errors
    browser.close()
    print('PASS timer notice, consent, early and automatic submission, saved errors, separate retries and readiness')
