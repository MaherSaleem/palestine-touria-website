"""Run the reported review paths in isolated browser contexts."""
from browser_support import CHROMIUM, ARTIFACTS
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox'])
 errors=[]
 for w in [360,1280]:
  c=b.new_context(viewport={'width':w,'height':775},is_mobile=w==360,has_touch=w==360)
  c.route('http://localhost/**',lambda route:route.fulfill(path='Theory.html',content_type='text/html'))
  p=c.new_page()
  p.on('pageerror',lambda exc:errors.append(str(exc)))
  p.set_default_timeout(4500)
  e=p.evaluate
  def visit(path):
   p.goto('http://localhost/#/'+path)
   p.wait_for_function('renderedHash===location.hash')
   assert e('document.documentElement.scrollWidth<=innerWidth'),(path,w)
  visit('study/10/1')
  p.locator('#ideaJump').select_option('2')
  p.wait_for_function("location.hash==='#/study/10/3'")
  p.close()
  p=c.new_page()
  p.set_default_timeout(5000)
  p.on('pageerror',lambda exc:errors.append(str(exc)))
  e=p.evaluate
  p.goto('http://localhost/')
  link=p.locator('.phase .unitLine').nth(9)
  assert 'بدأت الدرس' in link.inner_text()
  link.click()
  assert p.url.endswith('/10/1')
  for path,n in [('compare',7),('compare/numbers',7),('review/final/12',3),('review/final/13',4)]:
   visit(path)
   assert p.locator('.numGuide').count()==n
   if n!=4:assert 'مقابل المحطّة' in p.locator('main').inner_text()
  visit('compare/words')
  assert p.locator('#wordList .difference').count()==32
  for j in [4,5,32]:
   p.locator('.reviewNav select').select_option(str(j))
   d=p.locator('#wordList .difference').nth(j-1)
   assert 55<=d.bounding_box()['y']<500,(j,w)
   d.locator('.tabs button').first.click()
   assert d.locator('.feedback').inner_text()
  for path,input_id in [('glossary','findTerm'),('review','reviewQuery')]:
   visit(path)
   for q in ['الفرق بين الوقوف والتوقف','تجاوز وعبور']:
    p.locator('#'+input_id).fill(q)
    assert p.locator('.difference').count()==1
    assert p.locator('main a[href^="#/study/"]').count()>=1
  for path in ['signs','references','glossary']:
   visit(path)
   e('scrollTo(0,document.body.scrollHeight)')
   assert p.locator('.reviewNav a').bounding_box()['y']<60
  for path,button in [('lessons/1/5','#concept1 .inlineTerm'),('glossary?q=وقوف','.termName')]:
   visit(path)
   p.locator(button).first.click()
   initial=e('scrollY')
   p.go_back()
   p.wait_for_function("!document.querySelector('dialog[open]')")
   assert abs(e('scrollY')-initial)<6,(path,w)
   p.go_forward()
   p.wait_for_function("!!document.querySelector('dialog[open]')")
   p.go_back()
  for lesson in ['13/1','20/3']:
   visit('lessons/'+lesson)
   assert p.locator('.sourceHint').count()==1
  if w==360:
   visit('lessons/13/1')
   p.locator('.sizeDiagram').first.click()
   assert e("document.querySelector('.magnified').scrollWidth>=540&&document.documentElement.scrollWidth<=360")
  e("exam(false);run.ans.fill(0);finish();exam(30);run.ans.splice(0,4,0,1,0,2);home()")
  assert e("st.history.length===1&&$('awayClock')&&$('timerNotice').innerText.includes('التسليم')")
  e('st.open.end=Date.now()-10;home()')
  p.locator('.go').click()
  assert '26 بدون جواب' in p.locator('main').inner_text()
  assert e('st.history[0].n===2&&st.wrong.length===2')
  print('PASS review, lesson 10, comparisons, dialogs, timed 2/30 + 26 blanks',w)
  visit('review')
  p.locator('#reviewMenu a[href="#/review/quick"]').click()
  assert p.locator('.reviewNav a').get_attribute('href')=='#/review'
  for i,n in enumerate([5,10,6]):
   visit('review/quick')
   p.locator('.shortPractice .unitLine').nth(i).click()
   assert e("run.guided&&!run.exam&&run.items.length")==n
  e('selectAnswer(0)')
  visit('exam')
  p.locator('.examExtras a[href="#/review/quick"]').click()
  assert p.locator('.reviewNav a').get_attribute('href')=='#/exam'
  p.reload()
  p.locator('.shortPractice .primary').click()
  assert e('run===st.shortRun&&run.ans[0]===0')
  print('PASS quick practice from review and exams, all drills and resume',w)
  c.close()
 assert not errors,errors
 b.close()
