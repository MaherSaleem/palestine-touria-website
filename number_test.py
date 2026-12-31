"""Verify every illustrated table, measurement geometry, saved links and navigation."""
exec(open('test.py').read().split(" snap('first')")[0].replace("with sync_playwright() as pw:","pw=sync_playwright().start()\nif True:"))
errors=[]
p.on('pageerror',lambda exc:errors.append(str(exc)))
p.set_default_timeout(5000)
p.goto('http://localhost/#/compare/numbers')
p.wait_for_function('document.fonts.status==="loaded"')
assert p.locator('#jump0 table').count()==7
assert p.locator('#jump0 .numGuide').count()==7
assert p.locator('#jump0 svg[role=img]').count()==17
for w in [320,360,390,768,1280]:
 p.set_viewport_size({'width':w,'height':740})
 assert e("document.documentElement.scrollWidth<=innerWidth"),w
 assert e("""()=>[...document.querySelectorAll('.numGuide text')].every(el=>{
  const t=el.getBBox(),v=el.ownerSVGElement.viewBox.baseVal
  return t.x>=0 && t.x+t.width<=v.width && t.y>=0 && t.y+t.height<=v.height+3
 })"""),w
 for i in range(7):
  p.locator('.reviewNav select').select_option(str(i+1))
  top=p.locator('#jump0 .compare').nth(i).bounding_box()['y']
  assert 55<=top<500,(w,i,top)
 p.locator('.up').click()
 assert e('scrollY===0')
print('PASS seven tables and 17 illustrations, jumps and label bounds at five widths')
assert e("""()=>[...document.querySelectorAll('.wheelTiles svg')].map(s=>s.querySelector('g[transform*=" 41)"]').getAttribute('transform').split('rotate(')[1]).join()==='35),-35),35)'""")
assert e("""()=>[...document.querySelectorAll('.numGuide:nth-last-child(1) [data-heading]')].every(el=>el.dataset.heading===(el.dataset.actor.startsWith('wheel')?'0':'90'))""")
def offset(actor,edge):
 return e("""([actor,edge])=>{
 let a=document.querySelector('.gapCars [data-actor="'+actor+'"]'),v=a.ownerSVGElement
 let m=v.getScreenCTM().inverse().multiply(a.getScreenCTM())
 return Math.round(new DOMPoint(0,edge).matrixTransform(m).x)
 }""",[actor,edge])
assert offset('leading',22)==134 and offset('following',-22)==54
p.locator('.gapTools button').click()
p.wait_for_function("document.querySelector('.gapTools button').disabled===false")
assert offset('following',-22)==134
p.emulate_media(reduced_motion='reduce')
p.locator('.gapTools button').click()
assert offset('leading',22)==134
p.locator('.gapTools button').click()
assert offset('following',-22)==134
print('PASS front-wheel angles and travel directions, 2-second gap geometry and reduced motion')
p.set_viewport_size({'width':360,'height':670})
p.goto('http://localhost/#/study/10/3')
p.locator('#ideaJump').select_option('4')
p.wait_for_function("location.hash.endsWith('/10/5')")
p.locator('.backPlan').click()
p.reload()
p.locator('.phase .unitLine').nth(9).click()
assert p.locator('#ideaJump').input_value()=="0" and e("scrollY===0 && location.hash.endsWith('/10/1')")
e('reviewHub()')
for q in ['الفرق بين الوقوف والتوقف','تجاوز وعبور']:
 p.locator('#reviewQuery').fill(q)
 assert p.locator('#reviewMatches .difference').count()==1,q
e('pictureIndex()')
p.locator('.picTile').nth(39).click()
p.wait_for_function('history.state.layer===1')
p.go_back()
p.wait_for_function("!document.querySelector('dialog[open]')")
p.go_forward()
p.wait_for_function("!!document.querySelector('dialog[open]')")
p.reload()
p.wait_for_function("!!document.querySelector('dialog[open]')")
p.go_back()
p.wait_for_function("!document.querySelector('dialog[open]')")
e("dictionary();window.scrollTo(0,document.body.scrollHeight)")
assert p.locator('.reviewNav a').bounding_box()['y']<50
p.locator('.reviewNav a').click()
assert p.url.endswith('#/review')
assert not errors,errors
print('PASS lesson entry resets after deep link, natural search, modal history, sticky return')
b.close()
