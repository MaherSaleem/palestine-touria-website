"""End-to-end checks for a new learner using the same static artifact as production."""
from browser_support import CHROMIUM, ARTIFACTS
from playwright.sync_api import sync_playwright
from pathlib import Path
import re
base='http://localhost/'
errors=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox','--mute-audio'])
 def new_page(width=390,route=''):
  p=browser.new_page(viewport={'width':width,'height':844})
  p.on('pageerror',lambda err:errors.append(str(err)))
  p.set_default_timeout(12000)
  p.route('http://localhost/**',lambda r:r.fulfill(path='Theory.html',content_type='text/html'))
  p.goto(base+route)
  p.evaluate('document.fonts.ready')
  return p
 p=new_page(360)
 def path(expected):
  p.wait_for_url(base+'#/'+expected)
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
 def click(s):p.locator(s).first.click()
 def snap(name):p.screenshot(path=ARTIFACTS.as_posix()+'/ux'+name+'.png')
 assert not p.evaluate('st.done.length') and p.locator('.go').count()==1
 click('.go');path('intro')
 assert p.locator('.introGo').evaluate('el=>el.getBoundingClientRect().top>innerHeight')
 assert not p.locator('.roadGuide button').count()
 assert p.locator('.roadGuide figcaption strong').all_text_contents()==['الطريق','الشارع','المسلك']
 assert p.locator('.roadGuide svg:visible').count()==3
 assert p.locator('.roadGuide figure').evaluate_all("""rows=>rows.slice(1).every((r,i)=>r.getBoundingClientRect().top>=rows[i].getBoundingClientRect().bottom)""")
 click('.difference .tabs button')
 assert p.locator('.difference .feedback').inner_text().startswith('صح')
 click('main .primary');path('study/1/1')
 assert p.locator('.concept').count()==4
 p.evaluate("window.scrollTo(0,document.querySelector('#concept2').getBoundingClientRect().top+scrollY-95)")
 path('study/1/3')
 p.wait_for_timeout(220)
 y=p.evaluate('scrollY')
 p.reload();path('study/1/3')
 p.evaluate('document.fonts.ready');p.wait_for_timeout(110)
 assert abs(p.evaluate('scrollY')-y)<5
 assert p.locator('.backPlan').evaluate('el=>el.getBoundingClientRect().top>=0')
 click('.backPlan');snap('Plan')
 click('.go');path('study/1/1')
 click('.quizJump');path('study/1/1/quiz')
 click('.option[onclick="answerStudy(1)"]')
 count=p.evaluate('JSON.stringify(st.review)')
 p.reload()
 assert p.evaluate("JSON.stringify(st.review)") == count
 assert p.locator('.option:disabled').count()==4
 click('.studyTest .primary');path('study/1/2/quiz')
 p.goto(base+'#/study/21/2')
 p.reload()
 assert p.evaluate('recommend().id===0')
 click('nav a:nth-child(1)')
 assert p.locator('.here').count()==1
 assert p.evaluate('st.wrong.length>0')
 assert 'بكرا' in p.locator('.progressBox').inner_text()
 p.reload();click('.go');path('study/1/2/quiz')
 for j in range(2,5):
  path('study/1/'+str(j)+'/quiz')
  click('.option[onclick="answerStudy(0)"]');click('.studyTest .primary')
 path('study/1/done')
 assert p.evaluate('studied(0)===4 && needsWork(0)===1')
 click('.primary');path('study/1/1/quiz')
 assert p.evaluate('activeTest.retry&&activeTest.items.length===1')
 click('.option[onclick="answerStudy(0)"]');click('.studyTest .primary')
 path('study/1/done')
 click('.primary');path('study/2/1')
 assert p.evaluate('!st.wrong.length')
 click('nav a:nth-child(1)')
 assert p.locator('section.phase').count()==6
 assert p.locator('.phase .unitLine:visible').count()==36
 click('button[onclick="lesson(5)"]');path('study/6/1')
 p.evaluate('window.scrollTo(0,document.body.scrollHeight)')
 path('study/6/5')
 # The sticky button leaves the reading position intact. Clicking the
 # off-screen header may first scroll the lesson back to its first card.
 click('.backPlan');p.reload()
 assert p.evaluate('recommend().id===1 && st.reading.i===1')
 click('.go');path('study/6/1')
 p.evaluate("Object.values(st.review).forEach(v=>v.next=day()-1);save();home()")
 click('.go');path('review/today')
 assert p.evaluate('activeTest.items.length===4')
 for j in range(4):
  click('.option[onclick="answerStudy(0)"]');click('.studyTest .primary')
 path('review/today/done')
 assert p.evaluate('dueToday().length===0 && !streak() && due().length===0')
 # Return to the start of the same lesson as the plan, even outside the default sequence.
 click('.primary');path('study/6/1')
 assert p.evaluate('firstPending().i===1')
 click('nav a:nth-child(3)');click('[href="#/glossary"]');path('glossary')
 p.locator('#findTerm').fill('مسلك');p.reload();assert p.locator('#findTerm').input_value()=='مسلك'
 click('nav a:nth-child(3)');path('review');snap('Review')
 click('[href="#/signs"]');path('signs');snap('Signs')
 click('[href="#/signs/triangles"]');path('signs/triangles');snap('Tri')
 assert p.locator('#group-triangles .sign').count()==30
 click('.sign');path('signs/1')
 p.reload();p.locator('dialog').wait_for()
 p.keyboard.press('Escape');path('signs/triangles')
 p.go_forward();path('signs/1');p.locator('dialog').wait_for()
 p.go_back();path('signs/triangles');assert p.locator('dialog').count()==0
 click('#group-triangles .wide');path('exam/session/1')
 assert p.evaluate("run.items.length===10 && run.items.every(x=>shapeFor(+x.q[0]).slug==='triangles')")
 click('.option')
 assert p.locator('#pickFeedback').is_visible() and p.locator('.option:disabled').count()==4
 click('.primary');path('exam/session/2')
 p.reload();assert p.evaluate('run.pos===1 && run.ans[0]!==null')
 p.evaluate("run.ans.fill(0);finish()");path('exam/result')
 p.reload();assert p.evaluate('run.n===10')
 click('nav a:nth-child(4)');path('exam');click('#mock');path('exam/setup/mock');click('#random');click('#launch')
 path('exam/session/1')
 for i in range(30):
  click('.option[onclick="selectAnswer(0)"]')
  if i==10:
   p.reload();path('exam/session/11')
   assert p.evaluate("run.ans.slice(0,11).every(x=>x===0)")
  if i<29:click('.strip .primary')
 click('.primary.wide');path('exam/result')
 p.reload();assert p.evaluate('streak()===1 && st.history.length===1')
 p.go_back();path('exam/setup/mock');p.go_forward();path('exam/result')
 assert p.evaluate('st.history.length===1 && !st.open')
 print('PASS first session, saved progress, corrections, navigation, group quiz and 30-question exam')
 p=new_page(375,'#/signs/63');p.locator('dialog').wait_for()
 assert p.locator('dialog button').count()==1
 click('dialog button');path('signs/triangles')
 p.goto(base+'#/exam/session/20');path('exam')
 p.goto(base+'#/study/11/3');path('study/11/3')
 assert p.evaluate('nextStep().id===-1 && !!document.querySelector(".concept")')
 p.goto(base+'#/study/99/88');p.locator('.go').wait_for()
 assert p.evaluate("shapes.flatMap(g=>g.ids).sort((a,b)=>a-b).every((k,i)=>k===i+1)&&shapes.flatMap(g=>g.ids).length===144")
 for view in ['numbers','signs']:
  p.goto(base+'#/compare/'+view)
  p.locator('button.up').wait_for()
  p.evaluate('window.scrollTo(0,1400)')
  assert p.evaluate('scrollY>1000')
  click('button.up')
  assert p.evaluate('scrollY===0')
 print('PASS direct links, missing session, invalid URL, 144 signs each in exactly one shape group')
 for width in [320,375,390,768,1280]:
  p.set_viewport_size({'width':width,'height':850})
  for route in ['','review','intro','glossary','compare/numbers','compare/words','compare/signs','compare/questions','signs','signs/compare','exam','turns','references','extra','study/1/1','study/11/3','study/22/7']+p.evaluate("shapes.map(g=>'signs/'+g.slug)"):
   p.goto(base+'#/'+route)
   p.wait_for_function("renderedHash===location.hash")
   if p.evaluate('document.documentElement.scrollWidth>innerWidth'):errors.append((width,route))
   if width==1280 and route in ['','signs','compare/numbers']:snap('Desk'+route.split('/')[0])
  print('PASS layout sweep',width)
 assert not errors,errors
 browser.close()
