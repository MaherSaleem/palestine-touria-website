"""Study support on the deployable document, using isolated browser storage."""
from browser_support import CHROMIUM, ARTIFACTS
from playwright.sync_api import sync_playwright
import os

errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox'])
 for width in (360,1280):
  def fresh():
   p=b.new_page(viewport=dict(width=width,height=844))
   p.set_default_timeout(5000)
   p.on("pageerror",lambda err:errors.append(str(err)))
   p.route('http://localhost/**',lambda r:r.fulfill(path=os.environ.get('COURSE_HTML','Theory.html'),content_type='text/html'))
   p.goto('http://localhost/')
   p.evaluate('document.fonts.ready')
   return p,p.evaluate
  p,e=fresh()
  assert e("""()=>outline.length===153&&outline.every(x=>x.group.length||
   /compareTry|ideaTry/.test(readingCard(x.i,x.j)))&&
   outline.filter(x=>readingCard(x.i,x.j).includes('ideaTry')).length===21""")
  assert e("""()=>units.every(([_,ideas],i)=>ideas.every(([name,keys],j)=>{
   const tmp=document.createElement('div'); tmp.innerHTML=readingCard(i,j)
   const test=tmp.querySelector('.ideaTry,.compareTry,.decision')
   if(!test)return true
   const context=tmp.querySelector('.readingText,.sourceBlock,.turnPic,.difference .emph,.difference .visualCompare,.difference .roadPairs')
   return context&&!!(context.compareDocumentPosition(test)&4)
  }))""")
  assert e("""()=>{
   if(signs.length!==144||signClues.length!==145)return false
   const tmp=document.createElement('div')
   for(let k=1;k<=144;k++){
    let x=signItem(k)
    if(!signClues[k]||x.q.length!==8)return false
    for(let a=1;a<=3;a++){
     tmp.innerHTML=signContrast(x,a)
     const imgs=tmp.querySelectorAll('img')
     if(imgs.length!==2||+imgs[0].dataset.sign!==k||signs[+imgs[1].dataset.sign-1].name!==x.q[4+a])return false
    }
   }
   return true
  }""")
  for q,lesson in [('توقف/وقوف','23/2'),('الفرق بين الوقوف والتوقف','23/2'),('تجاوز عبور','22/7')]:
   e('q=>reviewHub(q)',q)
   assert p.locator('#reviewMatches a').first.get_attribute('href')=='#/study/'+lesson
  p.locator('#reviewMatches .lessonLink').click()
  assert 'نتائج البحث' in p.locator('.backPlan').inner_text()
  p.locator('.backPlan').click()
  p.locator('#reviewMatches .lessonLink').wait_for()
  e('comparePage(1)')
  assert p.locator('#wordList .difference + .lessonLink').count()==32
  assert p.locator('#wordList .pairChapter').count()==6
  assert e("""()=>{
   const links=[...document.querySelectorAll('#wordList .lessonLink')].map(a=>a.hash.split('/').slice(2).map(Number))
   return links.every(([i,j],k)=>!k||i>links[k-1][0]||i===links[k-1][0]&&j>=links[k-1][1])&&
    [...document.querySelectorAll('#wordList h3')].every((h,k)=>h.textContent.trim()===document.querySelector('.reviewNav select').options[k+1].textContent.replace(' — ',''))
  }""")
  p.close()
  p,e=fresh()
  e('lesson(1,2);beginTest(1);for(let i=0;i<3;i++){answerStudy(0);advanceStudy()};answerStudy(1);advanceStudy();retryStudy()')
  p.locator('.studyHelp a').click()
  p.wait_for_url('**/#/study/2/5')
  p.locator('.quizJump').click()
  assert e('activeTest.items[activeTest.pos].id===22 && activeTest.retry')
  e('answerStudy(1);advanceStudy();home()')
  assert p.locator('[onclick="mistakes()"]').count()==1
  p.close()
  p,e=fresh()
  e("start([signItem(118)],'مراجعة الأخطاء');selectAnswer(1)")
  assert 'ارجع لسؤال' not in p.locator('main').inner_text()
  p.locator('.signContrast button').first.click()
  p.locator('dialog[open]').wait_for()
  p.go_back()
  p.locator('dialog[open]').wait_for(state='detached')
  assert p.locator('.signContrast').is_visible()
  e('finish();exam(false,false,2);run.ans.fill(1);finish();examHistory()')
  p.locator('.modelReview').click()
  assert e('run.model===2&&run.n===0')
  p.close()
  p,e=fresh()
  e("""st.lastLesson=12;st.places={12:{i:12,j:2,offset:0}};st.introDone=true;
  st.review=Object.fromEntries(Array.from({length:9},(_,i)=>[i,{next:day()-1,level:1}]));
  daily();for(let i=0;i<5;i++){answerStudy(0);advanceStudy()}""")
  assert p.locator('.resultPanel .primary').get_attribute('onclick')=='lesson(12)'
  p.locator('.resultPanel button[onclick="daily(true)"]').click()
  assert e('activeTest.items.length===4&&activeTest.items.every(x=>x.id>=5)')
  assert not errors,errors
  print('PASS',width,'153 ideas, 432 sign pairs, search, retry help, history and optional daily practice')
  p.close()
 b.close()
