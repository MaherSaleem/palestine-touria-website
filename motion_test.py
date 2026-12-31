"""Review the path geometry as rendered, including in-between positions."""
exec(open('test.py').read().split(" snap('first')")[0].replace('with sync_playwright() as pw:', 'pw=sync_playwright().start()\nif True:'))
errors=[]
p.on('pageerror',lambda err:errors.append(str(err)))
results=e("""()=>{
 let seen=0,animated=0,phases=0,faults=new Set()
 function footprint(node){
  const m=node.transform.baseVal.consolidate().matrix
  const z=node.firstElementChild.transform.baseVal.getItem(0).matrix.a
  return [[-13.8,22.8],[13.8,22.8],[13.8,-22.8],[-13.8,-22.8]].map(([x,y])=>new DOMPoint(x*z,y*z).matrixTransform(m))
 }
 function overlaps(a,b){
  for(let poly of [a,b])for(let i=0;i<2;i++){
   let x=poly[i+1].x-poly[i].x,y=poly[i+1].y-poly[i].y
   let project=v=>v.x*x+v.y*y,A=a.map(project),B=b.map(project)
   if(Math.min(...A)>=Math.max(...B)||Math.min(...B)>=Math.max(...A))return false
  }
  return true
 }
 for(let i=0;i<units.length;i++){
  lesson(i)
  for(let card of document.querySelectorAll('.concept .sample')){
   let id=+card.dataset.id,demo=lessonScene(id)
   if(!demo.svg)continue
   seen++
   let svg=card.querySelector(demo.extra?'.roadSample svg':'.stage svg')
   if(!svg)throw Error('missing '+id)
   let fail=reason=>faults.add(id+' '+reason)
   for(let t of svg.querySelectorAll('text')){
    let r=t.getBoundingClientRect(),b=svg.getBoundingClientRect()
    if(r.x<b.x-1||r.right>b.right+1||r.y<b.y-2||r.bottom>b.bottom+2)fail('text '+t.textContent)
   }
   if(!demo.steps.length)continue
   animated++
   let player=buildPlayer(card),cars=[...svg.querySelectorAll('[data-follow="1"]')]
   for(let seg of player.segments){
    phases++
    player.seek(seg.begin)
    for(let {path,node,length} of seg.paths){
     let pt=path.getPointAtLength(0),m=node.transform.baseVal.getItem(0).matrix
     if(Math.hypot(pt.x-m.e,pt.y-m.f)>1)fail('jump '+node.dataset.actor)
    }
    for(let j=0;j<=80;j++){
     player.seek(seg.begin+seg.ms*j/80)
     let boxes=cars.map(footprint)
     for(let [k,a] of boxes.entries()){
      if(a.some(pt=>!Number.isFinite(pt.x+pt.y)))fail('invalid geometry')
      for(let b of boxes.slice(k+1))if(overlaps(a,b))fail('overlap '+cars[k].dataset.actor)
      if(id===15||id===16)for(const {x,y} of a){
       const halfWidth=27+Math.max(0,Math.min(39,Math.abs(y-120)-24))*63/39
       if(Math.abs(x-205)>halfWidth-3)fail('bridge curb')
      }
      if(id===33)for(let i=0;i<4;i++){
       let b=a[i],c=a[(i+1)%4]
       for(let t=0;t<=10;t++)if(Math.hypot(b.x+(c.x-b.x)*t/10-215,b.y+(c.y-b.y)*t/10-101)<38)fail('roundabout island')
      }
     }
    }
   }
   player.seek(0)
   if(player.range.value!='0'||card.querySelector('.motionText').textContent)fail('reset')
  }
 }
 return {seen,animated,phases,faults:[...faults]}
}""")
print(results,flush=True)
assert not results['faults'] and results['animated']>=50
for id,word in [(13,'الوقوف'),(14,'التوقّف'),(54,'التجاوز'),(58,'العبور عن اليمين'),(68,'مسافة الوقوف'),(5,'خطّ التوقّف')]:
 j=e(f'()=>{{let x=all[{id}];lesson(x.i,x.j);return x.j}}')
 # The first mention may be «وقوف» or «توقّفها». Check that it opens
 # the same official definition without a repeated link further down.
 term_id=e("w=>termIndex.get(termKey(w))",word)
 link=p.locator(f'#concept{j} .inlineTerm[data-term="{term_id}"]')
 assert link.count()==1,word
 link.click()
 assert p.locator('dialog[open] h3').inner_text().startswith(word),word
 assert p.locator('dialog[open] svg,dialog[open] img').count()
 p.keyboard.press('Escape')
e('lesson(10,2)')
p.emulate_media(reduced_motion='reduce')
ctrl=p.locator('#concept2 .motion')
ctrl.locator('.drivePlay').click()
assert e('!playing') and 0<int(ctrl.locator('input').input_value())<334
ctrl.locator('input').fill('750')
assert '3 من 3' in ctrl.inner_text()
ctrl.locator('.restart').click()
p.emulate_media(reduced_motion='no-preference')
ctrl.get_by_text('خطوة خطوة').click()
p.wait_for_function('!playing')
assert '1 من 3' in ctrl.inner_text()
assert e("all.every(x=>!questionArt(x).includes('data-hint')&&!questionArt(x).includes('drivePlay'))")
for width in [320,390,768,1280]:
 p.set_viewport_size({'width':width,'height':740})
 e("pictureIndex()")
 assert p.locator('.picTile').count()==138
 assert e("document.documentElement.scrollWidth<=innerWidth")
 p.locator('#picQuery').fill('العبور عن اليمين')
 p.locator('.picTile').filter(has_text='العبور عن اليمين').filter(has_not_text='شروط').last.click()
 assert p.locator('dialog.pictureDialog').evaluate('el=>el.scrollWidth<=el.clientWidth')
 assert p.locator('dialog .popHead h3').bounding_box()['height']<80
 p.locator('dialog .popHead h3 button').first.click()
 assert p.locator('dialog[open]').count()==2
 p.keyboard.press('Escape')
 p.keyboard.press('Escape')
 p.locator('#picJump').select_option('6')
 p.locator('[onclick="largePicture(39,event)"]').click()
 p.locator('dialog .restart').click()
 assert p.locator('dialog [data-hint]').is_visible()
 p.locator('dialog a[data-route]').click()
 assert p.url.endswith('#/study/11/3')
 assert not p.locator('dialog[open]').count()
 p.go_back()
 assert p.url.endswith('#/scenes')
assert not errors, errors
print('PASS motion paths, terms, reduced motion, stepping, neutral quizzes')
b.close()
