"""Check idea bookmarks independently of stored answers and quiz resumption."""
import os
from browser_support import CHROMIUM, ARTIFACTS
from playwright.sync_api import sync_playwright
from access_test import audit
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=CHROMIUM)
 for width in [320,360,1280]:
  errors=[]
  ctx=b.new_context(viewport=dict(width=width,height=860),is_mobile=width<=360,has_touch=width<=360)
  ctx.route('http://localhost/**',lambda r:r.fulfill(path=os.environ.get("COURSE_HTML","Theory.html"),content_type='text/html'))
  p=ctx.new_page()
  p.set_default_timeout(5000)
  p.on('pageerror',lambda err:errors.append(str(err)))
  p.goto('http://localhost/')
  e=p.evaluate
  def click(s):p.locator(s).first.click()
  def check(name):
   e('document.fonts.ready')
   p.screenshot(path=ARTIFACTS/f'ideas-{name}-{width}.png')
   assert not e(audit)['faults'],e(audit)['faults'][:3]
  assert e('ideaByKey.size===153 && outline.every(x=>readingCard(x.i,x.j).includes("saveIdea"))')
  e('lesson(1)')
  bookmark=p.locator('#concept0 .saveIdea')
  assert not bookmark.inner_text().strip() and bookmark.get_attribute('aria-label').startswith('احفظ الشرح')
  assert bookmark.bounding_box()['width']>=44
  click('#concept0 .saveIdea')
  assert bookmark.get_attribute('aria-pressed')=='true' and bookmark.get_attribute('aria-label').startswith('إزالة')
  assert e("st.ideaKeys.join()==='36' && !savedIds().length")
  assert 'الشروحات المحفوظة' in p.locator('#ideaNotice').inner_text()
  check('first')
  click('#concept0 .saveIdea')
  assert e('savedIdeas().length===0')
  click('#concept0 .saveIdea')
  click('#concept2 .saveIdea')
  e('home()')
  p.reload()
  click('.go')
  assert e("scrollY===0&&location.hash==='#/study/2/1'")
  assert p.locator('.saveIdea[aria-pressed=true]').count()==2
  e('lesson(13,1)')
  click('#concept1 .saveIdea')
  e("beginTest(13);answerStudy(1);advanceStudy();home()")
  before=e("JSON.stringify([st.lastLesson,st.reading,st.places,st.done,st.wrong,st.trials])")
  click('nav a[href="#/review"]')
  click('a[href="#/review/ideas"]')
  p.reload()
  assert p.locator('.ideaEntry').count()==3
  check('shelf')
  p.locator('#ideaMenu').select_option('36')
  assert p.locator('#entry-36').bounding_box()['y']>=50
  click('#entry-36 .drivePlay')
  click('#entry-36 .restart')
  click('#entry-36 .saveIdea')
  assert e("st.ideaKeys.join()==='T1,C10'")
  click('#entry-36 .undoIdea')
  assert e("st.ideaKeys.join()==='T1,C10,36'")
  assert before==e("JSON.stringify([st.lastLesson,st.reading,st.places,st.done,st.wrong,st.trials])")
  p.reload()
  click('#entry-T1 .ideaLesson')
  assert e("scrollY===0&&location.hash==='#/study/14/1'")
  click('.quizJump')
  assert e('activeTest.pos===1&&activeTest.answers[0]===1')
  p.goto('http://localhost/#/review/ideas')
  for k in ('C10','36','T1'):click('#entry-'+k+' .saveIdea')
  assert p.locator('#emptyIdeas').is_visible()
  click('#entry-C10 .undoIdea')
  p.reload()
  assert p.locator('.ideaEntry').count()==1
  assert not errors,errors
  print('PASS idea save, undo, navigation and unchanged quiz progress',width)
  ctx.close()
 if prior:=os.environ.get("PRIOR_HTML"):
  ctx=b.new_context(viewport=dict(width=360,height=800))
  html=prior
  ctx.route('http://localhost/**',lambda r:r.fulfill(path=html,content_type='text/html'))
  p=ctx.new_page()
  p.set_default_timeout(5000)
  p.goto('http://localhost/')
  e=p.evaluate
  e("st.introDone=true;lesson(9,4);beginTest(9);answerStudy(1);advanceStudy();home()")
  old=e("JSON.stringify([st.done,st.history,st.trials,st.wrong])")
  html=os.environ.get("COURSE_HTML","Theory.html")
  p.reload()
  p.locator('.phase .unitLine').nth(9).click()
  assert e("scrollY===0 && location.hash==='#/study/10/1'")
  other=ctx.new_page()
  other.set_default_timeout(5000)
  other.goto('http://localhost/#/review/ideas')
  click('#concept0 .saveIdea')
  other.wait_for_selector('.ideaEntry .saveIdea')
  other.locator('.ideaEntry .saveIdea').click()
  p.wait_for_selector('#concept0 .saveIdea[aria-pressed=false]')
  assert old==e("JSON.stringify([st.done,st.history,st.trials,st.wrong])")
  other.close()
  e('st.ideaKeys=outline.map(x=>x.key);save();ideasPage()')
  assert p.locator('.ideaEntry').count()==153
  assert e("document.documentElement.scrollWidth<=innerWidth")
  print('PASS previous version progress, simultaneous review tab and all 153 saved ideas')
 b.close()
