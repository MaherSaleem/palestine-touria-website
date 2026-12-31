"""End-to-end course and progress checks. Supply a v18 build with LEGACY_HTML."""
from browser_support import CHROMIUM, ARTIFACTS
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox'])
 new=Path(os.environ.get("COURSE_HTML","Theory.html")).absolute()
 old=os.environ.get("LEGACY_HTML")
 def tab(w,artifact=new):
  p=b.new_page(viewport={'width':w,'height':800})
  p.set_default_timeout(4000)
  p.on('pageerror',lambda err: errors.append(str(err)))
  p.route('http://localhost/**',lambda r:r.fulfill(path=str(artifact),content_type='text/html'))
  p.goto('http://localhost/')
  p.evaluate('document.fonts.ready')
  return p
 if old:
  p=tab(360,old)
  e=p.evaluate
  e("""()=>{st.introDone=true;beginTest(0);for(let j=0;j<6;j++){answerStudy(0);advanceStudy()}
    exam(false);run.ans.fill(0);finish()
    lesson(12,3);beginTest(12);answerStudy(1);advanceStudy();answerStudy(0);advanceStudy()
    exam(30);selectAnswer(2);page(1);selectAnswer(0)
    confirmRevision(2);lesson(9,3);save()}""")
  before=e("st")
  p.unroute('http://localhost/**');p.route('http://localhost/**',lambda r:r.fulfill(path=str(new),content_type='text/html'))
  p.goto('http://localhost/?v=2')
  e("save()")
  p.reload()
  now=e("st")
  for k in ['wrong','done','review','revised','introDone']:assert before[k]==now[k],k
  for k in ['end','uid','orders','ans','pos']:assert before['open'][k]==now['open'][k],k
  assert e("streak()===1&&st.lastLesson===21&&place(21).j===5")
  assert e("st.trials.old12.pos===2 && st.trials.old12.items[2].id===74")
  assert now['trials']['old12']['orders']==before['trials']['12']['orders']
  assert e("st.open.items.map(x=>x.id)") == [x['id'] for x in before['open']['items']]
  p.locator('.hero .studyLink').click();p.reload()
  assert e('activeTest.items[activeTest.pos].id===74 && activeTest.answers.join()==="1,0"')
  e('for(let j=2;j<6;j++){answerStudy(0);advanceStudy()}')
  assert e("st.trials.old12.done&&st.done.length===12&&st.wrong.includes(72)")
  e('home()');p.locator('.hero .go').click()
  assert e('run.end===st.open.end&&run.ans[0]===2&&run.ans[1]===0')
  assert e("""()=>all.every(x=>{
   const d={lastLesson:x.source,reading:{i:x.source,j:x.id%6},done:[x.id],history:[]}
   adaptProgress(d);adaptProgress(d)
   return d.lastLesson===x.i&&d.places[x.i].j===x.j&&d.done[0]===x.id
  })""")
  p.close()
  print("PASS v18 migration, all bookmark positions, wrong answers, timed exam, progress, rating history and unfinished mixed-lesson test",flush=True)
 for w in [360,1280]:
  p=tab(w); e=p.evaluate
  def click(css):p.locator(css).first.click()
  def path(x):p.wait_for_url('http://localhost/#/'+x)
  click('.go');path('intro')
  click('.introGo button');path('study/1/1')
  click('.concept .inlineTerm');p.go_back();p.wait_for_function("!document.querySelector('dialog[open]')")
  click('.startTest .primary');path('study/1/1/quiz')
  click('[onclick="answerStudy(1)"]');p.reload()
  assert e("activeTest.answers[0]===1&&st.wrong.includes(0)")
  click('.studyTest .primary')
  for i in range(3):
   click('[onclick="answerStudy(0)"]');click('.studyTest .primary')
  click('[onclick="retryStudy()"]');click('[onclick="answerStudy(0)"]');click('.studyTest .primary')
  assert e('st.wrong.length===0')
  click('.resultPanel .primary');path('study/2/1')
  e('lesson(6);beginTest(6)');click('.backToRead');click('.startTest .textAction')
  assert e('completed(6)&&st.trials[6].deferred&&recommend().id!==6')
  e('lesson(15,5);home()')
  p.reload();click('.go');path('study/16/1')
  e('home()');p.goto('http://localhost/#/lessons/9/4');path('study/14/1')
  assert e('st.lastLesson===15')
  click('nav a[href="#/signs"]')
  assert e("document.querySelectorAll('#signBook .sign').length===144")
  click('a[href="#/signs/end"]')
  assert e("Math.abs(document.getElementById('group-end').getBoundingClientRect().top-64)<6")
  sy=e('scrollY');click('#group-end .sign');p.go_back()
  p.wait_for_function("!document.querySelector('dialog[open]')")
  assert abs(e('scrollY')-sy)<8,(sy,e('scrollY'))
  p.locator('#signJump').select_option(label='الإشارات الضوئية')
  assert e("document.querySelector('#group-lights').getBoundingClientRect().top<70")
  click('.reviewNav .up');p.locator('#findSign').fill('الوقوف')
  assert e("document.querySelectorAll('#gallery .sign').length>0")
  click('nav a[href="#/review"]')
  click('a[href="#/compare/signs"]');path('compare/signs')
  click('.reviewNav a');click('a[href="#/review/final"]')
  click('.revList .unitLine:nth-child(5)');click('.maskNames')
  assert e("document.querySelector('.namesOff')!==null")
  click('[data-rate="again"]');p.reload()
  assert e("flagged().join()==='4'&&!st.revised.length&&!st.wrong.length")
  click('.rateEnd .primary');click('nav a[href="#/review"]');click('.flagged');click('.revList button')
  click('[data-rate="good"]')
  assert e("flagged().length===0&&confidence(4)==='good'&&st.revised.includes(4)")
  click('[data-rate="good"]');assert e('!confidence(4)&&st.revised.includes(4)')
  print("PASS first user, tests, retry, plans, signs, scroll, back, ratings",w,flush=True)
  p.close()
  p=tab(w);e=p.evaluate
  info=e(r"""()=>{let bad=[],counts=[0,0,0,0,0]
   function check(tag){
    if(document.documentElement.scrollWidth>innerWidth+1)bad.push([tag,document.documentElement.scrollWidth])
    if(/undefined|NaN|\[object Object\]/.test(document.body.innerText))bad.push(tag+' wording')
   }
   for(let i=0;i<units.length;i++){
    lesson(i)
    check('lesson '+i)
    const sel=['.concept','.difference','.drivePlay','.lessonTable','.signCitation']
    sel.forEach((s,index)=>counts[index]+=document.querySelectorAll(s).length)
    beginTest(i)
    for(let q of lessonItems[i]){
     check('question '+q.id)
     if(activeTest.items[activeTest.pos].id!==q.id)bad.push('order '+q.id)
     answerStudy(0);advanceStudy()
    }
    if(!completed(i))bad.push('incomplete '+i)
   }
   if(st.done.length!==138||firstPending()||st.wrong.length)bad.push('unfinished')
   for(let j=0;j<finalSteps.length;j++){revisionStep(j);check('revision '+j);setRating(j,'good');confirmRevision(j)}
   for(let fn of [home,intro,reviewHub,revisionIndex,atlas,practice,refs,dictionary,pictureIndex,turns,digits,()=>atlas(2),()=>comparePage(0),()=>comparePage(1),()=>comparePage(2),()=>comparePage(3)]){
    fn();check(location.hash)
   }
   for(let n=0;n<200;n++){
    let qs=mix()
    if(qs.length!==30||new Set(qs.map(x=>x.id)).size!==30||qs.filter(x=>x.source===6).length!==2)bad.push('exam')
   }
   return {bad,counts}
  }""")
  print(info,flush=True)
  assert not info['bad'] and info['counts']==[153,32,91,8,30]
  assert not errors,errors
  p.close()
 b.close()
 print("PASS all 36 lessons, 138 answers, 18 reviews, 144 atlas signs, 400 exam draws, and responsive layout")

