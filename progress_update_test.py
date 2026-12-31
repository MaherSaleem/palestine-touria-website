"""Check the 36-lesson upgrade with the actual published build as PRIOR_HTML."""
import os
from check_progress import refreshed_attempt
from pathlib import Path
from browser_support import CHROMIUM, ARTIFACTS
from playwright.sync_api import sync_playwright
previous=Path(os.environ['PRIOR_HTML']).absolute()
updated=Path(os.getenv('COURSE_HTML','Theory.html')).absolute()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=CHROMIUM)
 for width in (360,1280):
  p=b.new_page(viewport=dict(width=width,height=850))
  current=previous
  p.route('http://localhost/**',lambda r:r.fulfill(path=str(current),content_type='text/html'))
  p.goto('http://localhost/')
  e=p.evaluate
  old=e('all')
  e("""()=>{
    exam(false);run.ans.fill(0);finish()
    beginTest(4);answerStudy(1);advanceStudy()
    exam(30);selectAnswer(2);page(1)
    st.ideaKeys=['21','49','92','B2'];st.bookmarks=[21,49,92];st.places={4:{i:4,j:0},19:{i:19,j:0}}
    save()
  }""")
  before=e('st')
  current=updated
  p.reload()
  new=e('all')
  assert len(new)==len(old)==138
  for was,now in zip(old,new):
   assert [was[k] for k in ('id','source','i')]==[now[k] for k in ('id','source','i')]
   assert was['q'][3:]==now['q'][3:],was['id']
   assert was['j']==now['j'] or was['id'] in [21,49,92],was['id']
  # The app refreshes the explanations and current positions inside attempts.
  # Assert the *entire* resulting state of each attempt, including answer order.
  for attempt in [before['open'],*before['history'],*before['trials'].values()]:
   refreshed_attempt(attempt,new)
  for _ in range(2):
   after=e('st')
   for key in ['trials','open','history','bookmarks','ideaKeys','review','done','wrong']:
    assert before[key]==after[key],key
   assert after['places']['4']['j']==2 and after['places']['19']['j']==1
   assert e("savedIdeas().length===4 && run.ans[0]===2 && run.pos===1 && streak()===1")
   e('save()')
   p.reload()
  print('PASS',width,'138 questions/choices, updated explanations, saved timed exam, history, bookmarks, attempts, double reload')
  p.close()
 b.close()
