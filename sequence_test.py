"""Check the actual reading order, including final review, and semantic color usage."""
exec(open('test.py').read().split(" snap('first')")[0].replace('with sync_playwright() as pw:', 'pw=sync_playwright().start()\nif True:'))
errors=[]
p.on('pageerror',lambda err:errors.append(str(err)))
# The learner should encounter every contrast once, after its examples.
locations=e("""()=>{
 const seen={}
 function collect(where,node){
  for(let d of node.querySelectorAll('.difference')){
   let n=groups.findIndex(g=>d.querySelector('b').textContent.endsWith(g[0]))
   if(n<0 || seen[n]!==undefined)throw new Error('unidentified or repeated '+n)
   if(!d.querySelector('.compareTry') || d.querySelector('.compareTry .ruleWord'))throw new Error('quiz '+n)
   const style=getComputedStyle(d)
   if(style.backgroundColor!=='rgb(255, 248, 225)' || parseFloat(style.borderInlineStartWidth)<4)
    throw new Error('missing contrast note styling '+n)
   for(const button of d.querySelectorAll('.compareTry .tabs button')){
    if(getComputedStyle(button).backgroundColor!=='rgb(255, 255, 255)')throw new Error('answer background '+n)
   }
   seen[n]=where
  }
 }
 for(let i=0;i<units.length;i++){
  lesson(i)
  for(let c of document.querySelectorAll('.concept')){
   let id=+c.dataset.id
   let diff=c.querySelector('.difference')
   let text=c.querySelector('.explainMore')||c.querySelector('.readingText')
   if(diff && text && !(text.compareDocumentPosition(diff)&4))throw new Error('ordering '+id)
   const keys=[...c.querySelectorAll('button.inlineTerm')].map(t=>t.dataset.term)
   if(new Set(keys).size!==keys.length || c.querySelectorAll('mark.ruleWord').length>1)throw new Error('repeated emphasis '+id)
   collect([i,+c.dataset.card],c)
  }
 }
 return Object.entries(seen).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
}""")
assert locations==e("comparisonPlace.map(({i,j})=>[i,j])") and len(locations)==32
print('PASS all 32 comparisons, lesson placements and supplementary reviews')
e('lesson(0)')
assert p.locator('#concept1 mark.ban').all_text_contents()==['ممنوع']
assert 'بمنع' in p.locator('#concept1 .explainMore').inner_text()
assert e("ruleWords('بمنع').includes('ruleWord ban')")
assert p.locator('#concept2 mark.must').filter(has_text='إلزام').count()==1
assert p.locator('#concept0 mark.warn').count()
assert p.locator('#concept0 .inlineTerm').count()>0
assert e("""()=>['مش ممنوع','بدون منع','نهاية منع التجاوز','نهاية منطقة منع تعليم السياقة','انتهاء المنع','ما في منع','لا يجوز','غير مسموح','لا يجب','منعطف','نظام منع انغلاق العجلات','بيساعد يمنع قفل العجلات','عطل بسيط يمنع السير'].every(t=>ruleWords(t)===t)""")
e('lesson(2,2)')
assert 'أمامك خطر التزحلق' in p.locator('#concept2 h2').inner_text()
assert 'تنزلق' in p.locator('#concept2 .explainMore').inner_text()
assert 'ص 7، رقم 122' in p.locator('#concept2 .signCitation').inner_text()
p.locator('#concept2 .inlineTerm').first.click()
assert 'التزحلق' in p.locator('dialog h3').inner_text()
p.keyboard.press('Escape')
for word in ['التزحلق','الانزلاق','يزحلق']:
 e(f"atlas(-1,'{word}')")
 assert p.locator('#gallery [data-sign="26"]').count()==1
assert e("()=>units.reduce((n,_,i)=>{lesson(i);return n+document.querySelectorAll('.concept .signCitation').length},0)") == 30
e('comparePage(3)')
for kind,word in [('ban','يُمنع'),('allow','يجوز'),('must','يجب')]:
 assert p.locator('mark.'+kind).filter(has_text=word).count()
e('exam(false)')
assert not p.locator('.sheet mark').count()
assert not errors,errors
print('PASS highlighted actions, negations, word boundaries, glossary and neutral exam UI')
b.close()
