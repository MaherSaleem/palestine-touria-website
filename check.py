exec(open('test.py').read().split(" snap('first')")[0].replace("with sync_playwright() as pw:","pw=sync_playwright().start()\nif True:"))
errors=[]
p.on('pageerror',lambda er:errors.append(er))
e("intro()")
assert p.locator('.roadGuide figure svg:visible').count()==3
p.locator('.difference button').first.click()
assert e("document.querySelector('.feedback').innerText").startswith('صح')
e("comparePage(1)");snap('compare');print(e('document.documentElement.scrollWidth'))
assert p.locator('.difference .compareTry:visible').count()==32
e('document.querySelectorAll(".compareTry").forEach(d=>d.querySelector("button").click())')
assert p.locator('.compareTry .feedback:not(:empty)').count()==32
e('atlas();document.querySelectorAll(".sign").forEach(b=>{b.click();document.querySelectorAll("dialog").forEach(d=>{d.dataset.routing="1";d.close();d.remove()})})')
print('broken',e('[...document.images].filter(x=>!x.naturalWidth).length'))
for i in [30,37,38,39,40,41,50,66]:
 e(f"lesson(all[{i}].i,all[{i}].j)")
 controls=p.locator(f'.sample[data-id="{i}"] .motion')
 controls.locator('.drivePlay').click()
 p.wait_for_function('playing?.pos>80')
 controls.locator('.drivePlay').click()
 assert e('playing===null')
 controls.locator('.restart').click()
 assert controls.locator('input').input_value()=='0'
for i in [80,99,102,92]:
 e(f'lesson(all[{i}].i,all[{i}].j)');snap('fig'+str(i))
e('exam(true);selectAnswer(0);quick();run.ans.fill(0);finish();resume()')
assert e('run.exam&&run.ans[0]===0')
e("run.end=Date.now()-1;run.pos=1;selectAnswer(0)")
assert e('st.history[0].n')==1
for i,n in enumerate([28,29,27,30,29,28,30,28]):
 e('exam(false)')
 assert e('new Set(run.items.map(x=>x.id)).size')==30
 print('repeat',e('run.items.filter(x=>st.history[0].items.some(y=>x.id===y.id)).length'))
 e(f'run.ans=run.items.map((x,j)=>Number(j>={n}));finish()')
 assert e('streak()')==[1,2,0,1,2,3,4,5][i]
snap('goal')
p.reload();assert e('streak()')==5
e('Object.values(st.review).forEach(v=>v.next=day()-1);home()')
p.locator('button[onclick="daily()"]').click()
assert e("activeTest.key==='daily' && activeTest.items.length===5")
print(e('activeTest.key'),errors)
assert not errors
