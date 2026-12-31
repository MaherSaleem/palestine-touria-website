// A single definition supplies the still drawing, the lesson and every frame.
// Coordinates are in the 430 × 240 viewBox. Only the moving object is transformed.
function roadKit(){
 const road='#4a5d65',grass='#cee4c5',mint='#73ffce',gold='#ffcf58',sky='#9bd8ff'
 const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const line=(d,c='white',w=3,dash='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash||'none'}" fill="none"/>`
 const txt=(x,y,t,c='#183f38',size=16)=>`<text x="${x}" y="${y}" fill="${c}" font-weight="700" font-size="${size}" text-anchor="middle">${t}</text>`
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const guide=b=>'<g data-guide="">'+b+'</g>'
 const sign=(k,x,y,w=48)=>`<image href="${signSource(k)}" x="${x}" y="${y}" width="${w}" height="${w}"/>`
 const actor=(key,x,y,a,body,follow=false)=>`<g data-actor="${key}" data-heading="${a}" data-follow="${+follow}" transform="translate(${x} ${y}) rotate(${a})">${body}</g>`
 const car=(key,x,y,a=0,c=green,z=1,light=false)=>actor(key,x,y,a,`<g transform="scale(${z})">${vehicle(0,0,0,c)}${light?dot(-12,-17,5,gold)+dot(-12,17,4,gold):''}</g>`,true)
 const scene=(name,b,back=grass)=>`<svg class="scene" role="img" aria-label="${name}" viewBox="0 0 430 240">${box(0,0,430,240,back,14)}${b}</svg>`
 let steps=[]
 function step(text,paths,ms=2600,mode='smooth'){steps.push({text,paths,ms,mode})}
 return {road,grass,mint,gold,sky,box,line,txt,dot,repeat,guide,sign,actor,car,scene,step,steps}
}
const sceneCache=new Map()
function lessonScene(id){
 if(!sceneCache.has(id)){
  const kit=roadKit()
  const svg=id<30?signExample(id,kit):id<60?trafficArt(id,kit):roadSafety(id,kit)||ruleExample(id,kit)
  sceneCache.set(id,{svg,steps:kit.steps,extra:id<30||[60,61,62,63,64,65,70,90,135,137].includes(id)})
 }
 return sceneCache.get(id)
}
// These marks explain one vehicle's options. They are not markings on the road.
const roadKeys={
 1:'علامة × بتبيّن إنّ اللفّ لليسار ممنوع على الخضرا. السهم الأخضر مثال لمسار مسموح.',
 2:'الشاخصة الزرقا بتحدّد اتجاهك. السهم الأخضر مسار الخضرا، وكل × بتبيّن لفّة ممنوعة عليها. ممكن غيرك يمرّ بالشارع الجانبي.',
 12:'علامة × بتبيّن المدخل الممنوع على الخضرا من جهتها.',
 14:'علامة × بتبيّن وين ممنوع توقّف لتنزّل راكب.',
 18:'الأسهم الخضرا بتبيّن الخيارين المسموحين للخضرا. علامة × بتعني إنّها ما بتقدر تلفّ يمين.',
 23:'علامة × بتبيّن وين ممنوع توقّف لتنزّل راكب.',
 26:'علامة × تذكير إنّك تستنّى قبل الخطّ لحدّ ما يفضى مخرج المفترق.'
}
function drivePanel(id){
 const {steps,svg,extra}=lessonScene(id)
 if(!svg)return ''
 let sample=extra?'<div class="roadSample"><b>على الطريق</b>'+svg+'</div>':''
 if(roadKeys[id])sample+='<small class="roadKey"><b>توضيح الرسم</b> '+roadKeys[id].replace('×','<bdi class="crossKey">×</bdi>')+'</small>'
 if(!steps.length)return sample
 return sample+`<div class="motion">
  <div class="driveTools">
   <button class="drivePlay" aria-label="شغّل الحركة" title="شغّل الحركة" onclick="drive(this,'play')"></button>
   ${steps.length>1?`<button class="soft" onclick="drive(this,'step')">خطوة خطوة</button>`:''}
   <button class="soft restart" onclick="drive(this,'reset')" title="الرسم الأصلي" aria-label="ارجع للرسم الأصلي">↺</button>
  </div>
  <input dir="ltr" type="range" min="0" max="1000" value="0" aria-label="موضع الحركة" oninput="drive(this,'seek')">
  <div class="motionText" aria-live="polite"></div></div>`
}
// The same timeline powers playback, stepping, reduced motion and manual seeking.
let frame=0,playing=null
const players=new WeakMap()
function buildPlayer(card){
 let {steps,extra}=lessonScene(+card.dataset.id)
 let svg=card.querySelector(extra?'.roadSample svg':'.stage svg')
 let parts=new Map([...svg.querySelectorAll('[data-actor]')].map(node=>[node.dataset.actor,{node,start:node.getAttribute('transform')}]))
 let total=0
 let segments=steps.map(s=>{
  let begin=total
  let paths=Object.entries(s.paths).map(([key,d])=>{
   const {node}=parts.get(key)
   let path=document.createElementNS('http://www.w3.org/2000/svg','path')
   path.setAttribute('d',d)
   return {node,path,length:path.getTotalLength()}
  })
  total+=s.ms+(s.mode==='linear'?0:480)
  return {...s,begin,end:total,paths}
 })
 const button=card.querySelector('.drivePlay'),range=card.querySelector('.motion input'),status=card.querySelector('.motionText')
 let player={card,total,segments,pos:0,button,range,seek}
 function seek(ms){
  let pos=player.pos=Math.max(0,Math.min(total,ms))
  let current=segments.findIndex(s=>pos<=s.end)
  if(current<0)current=segments.length-1
  for(let {node,start} of parts.values())node.setAttribute('transform',start)
  svg.querySelectorAll('[data-guide]').forEach(g=>g.style.display=pos?'none':'')
  for(let s of segments){
   if(pos<=s.begin)break
   let t=Math.min(1,(pos-s.begin)/s.ms)
   let f=s.mode==='linear'?t:s.mode==='brake'?1-(1-t)**2:t*t*(3-2*t)
   for(let {node,path,length} of s.paths){
    let at=f*length,pt=path.getPointAtLength(at),angle=+node.dataset.heading
    if(+node.dataset.follow && length){
     let a=path.getPointAtLength(Math.max(0,at-.3)),b=path.getPointAtLength(Math.min(length,at+.3))
     angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+90+(node.dataset.follow==="-1"?180:0)
    }
    node.setAttribute('transform',`translate(${pt.x} ${pt.y}) rotate(${angle})`)
   }
  }
  const touch=svg.querySelector('[data-contact]')
  if(touch)touch.style.opacity=current===2?1:0
  const door=svg.querySelector('[data-door]')
  if(door){
   const matrix=parts.get('handle').node.transform.baseVal.getItem(0).matrix
   door.setAttribute('x2',matrix.e)
   door.setAttribute('y2',matrix.f)
  }
  const message=pos?(steps.length>1?(current+1)+' من '+steps.length+' — ':'')+steps[current].text:''
  if(status.textContent!==message)status.textContent=message
  range.value=Math.round(1000*pos/total)
  const state=playing===player?'pause':pos===total?'replay':pos?'resume':'play'
  if(button.dataset.state!==state){
   button.dataset.state=state
   button.title={pause:'إيقاف مؤقّت',replay:'أعد الحركة',resume:'كمّل الحركة',play:'شغّل الحركة'}[state]
   button.setAttribute('aria-label',button.title)
  }
 }
 return player
}
function haltDrive(reset=false){
 cancelAnimationFrame(frame)
 let p=playing
 playing=null
 if(p?.card.isConnected)p.seek(reset?0:p.pos)
}
function drive(el,action){
 let card=el.closest('.sample')||el.closest('.concept')
 if(!players.has(card))players.set(card,buildPlayer(card))
 let p=players.get(card),pause=playing===p&&action==='play'
 // Pausing refreshes the slider. Capture the requested position first.
 const destination=action==='seek'?p.total*Number(el.value)/1000:0
 haltDrive(playing!==p)
 if(pause)return
 if(action==='reset')return p.seek(0)
 if(action==='seek')return p.seek(destination)
 if(p.pos>=p.total)p.seek(0)
 let part=p.segments.find(s=>p.pos<s.end-1)||p.segments.at(-1)
 if(action!=='preview'&&!card.closest('dialog')){
  requestAnimationFrame(()=>{
   const caption=card.querySelector('.motionText')
   if(caption?.isConnected&&caption.getBoundingClientRect().bottom>innerHeight-10)caption.scrollIntoView({block:'nearest'})
  })
 }
 let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(reduced){
  // Show an intermediate position before the endpoint, without a transition.
  let mid=part.begin+part.ms/2
  return p.seek(p.pos<mid?mid:part.end)
 }
 let end=action==='step'?part.end:p.total
 playing=p
 let start=performance.now()-p.pos+(action==='preview'?1750:0)
 function tick(now){
  if(!card.isConnected||playing!==p)return
  let done=now-start>=end
  if(done)playing=null
  p.seek(done?end:now-start)
  if(!done)frame=requestAnimationFrame(tick)
 }
 tick(performance.now())
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)haltDrive()})
document.addEventListener('click',e=>{if(e.target.closest('.inlineTerm,.termName'))haltDrive()},true)
function roadSafety(id,h){
 if([79,80,81].includes(id))return parkingSlope(id,h)
 const {box,line,txt,dot,car,actor,guide,step,scene,road,mint,gold,sky}=h
 const curb='#f4e6c6',ink='#1b4246',red='#ac3726'
 const lane=box(0,60,430,120,road)+line('M0 64H430M0 176H430','#fff',2)
 const measure=(a,b,y,c)=>line(`M${a} ${y}H${b}m0-7v14M${a} ${y-7}v14`,c,4)
 const twoLanes=lane+line('M0 120H430','white',2,'14 10')
 if(id>=66&&id<=68){
  let a=id===67?212:59,b=id===66?212:365
  step('من لحظة ما تشوف الخطر لحدّ ما تضغط الفرامل، المركبة بتقطع مسافة ردّ الفعل.',{G:'M59 149H212'},1800,'linear')
  step('هسّا ضغطت الفرامل. من هون لحدّ الوقوف هي مسافة الفرملة. مجموع الجزأين هو مسافة الوقوف.',{G:'M212 149H365'},3600,'brake')
  return scene(all[id].q[1],twoLanes+measure(a,b,46,ink)+txt((a+b)/2,27,all[id].q[1],ink,18)+
   line('M59 183H212','#08795d',6)+line('M212 183H365','#ad660b',6)+[59,212,365].map((x,j)=>dot(x,183,5,ink)+txt(x,216,['انتبهت','فرملت','وقفت'][j],ink,19)).join('')+
   guide(line('M103 149H169l-12 -10m12 10 -12 10'))+car('G',59,149,90,green,1.36))
 }
 if(id===69){
  step('مؤخّرة الزرقاء مرّت بالعمود. ابدأ العدّ… ثانية واحدة.',{G:'M94 149H185',B:'M336 149H427'},1000,'linear')
  step('ثانيتان. هسّا مقدّمة الخضراء وصلت للعمود. زيد الفاصل إذا الظروف أصعب.',{G:'M185 149H276',B:'M427 149H518'},1000,'linear')
  return scene('حساب الثانيتين بين مؤخّرة المركبة الأمامية ومقدّمة مركبتك',twoLanes+line('M306 124V200',gold,3,'5 6')+dot(306,197,12,ink)+dot(306,197,6,'white')+
   txt(234,205,'عمود ثابت',ink,19)+guide(measure(124,306,149,mint))+car('B',336,149,90,blue,1.34)+car('G',94,149,90,green,1.34)+txt(215,39,'مثال على طريق جافّة بظروف جيّدة',ink,19))
 }
 if([76,82,83].includes(id)){
  let side=box(78,0,204,240,road)+box(282,0,148,240,curb)+line('M282 0V240')+car('G',250,103,0,green,1.66)+txt(353,105,'رصيف')
  if(id===76){
   step('لو صفّيت جنب الخضراء بتسكّر مسلك السير. الزرقاء بتكمّل لمكان مسموح.',{B:'M148 103V-42'})
   return scene('الوقوف بصف ثانٍ بجانب مركبة واقفة ممنوع',side+car('B',148,103,0,blue,1.68)+guide(dot(148,103,20,'#fff')+dot(148,103,17,red)+line('M141 96l14 14m0-14-14 14','white',5)+txt(150,177,'ممنوع تصفّ هون','white')))
  }
  if(id===82){
   let bike=line('M0-22V23M-12-14H12','#182b33',5)+dot(0,1,12,gold)+dot(0,-7,8,ink)
   step('الباب بضلّ مسكّر. شوف المراية وتطلّع من فوق كتفك، واستنّى الدرّاجة تمرّ.',{bike:'M173 188V-35'},2900)
   step('تأكّد مرّة ثانية إن الطريق خالية، وبعدين افتح الباب بحذر.',{handle:'M225 108A45 45 0 0 1 182 76.27'},1400)
   return scene('انتظار مرور الدرّاجة قبل فتح الباب',side+actor('bike',173,188,0,bike)+
    '<line data-door="" x1="225" y1="63" x2="225" y2="108" stroke="#ffdf79" stroke-width="7" stroke-linecap="round"/>'+
    actor('handle',225,108,0,dot(0,0,4,'#ffdf79'))+guide(line('M173 147V93l-10 10m10-10 10 10',mint,4)))
  }
  step('الخضراء أعطت إشارة وبتستنى. الأولوية للمركبة الماشية بالشارع.',{B:'M147 188V-39'})
  return scene('قبل الانطلاق من جانب الطريق، أعطِ الأولوية للمارّين',side+car('B',147,188,0,blue,1.35)+dot(230,73,7,gold)+guide(line('M147 139V38l-10 11m10-11 10 11',sky,4)))
 }
 if(id===84){
  const rescue=box(-46,-22,92,44,'white',8)+box(-37,-17,16,34,ink,3)+box(-15,-26,8,26,'#3097f5')+box(-15,0,8,26,'#df3532')+dot(15,0,15,'#cc3939')+dot(19,-3,12,'white')
  step('الإسعاف أمامك بمهمّة. حافظ على مسافة 100 متر على الأقل.',{A:'M345 149H456',G:'M75 149H186'},2550,'linear')
  return scene('مسافة السير خلف مركبة أمن في مهمة',twoLanes+actor('A',345,149,180,rescue)+car('G',75,149,90,green,1.55)+
   guide(measure(110,299,149,mint))+txt(215,39,'مركبة أمن في مهمّة')+txt(215,212,'100 متر على الأقل'))
 }
 if(id===85){
  step('السائق اللي جاي من وراك لازم يشوف مثلّث التحذير من 100 متر على الأقل. قِس من مكان السائق للمثلّث.',{B:'M61 132H190'})
  return scene('مركبة متعطّلة خارج مسلك السير والمثلّث خلفها',box(0,40,430,125,road)+line('M0 101H430','white',2,'12 10')+box(0,165,430,66,'#596d70')+line('M0 165H430',gold,3)+
   car('G',381,197,90,green,1.32)+car('B',61,132,90,blue,1.36)+line('M272 219l21-38 21 38Z','#fff',8)+line('M272 219l21-38 21 38Z','#d9382f',5)+
   guide(measure(67,293,75,mint)+line('M67 75V104M293 75V174',mint,2,'4 6'))+txt(181,28,'100 متر على الأقل',ink,18)+txt(126,204,'من السائق للمثلّث','white',19))
 }
 if(id===91){
  step('طرف الطريق عاليمين بعد الخط الأصفر. الخضراء بتضلّ بصفّ السيارات وما بتتجاوز من طرف الطريق.',{G:'M74 95H119',B:'M210 95H255',Y:'M342 95H387'},2300)
  return scene('رتل يتجه يمين الرسم، وحاشية الطريق على يمين السائق',box(0,45,430,100,road)+box(0,145,430,55,'#64747d')+line('M0 145H430',gold,5)+
   car('G',74,95,90,green,1.5)+car('B',210,95,90,blue,1.5)+car('Y',342,95,90,yellow,1.5)+txt(215,32,'شارع المركبات')+txt(215,181,'طرف الطريق','white')+guide(line('M123 95H158l-9-8m9 8-9 8')))
 }
 return ''
}
function parkingPicture(key){
 const {scene,road,box,line,txt,dot,car}=roadKit()
 const wait=key==='parkWait',title=wait?'بانتظار الراكب':'نزول فوري'
 const body=wait?
  dot(325,114,39,'#163e39')+dot(325,114,34,'white')+line('M325 90V114L344 123','#163e39',6)+dot(325,114,5,'#163e39'):
  line('M248 94L278 126','#12353f',7)+line('M258 81H315m-10 -10 10 10 -10 10','#086451',6)+
  line('M323 110V150','#17394d',14)+line('M323 115V145','#1674ab',20)+dot(323,130,13,'#794724')+dot(327,130,10,'#ffc380')
 return scene(title,box(0,0,256,240,road)+line('M126 0V240','white',3,'17 13')+box(256,0,174,240,'#f6e9cd')+line('M257 0V240','#d4b793',5)+car('me',219,125,0,green,2)+body+box(12,86,156,58,'#ffefc6',11)+txt(90,122,title,'#553c12',19))
}
// Review without changing the learner's bookmark or opening a test.
// Only filter text in the thumbnail. Zooming creates its own unfiltered SVG.
function sizeThumbs(entries){
 const labels=[]
 for(const {target} of entries){
  for(const el of target.querySelectorAll('text')){
   // A label starts with display:none, so its own screen matrix can be
   // missing or unscaled. Its parent carries the diagram's transformations.
   const m=el.parentElement.getScreenCTM()
   const scale=m?Math.min(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d)):0
   labels.push([el,parseFloat(getComputedStyle(el).fontSize)*scale>=12])
  }
 }
 for(const [el,readable] of labels)el.classList.toggle('thumbReadable',readable)
}
const thumbObserver=typeof ResizeObserver==='function'?new ResizeObserver(sizeThumbs):null
function stopThumbs(){thumbObserver?.disconnect()}
function observeThumbs(root){
 stopThumbs()
 const previews=[...root.querySelectorAll('.tiny svg,.picTile svg')].filter(svg=>svg.querySelector('text'))
 // In these thumbnails the letters ARE the dashboard symbol. Avoid an empty dial or gear selector.
 for(const svg of previews){
  const {width}=svg.viewBox.baseVal
  if(width===300&&/^(ABS|ESP)$/.test(svg.textContent))svg.setAttribute('viewBox','48 0 204 138')
  if(width===420&&svg.textContent.startsWith('Pوقوف'))svg.classList.add('gearThumb')
  if(width===180&&svg.textContent==='N')svg.classList.add('neutralThumb')
 }
 if(!thumbObserver)return sizeThumbs(previews.map(target=>({target})))
 for(const svg of previews)thumbObserver.observe(svg)
}
function pictureIndex(q=''){
 visit('scenes'+querySuffix(q),'المراجعة بالصور')
 show(1,`<div class="pictureIndex">
 <div class="row"><h1>المراجعة بالصور</h1></div>
 <p>اختار رسمة لتكبّرها وتشوف الشرح. علامة ▶ تعني إنك بتقدر تشغّل الحركة. الرسومات للتوضيح والمسافات مش على مقياس رسم.</p>
 <div class="pictureFilter"><input type="search" id="picQuery" aria-label="ابحث في الرسومات" placeholder="ابحث عن رسمة، مثلاً الدوّار" oninput="filterPictures(this.value,true);setFilter(this.value)">
 <select id="picJump" aria-label="انتقل إلى درس" onchange="if(this.value){$('picQuery').value='';filterPictures('');setFilter('');$('picUnit'+this.value).scrollIntoView();this.value=''}"><option value="">انتقل إلى درس</option>${map(units,([name],i)=>`<option value="${i}">${i+1} — ${name}</option>`)}</select></div>
 <small role="status" id="picCount"></small><div id="picList"></div></div>`)
 $('picQuery').value=q
 filterPictures(q)
}
function filterPictures(value,typing=false){
 if(typing){
  const filter=$('picQuery').parentElement
  if(filter.getBoundingClientRect().top<=61)scrollTo(0,scrollY+document.querySelector('.pictureIndex p').getBoundingClientRect().bottom)
 }
 let q=lookupKey(value)
 let cards=lessonItems.flat().filter(({q:[,title,t],i})=>!q||searchRank(title+' '+t+' '+units[i][0],q)<4)
 $('picCount').textContent=q?'عدد الرسومات المطابقة '+cards.length:''
 let match=q?termMatches(q).filter(t=>t.score<3).slice(0,4):[]
 let meanings=match.length?'<div class="tools">من المصطلحات '+map(match,({row})=>`<button class="soft" aria-haspopup="dialog" onclick="openTerm(${termList.indexOf(row)},event)">${row[0]}</button>`)+'</div>':''
 $('picList').innerHTML=meanings+map(units,([name],i)=>{
  let items=cards.filter(x=>x.i===i)
  if(!items.length)return ''
  return `<section id="picUnit${i}"><h2>${i+1} — ${name}</h2><div class="pictureGrid">${map(items,x=>{
   let {svg,steps}=lessonScene(x.id)
   return `<button class="picTile" aria-haspopup="dialog" onclick="largePicture(${x.id},event)">
   ${svg||cardArt(x)}<span>${x.q[1]}</span><small>${steps.length?'▶ شغّل المشهد':'كبّر الرسم'}</small></button>`
  })}</div></section>`
 })||'<p>ما لقينا رسمة بهالكلمة. جرّب كلمة مثل «دوّار» أو «مسلك».</p>'
 observeThumbs($('picList'))
}
function largePicture(id,event){
 const x=all[id],demo=lessonScene(id)
 const d=document.createElement('dialog')
 d.className='parkDialog pictureDialog concept'
 d.dataset.id=id
 d.setAttribute('aria-label',x.q[1])
 d.innerHTML=`<div class="popHead"><h3>${studyTerms(x.q[1])}</h3><button autofocus class="soft" aria-label="إغلاق الرسم" onclick="this.closest('dialog').close()">×</button></div>
 ${demo.extra?'':'<div class="stage">'+cardArt(x)+'</div>'}${drivePanel(id)}
 <div class="picNote">${x.id<30?img(x.q[0]):''}<div>${highlight(x.q[2])}</div></div>
 <a class="soft wide" data-route href="#/${lessonPath(x.i,x.j)}">افتح البطاقة في الدرس ←</a>`
 document.body.append(d)
 d.onclose=()=>{if(playing?.card===d)haltDrive();d.remove()}
 simplifyCard(d)
 diagramSizes(d)
 d.showModal()
 trackDialog(d,event,{picture:id})
 if(demo.steps.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches)drive(d.querySelector('.drivePlay'),'preview')
}
function crossingPicture(key){
 const {scene,box,car,road,line,txt,sign,mint}=roadKit()
 const across=key==='across'
 const street=box(130,0,170,240,road)+box(0,25,430,92,road)+line('M215 0V25M215 117V240M0 71H130M300 71H430','white',3,'12 9')
 const top=across?box(0,25,430,92,'#ffe27075')+box(122,46,186,48,'#fff6ce',10)+txt(215,78,'الطريق القاطعة','#503715',20)+line('M258 165V125l-10 11m10-11 10 11',mint,5):
  line('M221 134H293','white',7)+sign(64,331,107,62)+txt(64,140,'خطّ التوقّف')+line('M54 158L101 158L241 135l-10-6m10 6-9 8','#122d3e',7)+line('M54 158L101 158L241 135l-10-6m10 6-9 8','#ffcf58',3)
 return scene(across?'الطريق العرضية مظلّلة بالأصفر':'المركبة متوقّفة قبل الخط الأبيض',street+top+car('G',258,across?202:180,0,green,1.38))
}

