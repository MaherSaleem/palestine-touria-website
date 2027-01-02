"""Validate the published exams and score boundaries against the actual bundle."""
from browser_support import CHROMIUM, ARTIFACTS
from playwright.sync_api import sync_playwright
from pathlib import Path
from access_test import audit
from check_progress import refreshed_attempt
import os
target=Path(os.getenv('COURSE_HTML','Theory.html'))
legacy=os.getenv('PRIOR_HTML')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox'])
 errors=[]
 for width in (360,1280):
  p=b.new_page(viewport={'width':width,'height':805},is_mobile=width==360,has_touch=width==360)
  p.set_default_timeout(4500)
  p.on('pageerror',lambda exc:errors.append(str(exc)))
  f=Path(legacy) if legacy else target
  p.route('http://localhost/**',lambda route:route.fulfill(path=str(f),content_type='text/html'))
  p.goto('http://localhost/#/exam')
  e=p.evaluate
  def shot(name):
   e('document.fonts.ready')
   p.screenshot(path=ARTIFACTS/f'model{name}{width}.png')
   faults=e(audit)['faults']
   if faults:errors.append((name,width,faults[:4]))
  def click(sel):p.locator(sel).first.click()
  e('exam(false);run.ans.fill(0);finish();exam(40);selectAnswer(0);page(1)')
  click('.saveQuestion')
  before=e("st")
  f=target
  p.reload()
  if legacy:
   bank=e("all")
   for attempt in [before['open'],*before['history']]:refreshed_attempt(attempt,bank)
  for key in ['open','history','bookmarks','review','done','wrong']:assert before[key]==e('st.'+key)
  assert e('streak()===1')
  e('run.ans.fill(0); finish();practice()')
  shot('exam')
  click('#mock')
  assert p.locator('#launch').is_disabled()
  click('#fixed')
  assert p.locator('#launch').is_disabled()
  assert p.locator('.modelPickerGrid button').count()==20
  shot('list')
  click('.modelPickerGrid button[value="1"]')
  assert p.url.endswith('#/exam/setup/mock')
  p.reload()
  assert 'نموذج 1' in p.locator('#launch').inner_text()
  assert not e('st.open')
  p.locator('#limit').select_option('40')
  click('.backControl')
  click('#instant')
  assert 'نموذج 1' in p.locator('#launch').inner_text()
  assert not p.locator('#limit').count()
  p.go_back()
  click('#mock')
  assert p.locator('#limit').input_value()=='40'
  assert 'نموذج 1' in p.locator('#launch').inner_text()
  click('#random')
  assert p.locator('#modelPicker').is_hidden()
  assert 'نموذج' not in p.locator('#launch').inner_text()
  click('#fixed')
  assert 'نموذج 1' in p.locator('#launch').inner_text()
  shot('setup')
  p.locator('#limit').select_option('30')
  click('#launch')
  assert e('run.model===1 && run.end>Date.now()')
  click('.option[onclick="selectAnswer(1)"]')
  click('.strip .primary')
  p.reload()
  assert e('run.pos===1&&run.ans[0]===1&&run.model===1')
  e('modelList()')
  click('.timerNotice button')
  e("run.ans.fill(0,1); finish()")
  shot('results')
  assert e('streak()===3 && st.modelStats[1].mock.last===29')
  click('.fixLinks a')
  assert p.url.endswith('#/study/24/4'),p.url
  p.go_back()
  p.wait_for_selector('.modelResult')
  click('.modelResult a[href="#/exam/models/1"]')
  click('#instant')
  click('#launch')
  assert e('run.model===1&&run.guided&&!run.end')
  e('run.ans.fill(0);finish()')
  assert e("streak()===3 && st.modelStats[1].guided.best===30 && st.modelStats[1].mock.best===29")
  assert e("""()=>{
    for(let i=0;i<8;i++){exam(false,false,1);run.ans.fill(0);run.ans[3]=run.ans[4]=2;finish()}
    return streak()===3&&st.history[0].repeated&&st.modelStats[1].mock.last===28&&st.modelStats[1].mock.best===29
  }""")
  e('for(let n of [2,3]){exam(false,false,n);run.ans.fill(0);finish()}')
  assert e('streak()===5')
  for score in [27,25,24,0]:
   e(f"exam(false,false,2);run.ans.fill(0,0,{score});run.ans.fill(1,{score});finish()")
   assert e(f"streak()===0&&st.history[0].n==={score}")
   assert ('نجحت بالامتحان التجريبي' in p.locator('.resultOverview h2').inner_text())==(score>=25)
  e("modelList()")
  p.reload()
  shot('scores')
  assert e("st.modelStats[2].mock.last===0&&st.modelStats[2].mock.best===30")
  e("exam(30,false,5);practice(6);run.end=Date.now()-1")
  p.wait_for_function("st.expired===st.history[0].uid")
  assert p.url.endswith('#/exam/models/6') and e('st.modelStats[5].mock.last===0')
  e("exam(30,false,6);modelList();run.end=Date.now()-1")
  p.wait_for_function("st.expired===st.history[0].uid&&!document.querySelector('#timerNotice')")
  click('.examStart .note button')
  assert e('run.model===6 && run.expired')
  e("exam(false,false,3);run.ans.fill(1);finish()")
  assert p.locator('.correctionCard .switchModel').count()==30
  p.locator('.correctionCard .switchModel[href^="#/signs/"]').first.click()
  assert '#/signs/' in p.url
  p.go_back()
  p.wait_for_selector('.modelResult')
  assert not errors,errors
  print('PASS',width,'migration, resume, return from lesson, separate scores, repeat limits, expiry, thresholds',flush=True)
  if width==360:
   report=e("""()=>{
    const issues=[],seen=new Set()
    for(let m=1;m<=20;m++){
     const a=fixedItems(m)
     if(JSON.stringify(a)!==JSON.stringify(fixedItems(m)))issues.push('unstable '+m)
     if(a.length!==30||new Set(a.map(concept)).size!==30)issues.push('duplicates '+m)
     if(a.filter(x=>x.i===-1||x.source<5).length!==10||a.filter(x=>x.source===6).length!==2||
        a.filter(x=>x.source>=16&&x.source<=21).length!==5)issues.push('balance '+m)
     if(m>1&&a.some(x=>modelBank[m-2].includes(x.id)))issues.push('repeat '+m)
     exam(false,false,m)
     for(let j=0;j<30;j++){
      const x=a[j]
      seen.add(x.id)
      if(x.q.length!==8||new Set(x.q.slice(4)).size!==4||x.q.some(t=>!t))issues.push('bad options '+x.id)
      page(j)
      const opt=document.querySelectorAll('.option')
      if(opt.length!==4||!opt[run.orders[j].indexOf(0)].textContent.includes(x.q[4]))issues.push('key '+x.id)
      if(document.documentElement.scrollWidth>innerWidth||document.querySelector('.chosen,.yes,.bad,#pickFeedback,.sheet mark'))issues.push('render '+x.id)
      selectAnswer(0)
     }
     finish()
     if(st.history[0].n!==30)issues.push('score '+m)
    }
    return {issues,size:seen.size}
   }""")
   assert report['size']==282 and not report['issues'],report
   print('PASS 600 questions, 20 tests, all choices, layouts, scores and 282 unique bank items',flush=True)
  p.close()
 assert not errors,errors
 b.close()
