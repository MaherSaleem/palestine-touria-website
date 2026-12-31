exec(open('test.py').read().split(" snap('first')")[0].replace("with sync_playwright() as pw:","pw=sync_playwright().start()\nif True:"))
errors=[]
p.on('pageerror',lambda error:errors.append(str(error)))
p.goto('http://localhost/#/glossary/2')
assert '(14)' in p.locator('#termGroup2 summary').inner_text()
snap('roadterms')
p.locator('#termGroup2 .tiny').first.click()
assert p.locator('dialog h3').inner_text()=='رصيف'
snap('sidewalk')
p.keyboard.press('Escape')
assert p.locator('#terms details:not([open])').count()==0
p.locator('#jumpTerm').select_option('4')
assert p.locator('#termGroup4').evaluate('d=>d.open')
p.locator('#termGroup4 summary').click()
assert not p.locator('#termGroup4').evaluate('d=>d.open')
assert p.locator('#termGroup2').evaluate('d=>d.open')
p.locator('#termGroup4 summary').click()
assert p.url.endswith('#/glossary/4')
p.reload()
assert p.locator('#termGroup4').evaluate('d=>d.open')
assert e("""()=>{
 let xs=[...document.querySelectorAll('.tiny')]
 return xs.length===106&&xs.every(el=>{
  el.click();let d=document.querySelector('dialog')
  let ok=d.querySelector('svg,img')&&d.querySelector('h3').innerText.trim()
  d.close();d.remove();return ok
 })
}""")
assert e('''()=>{
 let names=[...document.querySelectorAll('.termName')]
 return names.length===106&&names.every((el,i)=>{
   el.click()
   let d=document.querySelector('dialog[open]')
   let ok=d.querySelector('h3').textContent===termList[i][0]&&d.querySelector('p').textContent===termList[i][1]
   d.close();d.remove();return ok
 })
}''')
for name in ['مسلك','شاخصة','شارع','رصيف','مفترق','طريق','دوّار']:
 for q in [name,'ال'+name]:
  p.locator('#findTerm').fill(q)
  assert p.locator('.termName').first.inner_text().startswith(name),q
  p.locator('.termName').first.click()
  assert p.locator('dialog h3').inner_text().startswith(name)
  p.keyboard.press('Escape')
p.locator('#findTerm').clear()
assert p.locator('.termName').count()==106
e('lesson(0,3)')
p.locator('#concept3 .inlineTerm').first.click()
snap('termInside')
assert p.locator('dialog p').inner_text()
p.locator('dialog button').last.click()
assert p.url.endswith('#/study/1/4')
print('106 glossary illustrations, zoom and group sizes OK')
for w in [320,390,768,1280]:
 p.set_viewport_size({'width':w,'height':844})
 e("dictionary();document.querySelectorAll('#terms details').forEach(d=>d.open=true)")
 assert e('document.documentElement.scrollWidth<=innerWidth')
 e("atlas()")
 assert e("Array.from(document.querySelectorAll('.sign img')).length===144")
 e("comparePage(1)")
 assert e("document.querySelectorAll('.difference').length===32")
 assert e('document.documentElement.scrollWidth<=innerWidth')
 print('PASS',w)
e("home()")
assert e("!/[٠-٩·]/.test(document.body.innerText)")
assert not e("document.body.innerText.includes('اسمع')")
e('st.done=[];st.wrong=[];st.review={};st.history=[];st.pos=0;st.trials={};st.introDone=false;st.started=false;delete st.reading;beginLessons()')
for i in range(36):
 assert e('firstPending().i')==i
 assert e("document.querySelectorAll('.concept').length===lengthOf(firstPending().i)")
 assert not p.locator('.concept details').count()
 assert p.locator('.explainMore:visible').count()==e(f"lessonItems[{i}].filter(x=>x.id<30).length")
 expected=e(f"comparisonPlace.filter(x=>x.i==={i}).length")
 assert p.locator('.concept .compareTry:visible').count()==expected
 assert p.locator('.concept .difference:visible').count()==expected
 assert e("location.hash")==f'#/study/{i+1}/1'
 if i==7:
  assert 'خليك واقف' in p.locator('#concept1 .explainMore').inner_text()
  assert p.locator('#concept4 [data-sign="130"]').count()==1
  assert 'قف' not in p.locator('#concept4 .breakdown').inner_text()
  assert 'الضوء المتقطّع' not in p.locator('#concept0').inner_text()
  assert 'الضوء المتقطّع' in p.locator('#concept4 .difference').inner_text()
  assert not p.locator('#concept4 .feedback').inner_text()
  p.locator('#concept4 .compareTry button').last.click()
  assert 'إجابتك غير صحيحة' in p.locator('#concept4 .feedback .missed').inner_text()
  assert 'أخضر متقطّع' in p.locator('#concept4 .feedback .solution').inner_text()
  assert 'ص 31' in p.locator('#concept4 .feedback small').inner_text()
  assert p.locator('#concept4 .answerWrong').count()==1
  p.locator('#concept4 .compareTry button').first.click()
  assert not p.locator('#concept4 .missed,#concept4 .answerWrong').count()
  assert p.locator('#concept4 .solution').inner_text().startswith('صح!')
 e("document.querySelector('.quizJump').click()")
 for j,(slot,question) in enumerate(e(f"lessonItems[{i}].map(x=>[x.j,x.id])")):
  assert e("location.hash")==f'#/study/{i+1}/{slot+1}/quiz'
  assert e("activeTest.items[activeTest.pos].id")==question
  e("answerStudy(0);advanceStudy()")
 assert e('location.hash')==f'#/study/{i+1}/done'
 e("document.querySelector('main .primary').click()")
assert e("st.done.length===138&&location.hash==='#/review/final/1'")
seen=[]
for n in range(e('finalSteps.length')):
 assert e('location.hash')==f'#/review/final/{n+1}'
 assert e('document.documentElement.scrollWidth<=innerWidth')
 if n<10:seen.extend(e("[...document.querySelectorAll('.atlas [data-sign]')].map(el=>Number(el.dataset.sign))"))
 if n==2:
  p.reload()
  assert e('st.revised.length===2')
 e("document.querySelector('main .primary').click()")
assert sorted(seen)==list(range(1,145))
assert e("st.revised.length===finalSteps.length&&pendingRevision()===-1")
e("document.querySelector('main .primary').click()")
assert e("location.hash==='#/exam'")
print('PASS continuous walkthrough from introduction through all 138 cards and 36 lesson summaries to exam')
e('beginTest(0);for(let j=0;j<4;j++){answerStudy(1);advanceStudy()}')
assert e("document.querySelector('.resultPanel .primary').innerText.includes('شرح الدرس')")
e('home()')
assert e("document.querySelector('.phase .unitLine .num').matches('.repeat:not(.done)')")
assert e("nextStep().fn==='mistakes()'")
print('PASS all-wrong attempt prompts rereading, no green check, remediation before exam')
assert not errors,errors
b.close()