// Enlarge the existing SVG in place so animations and their controls stay in sync.
function diagramSizes(root){
 for(const svg of root.querySelectorAll('.stage svg,.roadSample svg')){
  if(!svg.querySelector('text'))continue
  const pan=document.createElement('div'),toggle=document.createElement('button')
  pan.className='diagramPan'
  toggle.className='sizeDiagram'
  toggle.textContent='⤢ كبّر الرسم'
  toggle.setAttribute('aria-expanded','false')
  svg.replaceWith(pan)
  pan.append(svg)
  pan.after(toggle)
  toggle.onclick=()=>{
   const big=pan.classList.toggle('magnified')
   toggle.textContent=big?'صغّر الرسم  |  اسحب يمين أو يسار':'⤢ كبّر الرسم'
   toggle.setAttribute('aria-expanded',String(big))
   pan.tabIndex=big?0:-1
   pan.scrollLeft=big?(pan.scrollWidth-pan.clientWidth)/2:0
   pan.scrollIntoView({block:'nearest'})
  }
 }
}

// The same side profile is used for passing on a grade, descending and parking.
function sideProfile(x,y,r,c,left=false){
 const {dot}=roadKit()
 return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${left?-1:1} 1)"><path d="M-44-7V-33l13-1 10-19h35l18 19 14 5v22Z" fill="${c}" stroke="white" stroke-width="2"/><path fill="#234150" d="M-23-34l8-14h8v14Zm23 0v-14h12l13 14Z"/><path d="M37-23h8" stroke="white" stroke-width="6"/>${[-25,27].map(i=>dot(i,-9,10,'#17353a')+dot(i,-9,4,'#b7c2c8')).join('')}</g>`
}
function parkingSlope(id,h){
 const {box,line,dot,txt,actor,step,road,gold,guide,repeat}=h
 const down=id===79,curb=id!==81,steer=id===80?-32:32
 const title=down?'نزول مع رصيف':curb?'صعود مع رصيف':'صعود بدون رصيف'
 const direction=down?'للأمام':'للخلف'
 const sideAngle=down?12:-12
 const side=`<g transform="translate(180 79) rotate(${sideAngle})">`+
   box(-190,0,380,120,'#c5dfb8')+box(-190,0,380,24,road)+
   line(down?'M-68 12H68l-9 -6m9 6 -9 6':'M68 12H-68l9 -6m-9 6 9 6',gold,3)+
   actor('profile',down?-34:38,0,0,sideProfile(0,0,0,green))+'</g>'
 // Rear axle follows a circular arc. Stop when the outer edge of the front
 // tyre meets the kerb. In reverse the car faces away from the path tangent.
 const rad=Math.PI/180,r=66/Math.tan(32*rad),a=(down?13:curb?17:-40)*rad
 const dx=Math.sign(steer)*r*(1-Math.cos(a)),dy=-Math.sign(steer)*r*Math.sin(a)
 const startX=curb?261-dx-32*Math.cos(a)-66*Math.sin(a)-9*Math.abs(Math.sin(a+steer*rad))-8:211
 const startY=down?276:curb?245:237
 const tire=(x,y,angle)=>`<g transform="translate(${x} ${y}) rotate(${angle})">`+
   line('M0 -9V9','white',16)+line('M0 -9V9','#15272f',13)+line('M0 -7V7',angle?gold:'#87999e',3)+'</g>'
 const touchY=startY+dy+32*Math.sin(a)-66*Math.cos(a)-Math.sign(a+steer*rad)*9*Math.cos(a+steer*rad)
 const touch=curb?`<circle data-contact="" cx="261" cy="${touchY}" r="12" opacity="0" stroke="${gold}" stroke-width="4" fill="none"/>`:''
 const body=actor('parked',startX,startY,0,`<g transform="translate(0 -33) scale(2.4)">${vehicle(0,0,0,green)}</g>`+
   [-32,32].map(x=>tire(x,0,0)+tire(x,-66,steer)).join(''),true)
 const edge=curb?box(261,138,99,212,'#f3e5cc')+line('M264 140V348','white',5)+repeat(3,i=>line('M268 '+(180+i*80)+'H360','#d2c6af',2)):
   box(261,138,99,212,'#ddbf94')+box(281,138,79,212,'#b6d7a1')+
   repeat(7,i=>i===3?'':dot(266+(8*i)%13,155+i*29,2.8,'#aa815a')+line('M314 '+(155+i*29)+'l-4 -7m4 7 4 -7','#579253',3))
 const front=down?'عاليمين':curb?'عاليسار':'عاليمين'
 const tip=down?'نحو الرصيف':curb?'نحو الوسط':'نحو الحافّة'
 step('السيارة صافّة عاليمين. شوف العجلتين الأماميّتين، لفّيناهم '+front+'، '+tip+'.',{},1700)
 step(down?'لو تدحرجت السيارة لقدّام، العجلة الأمامية اليمين بتقرّب من الرصيف.':curb?'لو رجعت السيارة لورا، الطرف الخلفي للعجلة الأمامية اليمين بقرّب من الرصيف.':'لو رجعت السيارة لورا، مؤخّرتها بتتّجه نحو حافّة الطريق.',{
   parked:`M${startX} ${startY}A${r} ${r} 0 0 ${a>0?1:0} ${startX+dx} ${startY+dy}`,profile:down?'M-34 0H-9':'M38 0H8'
 },2500)
 step(curb?'لاحظ وين لامست العجلة الرصيف. هالملامسة ممكن تساعد تحدّ من التدحرج. لازم تفعّل فرامل الوقوف كمان.':'ما في رصيف يسند العجلة. لفّها نحو الحافّة بيساعد يوجّه مؤخّرة السيارة بعيد عن وسط الشارع. لازم تفعّل فرامل الوقوف كمان.',{},2700)
 return `<svg class="scene slopeParking" role="img" aria-label="${title}، العجلات الأمامية ${tip}، وإذا تدحرجت السيارة بتتحرّك ${direction}" viewBox="0 0 360 350">`+
   box(0,0,360,138,'#e4f3f6')+side+txt(down?284:76,27,down?'نزول':'صعود','#16433b',21)+
   txt(down?284:76,52,'التدحرج '+direction,'#16433b',17)+
   box(0,134,360,4,'white')+box(0,138,261,212,road)+edge+txt(312,237,curb?'رصيف':'حافّة','#163931',18)+
   txt(67,178,'من فوق','white',18)+txt(67,224,'لفّ العجل',gold,18)+txt(67,252,tip,gold,18)+
   guide(line(steer>0?'M36 279H98l-10 -8m10 8 -10 8':'M98 279H36l10 -8m-10 8 10 8',gold,4))+
   body.replace('data-follow="1"',down?'data-follow="1"':'data-follow="-1"')+touch+'</svg>'
}
