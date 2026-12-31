"""The same scenario must stay consistent in study, short tests and error review."""
exec(open('test.py').read().split(" snap('first')")[0].replace('with sync_playwright() as pw:', 'pw=sync_playwright().start()\nif True:'))
errors=[]
p.on('pageerror',lambda err:errors.append(str(err)))
assert e("new Set([...Object.values(hints),...finalComparisons]).size===groups.length")
for w in [320,390,768,1280]:
 p.set_viewport_size({'width':w,'height':760})
 assert e("""()=>{
 for(let i=0;i<units.length;i++){
  lesson(i)
  if(document.documentElement.scrollWidth>innerWidth||document.querySelectorAll('.concept').length!==lengthOf(i))return false
  for(let el of document.querySelectorAll('.concept .stage')){
   if(!el.querySelector('img,svg')||/NaN|undefined/.test(el.querySelector('svg')?.outerHTML||''))return false
  }
 }
 for(let j=0;j<finalSteps.length;j++){
  revisionStep(j)
  if(document.documentElement.scrollWidth>innerWidth)return false
 }
 return true
 }"""),w
print('PASS all 138 drawings and 18 final review steps at 4 widths')
assert e("""()=>signs.every(({k})=>{
 let x=signItem(k)
 return x.q.length===8 && new Set(x.q.slice(4)).size===4 &&
 x.q.slice(5).every(name=>!overlappingSigns.some(group=>group.includes(k)&&group.some(j=>signs[j-1].name===name)))
})""")
e('lesson(5)')
assert not p.locator('#concept1 .difference').count()
assert '«قف»' not in p.locator('#concept1').inner_text()
assert p.locator('#concept2 .visualCompare [data-sign="64"]').count()==1
assert p.locator('#concept2 .visualCompare [data-sign="63"]').count()==1
assert not p.locator('#concept0 .visualCompare,#concept3 .visualCompare').count()
e('lesson(3)')
assert p.locator('#concept1 .visualCompare [data-sign="69"]').count()==1
assert p.locator('#concept1 .visualCompare [data-sign="94"]').count()==1
e('atlas()')
e('Promise.all([...document.images].map(im=>im.decode()))')
assert e("document.querySelectorAll('.atlas [data-sign]').length===144")
assert e("new Set([55,56,59,54,130,127].map(signSource)).size===6")
e('st.done=[0,1,2,3,4,5];st.introDone=true;beginTest(7);for(let i=0;i<5;i++){answerStudy(0);advanceStudy()}')
assert e('activeTest.items[activeTest.pos].id===27')
e("activeTest.items[5]={...all[27],q:['64','old','old','old','1','2','3','4']};save()")
p.reload()
assert e('st.done.length===11 && activeTest.answers.length===5')
assert p.locator('.studyTest [data-sign="130"]').count()==1
assert 'قف' not in p.locator('.studyTest h2').inner_text()
e('answerStudy(1);mistakes()')
assert p.locator('[data-sign="130"]').count()==1
e('selectAnswer(1);finish()')
assert p.locator('[data-sign="130"]').count()==1
assert not p.locator('[data-sign="64"]').count()
e('start([all[76],all[97],all[132],all[27]],"test");run.ans.fill(1);finish()')
assert p.locator('.stage svg').count()==3 and p.locator('.stage [data-sign="130"]').count()==1
assert not errors,errors
print('PASS atlas image decoding, progress migration, quiz and mistake review')
b.close()
