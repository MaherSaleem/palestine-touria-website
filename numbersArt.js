// Palestinian private curriculum pp. 25–32, signs p. 10, speed schedule 1 (2017).
// In horizontal scenes traffic goes right in the LOWER lane. Each inset has its own scale.
function numberArt(index){
 const {box,line,dot,txt,sign,car,repeat,road,mint,grass,gold}=roadKit()
 const ink='#123f38',red='#a02e23',pale='#ffdfcf',white='#fff',night='#243646'
 const draw=(height,label,body,bg=grass,w=320)=>`<svg viewBox="0 0 ${w} ${height}" role="img" aria-label="${label}">${box(0,0,w,height,bg)}${body}</svg>`
 const note=(title,art,caption='')=>`<figure><h4>${title}</h4>${art}${caption?' <figcaption>'+caption+'</figcaption>':''}</figure>`
 const arrow=(x,y,d=34,c=mint)=>line(`M${x} ${y}h${d}m-7 -6 7 6 -7 6`,c,3)
 const street=(top=0)=>box(0,top,320,68,road)+line('M0 '+(top+34)+'H320',white,2,'12 10')
 const measure=(x,x2,y,color)=>line(`M${x} ${y}H${x2}M${x} ${y-5}v10M${x2} ${y-5}v10`,color,2.5)
 const zone=(x,end,y)=>box(x,y,end-x,10,red)+repeat(Math.floor((end-x)/10),i=>line(`M${x+2+i*10} ${y+8}l6 -6`,pale,2))
 const tracks=(x,h)=>repeat(Math.floor(h/10),i=>box(x-5,3+10*i,28,6,'#875940',1))+[0,18].map(k=>line(`M${x+k} 0V${h}`,'#192e39',6)+line(`M${x+k} 0V${h}`,'#c5d4d9',2)).join('')
 const tree=(x,y)=>dot(x,y,9,'#629665')+dot(x-2,y-2,6,'#93c778')
 const roof=(x,y)=>box(x,y,25,22,'#fff3d8',2)+box(x-2,y,29,8,'#c56d49',2)+box(x+5,y+12,6,10,'#744b3b')+box(x+15,y+12,6,6,'#5495ab')
 const scene=()=>{
 if(index===0){
  const tiles=map([103,53,54,77],(k,i)=>{
   const [title,speed]=clusters[0][i+3]
   const bg=i===0?roof(6,4)+tree(49,15)+roof(68,3):i===1?repeat(3,j=>roof(j*34+5,3)):tree(17,14)+tree(39,10)
   const lane=i===3?box(0,21,155,61,road)+box(0,33,155,6,'#adc19b')+line('M0 60H155',white,1.5,'9 7'):
    box(0,28,155,45,road)+(i===0?'':line('M0 50H155',white,1.5,'9 7'))
   const y=i===0?53:i===3?71:62
   return `<div>${draw(90,title+'، '+speed+' كم/ساعة',bg+lane+car('speed'+i,24,y,90,green,.62)+arrow(49,y,30)+box(99,35,52,52,white,7)+sign(k,103,39,44),grass,155)}<strong>${speed} <small>كم/س</small></strong>${title}</div>`
  })
  return note('اربط كل سرعة بنوع الطريق','<div class="speedTiles">'+tiles+'</div>','البيت المشطوب بيعني نهاية الطريق البلدية. هون حدّ السرعة 80 كم/س لأنّها طريق عادية خارج المدن. انتبه لأيّ شاخصة بتحدّد سرعة خاصة.')
 }
 if(index===1){
  const cross=street()+car('cross',36,51,90,green,.87)+arrow(64,51,35)+repeat(8,i=>box(225,i*8.5+1,36,5,white))+zone(113,261,67)+measure(113,225,88,red)+txt(169,111,'12 م قبل الممرّ',red,17)
  const stop=box(0,0,320,50,road)+arrow(9,23,40)+zone(50,270,47)+measure(50,160,93,red)+measure(160,270,93,red)+txt(92,114,'20 م قبل',red,17)+txt(229,114,'20 م بعد',red,17)+line('M160 54V91',ink,3)+box(144,60,32,26,'#f8fbff',4)+box(149,63,22,18,'#184b77',4)+box(152,66,16,8,white,1)+dot(154,78,1.8,white)+dot(166,78,1.8,white)
  return note('ممنوع تصفّ بالمساحة المظلّلة بالأحمر',draw(121,'السيارة تتجه يمينًا. المنع يشمل آخر 12 مترًا قبل الممرّ وعلى الممرّ نفسه',cross),'اتبع السهم. ابدأ القياس من أوّل الممرّ وارجع 12 م بعكس السير. الممرّ نفسه ممنوع تصفّ عليه.')+
   note('محطة بلا تخطيط على الأرض',draw(121,'على جهة المحطة يمتد المنع 20 مترًا في كل اتجاه من شاخصة المحطة',stop),'هون بنقيس من <b>شاخصة المحطّة</b>. إذا في تخطيط على الأرض، اتّبع حدود المساحة المعلّمة.')+
   note('القياس من العجلة القريبة',draw(96,'الحد الأعلى بين العجلات القريبة وحافة الرصيف عند الوقوف الموازي 40 سم',box(0,0,320,76,road)+box(0,76,320,20,'#ecddc9')+line('M0 76H320','#fffcf3',3)+car('parallel',89,33,90,green,1.65)+box(109,54,15,5,'#172a38',1)+box(54,54,15,5,'#172a38',1)+line('M125 59H164M153 59V76M146 76H160',gold,2.5)+txt(235,47,'40 سم كحدّ أقصى',white,16)),'وقت الصفّ الموازي قِس باتجاه الرصيف، مش من مقدّمة المركبة.')
 }
 if(index===2){
  const rail=street(53)+car('approach',23,104,90,green,.72)+arrow(52,104,55)+tracks(286,125)
   +map([20,21,22],(k,i)=>sign(k,19+84*i,5,50)+txt(44+84*i,74,(3-i)*100+' م',white,18))
  return note('عدّ الخطوط على لوحة واحدة',draw(125,'باتجاه السهم تبقى 300 ثم 200 ثم 100 متر حتى الملتقى',rail),'اتبع السهم من اليسار لليمين. بكل زوج شاخصات، عدّ الخطوط على لوحة واحدة بس. الرقم هو <b>المتبقّي للسكّة</b>، إلا إذا مكتوب غير هيك.')+
   note('منع الوقوف قبل الملتقى وبعده',draw(112,'ممنوع صف المركبة ضمن 20 متراً قبل الملتقى وبعده',street()+arrow(7,51,22)+zone(40,150,66)+zone(170,280,66)+measure(40,150,86,red)+measure(170,280,86,red)+txt(93,105,'20 م قبل',red,16)+txt(227,105,'20 م بعد',red,16)+tracks(151,112)))+
   note('وين توقف إذا اقترب قطار؟',draw(97,'بلا خط توقف أو حاجز، اترك 4 أمتار على الأقل من مقدّمة السيارة إلى أقرب قضيب',street()+tracks(257,97)+car('halt',91,51,90,green,1)+measure(113,254,51,gold)+txt(184,89,'4 م على الأقل',ink,18)),'توقّف قبل <b>خطّ التوقّف</b>. إذا ما في خطّ، قف قبل الحاجز. إذا ما في خطّ ولا حاجز، اترك 4 م على الأقل قبل أقرب قضيب.')
 }

 if(index===3){
  function beam(y,d,name){
   // Shared origin at x=68 and 2.32 drawing units per metre.
   const end=68+d*2.32
   return box(0,y,320,80,night)+line(`M0 ${y+8}h320`,'#8999a8',2,'14 12')
    +`<path d="M68 ${y+27}L${end} ${y+12}v42L68 ${y+39}Z" fill="#ffe799"/>`
    +car('beam'+d,46,y+33,90,green)+measure(68,end,y+61,gold)
    +txt(179,y+78,name+'   '+d+' م على الأقل',white,16)
  }
  return note('نفس المقياس لنورين مختلفين',draw(180,'نور الطريق يضيء 100 متر على الأقل، ونور الالتقاء 30 مترًا على الأقل في جو صافٍ ليلًا',beam(2,100,'نور الطريق')+beam(92,30,'نور الالتقاء'),night),'هون بنقيس <b>قدّيش النور بضيء قدّامك</b> بجوّ صافٍ ليلًا. أمّا نور الفرملة، فالسؤال عن بُعد اللي بشوفه من وراك.')
 }
 if(index===4){
  const triangle=line('M212 73l12 21h-24z',white,6)+line('M212 73l12 21h-24z','#ef4939',4)
  const view=street()+box(0,68,320,30,'#ccbea8')+car('view',32,51,90,green)+car('broken',277,82,90,blue,.88)+dot(259,73,4,gold)+dot(259,91,4,gold)+triangle+line('M44 51L202 80',gold,3,'5 6')+measure(44,212,27,gold)+txt(128,20,'100 م على الأقل',white,16)
  const gap=street()+car('behind',32,51,90,green)+car('ahead',288,51,90,'#edf8ff')+box(284,39,8,12,'#e73528',2)+box(284,51,8,12,'#2481ee',2)+measure(54,266,51,gold)+txt(160,25,'100 م على الأقل',white,16)
  return note('مثلث التحذير  |  مسافة رؤية',draw(98,'يقدر السائق القادم من الخلف أن يرى المثلث قبل الوصول إليه بمئة متر على الأقل',view),'حطّ المثلّث خلف المركبة المعطّلة بحيث يشوفه السائق القادم من 100 م على الأقل. المسافة من السائق للمثلّث.')+
   note('مركبة أمن بمهمّة  |  مسافة فصل',draw(68,'بعد مرور مركبة أمن بمهمة، تبقى المركبة العادية خلفها بمئة متر على الأقل',gap),'بعد ما تمرّ مركبة الأمن، اترك 100 م على الأقل بينها وبينك إذا إنت مش مشارك بالمهمّة.')
 }
 if(index===5){
  const positions=map([1,-1,1],(turn,i)=>{
   const wheel=x=>`<g transform="translate(${x} 41) rotate(${turn*35})">${box(-6,-15,12,30,'#14252d',3)+line('M0 10V-10',gold,2.5)}</g>`
   const sx=turn>0?70:30
   const arrowPath=`M${sx} 23l${turn*12} -16m${-turn*10} 2l${turn*10} -2v10`
   let [title,desc]=clusters[5][i+3]
   const art=box(0,0,88,128,road)+line('M9 0V128',white,2,'12 11')+(i===2?'':box(88,0,12,128,'#f0d9be')+line('M88 0V128',white,2))+car('wheel'+i,50,69,0,green,1.85)+wheel(24)+wheel(76)+line(arrowPath,gold,4)
   return `<div><b>${title.replace('منحدر نزولاً','نزول')}</b>${draw(128,title+'، '+desc,art,grass,100)}<strong>${turn<0?'للوسط':i===2?'للحافّة':'للرصيف'}</strong></div>`
  })
  return note('لو صافّ على يمين الشارع','<div class="wheelTiles">'+positions+'</div>','مقدّمة السيارة لفوق بالرسم. السهم الأصفر لاتجاه <b>العجلات الأمامية</b> بعد الوقوف. من بين هالحالات الثلاث، بتوجّه العجلات نحو الوسط بس إذا كنت طالع وفي رصيف.')
 }
 if(index===6){
  // At t=0 leading rear = 134. At t=2 trailing front = 54 + 80 = 134.
  const pair=`<g class="gapCars">${car('following',32,51,90,green)+car('leading',156,51,90,blue)}</g>`
  const art=street()+arrow(232,51,53)+line('M134 28V90',gold,3,'4 4')+pair+box(130,74,8,26,'#244454',3)+box(124,73,20,9,'#fff4d1',2)+txt(198,96,'عمود ثابت',ink,16)
  return note('عدّ الثواني عند عمود ثابت',draw(108,'تبدأ الثانيتان عند مرور مؤخرة الزرقاء بالعمود وتنتهيان عند وصول مقدّمة الخضراء إليه',art)+
   `<div class="gapTools"><button class="soft" onclick="gapDemo(this)">جرّب العدّ ◀</button><output aria-live="polite">0 ثانية</output></div>`,
   'ابدأ العدّ لما تتجاوز <b>مؤخّرة السيارة الزرقاء</b> العمود. إذا وصلت <b>مقدّمة سيارتك الخضراء</b> قبل ثانيتين، خفّف تدريجيًا وزيد الفاصل. هاد تقدير لطريق جافّة ورؤية جيدة.')
 }
 }
 return `<section class="numGuide" aria-label="توضيح بالرسم">${scene()}</section>`
}
function gapDemo(btn){
 const area=btn.closest('figure'),pair=area.querySelector('.gapCars'),timer=area.querySelector('output')
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 let start
 function frame(now){
  if(!area.isConnected)return
  start??=now
  const t=still?2:Math.min((now-start)/1000,2)
  pair.setAttribute('transform','translate('+40*t+' 0)')
  timer.textContent=t===2?'مرّت ثانيتان':t>=1?'ثانية واحدة':'0 ثانية'
  if(t<2)requestAnimationFrame(frame)
  else {btn.disabled=false;btn.textContent=still?'ارجع للبداية':'↻ أعِد العدّ'}
 }
 if(still&&pair.hasAttribute('transform')){
  pair.removeAttribute('transform');timer.textContent='0 ثانية';btn.textContent='شوف بعد ثانيتين';return
 }
 if(still)return frame(0)
 btn.disabled=true
 requestAnimationFrame(frame)
}
function illustratedTables(start=0,end=clusters.length){
 return '<small class="scaleNote">اتبع السهم لتعرف اتجاه السير. الرسومات للتوضيح، خذ المسافات من الأرقام المكتوبة.</small>'+
  map(clusters.slice(start,end),(row,i)=>compactTable(row,numberArt(i+start)))
}
