from browser_support import CHROMIUM, ARTIFACTS
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':844})
 p.on('pageerror',lambda e:print('ERROR',e))
 p.set_default_timeout(12000)
 p.route('http://localhost/**',lambda route:route.fulfill(path='Theory.html',content_type='text/html'));p.goto('http://localhost/')
 e=p.evaluate
 def snap(k):
  e("document.fonts.ready");p.screenshot(path=ARTIFACTS.as_posix()+'/'+k+'.png')
 snap('first')
 p.locator('.go').click();snap('first2')
 p.locator('.primary').first.click();snap('first3')
 p.locator('.primary').first.click();p.locator('.option').first.click();p.locator('.primary').first.click()
 e('lesson(10,2)');snap('first4')
 e('practice()');p.locator('#mock').click();p.locator('#random').check();p.locator('#launch').click();e('selectAnswer(0)');p.reload();e('resume()')
 print(e('run.ans[0]'))
 e('for(let i=1;i<30;i++){page(i);selectAnswer(i<25?0:1)};finish()');print(e('st.history[0].n'),e('st.wrong.length'))
 e('retry()');print(e('run.items.length'));e('atlas()');print(e('document.images.length'))
 print(e('''()=>{let errors=[];for(let i=0;i<units.length;i++){lesson(i);if(document.documentElement.scrollWidth>390||document.querySelectorAll('.concept').length!==lengthOf(i))errors.push(i)}return errors}'''))
 for cmd in ['refs(1)','home()','dictionary()','intro()','compareSigns()','practice()','atlas()']:
  e(cmd);print(cmd,e("document.documentElement.scrollWidth"))
 p.set_viewport_size({'width':1140,'height':825});e('home()');snap('desktop')
