"""Exercise real bookmarks across an upgrade and 20+ attempts on one origin."""
import os
from pathlib import Path
from browser_support import CHROMIUM, ARTIFACTS
from playwright.sync_api import sync_playwright
from access_test import audit
from check_progress import refreshed_attempt
new=Path(os.getenv("COURSE_HTML","Theory.html"))
legacy=os.getenv("PRIOR_HTML")
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox'])
 for w in (360,1280):
  p=b.new_page(viewport=dict(width=w,height=800),is_mobile=w==360,has_touch=w==360)
  p.on('pageerror',lambda exc:errors.append(str(exc)))
  p.set_default_timeout(5000)
  current=Path(legacy) if legacy else new
  p.route('http://localhost/**',lambda r:r.fulfill(path=str(current),content_type="text/html"))
  p.goto("http://localhost/")
  e=p.evaluate
  def shot(name):
   e("document.fonts.ready")
   p.screenshot(path=ARTIFACTS/f"{name}{w}.png")
   issues=[f for f in e(audit)['faults'] if f[0]!='svg']
   if issues:errors.append([name,w,issues[:3]])
  def click(loc):p.locator(loc).first.click()
  e("beginTest(2); answerStudy(1); exam(30);selectAnswer(0)")
  before=e("st")
  current=new
  p.reload()
  if legacy:
   bank=e("all")
   for attempt in [before['open'],*before['trials'].values()]:refreshed_attempt(attempt,bank)
  assert all(e("st")[k]==before[k] for k in ['wrong','review','done','trials','open'])
  first=e('run.items[0].id')
  click('.saveQuestion')
  shot('saved')
  assert e("savedIds()")==[first] and e("run.ans[0]===0 && run.end===st.open.end && !st.wrong.includes(run.items[0].id)")
  p.reload()
  assert p.locator('.saveQuestion').get_attribute("aria-pressed")=='true'
  click('.saveQuestion')
  assert not e('savedIds().length')
  click('.saveQuestion')
  e("run.ans.fill(0); finish()")
  click('[aria-controls=attemptItems]')
  p.locator('#attemptItems .saveQuestion').nth(1).click()
  assert e("savedIds().length===2")
  e("""()=>{for(let k=0;k<20;k++){
   exam(false);run.ans.fill(0);finish()
  }}""")
  p.reload()
  assert e("savedIds().length===2 && st.history.length===6 && streak()===5")
  e("exam(false,true);page(run.items.findIndex(x=>x.i<0&&!isSaved(x.id)));selectAnswer(0)")
  sign=e('run.items[run.pos]')
  click('.saveQuestion')
  assert e('savedItem('+str(sign['id'])+').q')==sign['q']
  # A random exam can include the first item of any lesson. Pick a fourth
  # distinct question so de-duplication cannot change the expected count.
  e("run.ans.fill(0);finish();beginTest(lessonItems.findIndex((items,i)=>i>=3&&!isSaved(items[0].id)))")
  assert not e('isSaved(activeTest.items[0].id)')
  click('.saveQuestion')
  e('reviewHub()')
  shot('review')
  click('a[href="#/review/saved"]')
  assert e('savedIds().length')==4
  shot('shelf')
  click('.savedList .saveQuestion')
  assert e('savedIds().length')==3
  click('.savedList .removed .saveQuestion')
  assert e('savedIds().length')==4
  click('#savedActions .primary')
  assert e('run.items.length===4&&run.guided&&!run.exam')
  for i in range(4):
   click('.option[onclick="selectAnswer(0)"]')
   click('.shortNav .primary')
  click('.examResult .primary')
  assert e('savedIds().length===4 && streak()===5')
  click('.savedList .saveQuestion')
  p.reload()
  assert e('savedIds().length===3')
  click('.storedItem .textAction')
  assert e('run.items.length===1') and e('savedIds()[0]')==sign['id']
  click('.option[onclick="selectAnswer(1)"]')
  click('.shortNav .primary')
  click('.correctionCard .saveQuestion')
  assert e('savedIds().length===2 && st.wrong.includes('+str(sign['id'])+')')
  e("delete st.lastSavedId;st.bookmarks=[0,1,2,3,4,5,6,7,8,9,10];savedPage();savedDrill();run.ans.fill(0);finish();savedPage();savedDrill()")
  assert e('run.items.map(x=>x.id)')==[5,6,7,8,9]
  e("run.ans.fill(0);finish(); reviewHub()")
  click('a[href="#/compare/words"]')
  click('.wordShortcuts button')
  assert 40< p.locator('#wordList .difference').filter(has_text='وقفت تستنّى صاحبك').bounding_box()['y']<260
  shot('words')
  for slot in ['8.3','15.1','23.2']:
   i,j=map(int,slot.split('.'))
   e(f"lesson({i-1},{j-1})")
   p.locator('.decision').scroll_into_view_if_needed()
   p.locator('.decision').screenshot(path=ARTIFACTS.as_posix()+'/case'+slot+str(w)+'.png')
   assert e("document.documentElement.scrollWidth<=innerWidth")
   wrong=1-e('changedCases["'+slot+'"][6]')
   p.locator('.smallChoices button').nth(wrong).click()
   assert p.locator('.tryReason').count()
   p.locator('.smallChoices button').nth(1-wrong).click()
   assert p.locator('.rightReason').count()
  e('reviewHub()')
  click('a[href="#/compare/questions"]')
  for i,row in enumerate(e('wordingChecks')):
   p.locator('.wording').nth(i).locator('button').nth(row[2]).click()
  assert p.locator('.rightReason').count()==5
  shot("wording")
  e("st.bookmarks=Array.from({length:all.length+signs.length},(_,i)=>i);savedPage()")
  assert e("document.documentElement.scrollWidth<=innerWidth && document.querySelectorAll('.storedItem').length===282")
  assert not errors,errors
  print('PASS',w,'upgrade, timed and guided, 20 exams, all 282 questions, changes, wording and navigation',flush=True)
  p.close()
 b.close()
