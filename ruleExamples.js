// Overhead examples for signs, driver controls and exceptional situations.
function ruleExample(id,h){
 const {box,line,txt,dot,repeat,car,actor,guide,step,scene,sign,road,mint,gold,sky}=h
 const ink='#183f38',chalk='#fffdf2',sand='#f2dfb6',red='#be392e',dark='#20384a'
 const path=(d,c,opacity=1)=>`<path d="${d}" fill="${c}" opacity="${opacity}"/>`
 const group=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`
 const label=(x,y,w,t,bg=chalk,c=ink)=>box(x-w/2,y-16,w,32,bg,9)+txt(x,y+6,t,c,17)
 const tree=(x,y,s=1)=>group(x,y,s,dot(4,4,16,'#85b581')+dot(0,0,16,'#36785b')+dot(-4,-3,11,'#5f9e59')+dot(-5,-7,5,'#8ebf65'))
 const house=(x,y,s=1)=>group(x,y,s,box(4,4,64,40,'#a4af86',3)+box(0,0,63,38,'#fff5cf',2)+path('M3 3H60L48 19H15Z','#ecaa70')+path('M3 35H60L48 19H15Z','#b76345')+box(40,7,8,10,'#f5e5c6')+box(41,7,6,5,'#64463b'))
 const person=(coat=yellow,s=1)=>group(0,0,s,dot(2,3,12,'#173b4138')+box(-6,-10,12,20,coat,5)+dot(0,-11,3,'#da9467')+dot(0,11,3,'#da9467')+dot(0,0,7,'#312e3d')+dot(-4,0,4,'#f0b685'))
 const signal=(x,y,on)=>group(x,y,1,box(-14,-38,28,76,dark,8)+['#ff5140','#ffc227','#31ed91'].map((c,i)=>dot(0,(i-1)*23,9,on===i?c:'#496172')).join('')+dot(-2,(on-1)*23-2,3,'#fff9'))
 const forward=(x,y,dir=1,c='white')=>group(x,y,dir,line('M-17 0H16M6 -8L16 0L6 8',c,3))
 const lane=(fill=road)=>box(0,60,430,120,fill)+line('M0 120H430','#f8f8ec',2,'16 12')
 const town=(x,y)=>house(x,y)+tree(x+87,y+18)+house(x+112,y,.9)
 const grove=(x,y)=>repeat(4,i=>tree(x+42*i,y+i%2*7,.8+i%2*.2))
 const limit=(speed)=>label(310,212,216,'الحدّ العام '+speed+' كم/س',ink,chalk)
 const straight=(x1,x2,y=150)=>'M'+x1+' '+y+' L'+x2+' '+y
 if(id===60||id===61){
  const enter=id===60
  const city=box(0,47,196,13,sand)+box(0,180,196,13,sand)+town(8,5)+(!enter?house(22,200,.9)+tree(102,216,.8):'')
  const fields=grove(29,24)+(enter?tree(50,210)+tree(105,213,.7):'')
  const edge=enter?fields+group(234,0,1,city):city+group(234,0,1,fields)
  const title=enter?'دخول المنطقة البلدية':'خروج من المنطقة البلدية'
  step(enter?'قدّامك مدخل المنطقة البلدية. خفّف قبل الشاخصة.':'الشاخصة بتدلّ على نهاية المنطقة البلدية. الطريق بعدها عاديّة.',{me:straight(48,196)},1750)
  step(enter?'هون الحدّ العام للخصوصي 50 كم/س، إذا ما في تحديد خاص.':'هون الحدّ العام للخصوصي 80 كم/س، إذا ما في تحديد خاص.',{me:straight(196,378)},enter?2550:1900)
  return scene(title+' على طريق عاديّة بدون تحديد خاص',edge+lane()+forward(338,90,-1)+forward(99,90,-1)+sign(enter?53:54,148,184,52)+limit(enter?50:80)+guide(forward(261,150,1,mint))+car('me',48,150,90))
 }
 if(id===62||id===90){
  const title=id===62?'طريق سريعة بدون تحديد خاص':'مدخل الطريق السريعة'
  const freeway=box(0,35,430,76,road)+box(0,128,430,76,road)+line('M0 73H430M0 166H430','white',2,'16 12')+line('M0 112H430M0 127H430','#f4e9c4',4)+repeat(11,i=>dot(17+40*i,120,6,'#53865a'))
  step('لاحظ شاخصة بداية الطريق السريعة عاليمين.',{me:straight(36,155,185),other:straight(387,258,54)},1800)
  step(id===62?'الحدّ العام للخصوصي هون 110 كم/س إذا ما في تحديد خاص.':'بين الاتجاهين فاصل، وبكلّ اتجاه مسلكين على الأقلّ.',{me:straight(155,385,185),other:straight(258,28,54)},2750)
  return scene(title+'، اتجاهان بينهما فاصل وفي كل اتجاه مسلكان على الأقلّ',freeway+forward(150,92,-1)+forward(290,92,-1)+forward(150,147)+forward(290,147)+sign(77,89,205,34)+(id===62?label(312,16,208,'الحدّ العام 110 كم/س',ink,chalk):label(315,16,201,'مسلكين بكلّ اتجاه',ink,chalk))+car('me',36,185,90,green,.86)+car('other',387,54,-90,blue,.86))
 }
 if(id===63){
  step('شارع مختلط. خفّف وانتبه للناس اللي ماشية فيه.',{me:straight(48,140,146),walker:'M227 72 L227 110'},2200)
  step('استنّى لحدّ ما يمرّوا بأمان.',{walker:'M227 110 L227 217'},2900)
  return scene('الشارع مشترك بين المشاة والمركبات. الحدّ الأقصى 25 كم/س',town(12,6)+town(239,6)+box(0,52,430,134,'#b8a99b')+repeat(9,i=>line('M0 '+(57+i*15)+'H430','#cdbfb2',1.5))+repeat(8,i=>line('M'+(20+i*53)+' 52v134','#cdbfb2',1.5))+sign(103,86,185,54)+label(352,211,150,'25 كم/س',ink,chalk)+guide(line('M227 92V183l-7 -10m7 10 7 -10',ink,3))+actor('walker',227,72,0,person(blue)+group(24,-9,1,person(yellow,.75)))+car('me',48,146,90))
 }
 if(id===64||id===93||id===92){
  const night=id===92
  const beam=(x,y,rot,color)=>actor(color===green?'me':'other',x,y,0,`<g transform="rotate(${rot})">`+path('M-11 -18L-21 -110H28L11 -18Z','#fff3a6',.43)+path('M-9 -21L-13 -84H20L9 -21Z','#fff8c4',.52)+vehicle(0,0,0,color)+'</g>')
  let body=box(0,0,430,240,night?'#173842':'#93a9ae')+lane(night?'#293c51':'#465a69')+beam(52,150,90,green)
  if(night){
   step('في سيارة جاية من قدّامك. استعمل نور الالتقاء (الواطئ) عشان ما تبهر سائقها.',{me:straight(52,215),other:straight(378,215,90)},2450)
   step('بتمرّ كلّ سيارة بمسلكها بأمان.',{me:straight(215,383),other:straight(215,47,90)},2200)
   return scene('سيّارتان تسيران باتجاهين متعاكسين ليلًا باستعمال نور الالتقاء',body+beam(378,90,-90,blue)+label(215,29,187,'نور الالتقاء (الواطئ)')+label(215,210,276,'خفّف النور لما تقابل مركبة',dark,chalk))
  }
  const fogBank=repeat(7,i=>box(140+i*34,0,310,240,'#e4f0f3',15).replace('<rect','<rect opacity=".17"'))+repeat(5,i=>line('M'+(211+i%3*45)+' '+(66+i*29)+'h160','#eaf4f759',12))
  step(id===64?'الحدّ هون 50 كم/س. بالضباب خفّف حسب الرؤية.':'بالضباب استعمل النور الواطئ. العالي بنعكس عن الضباب وبيضعف الرؤية.',{me:straight(52,152)},2350)
  step('اختار سرعة بتخلّيك توقّف ضمن المسافة اللي بتشوفها بوضوح.',{me:straight(152,217)},2500)
  return scene('الضباب يحجب ما أمامك، خفّف السرعة واستعمل النور الواطئ',body+fogBank+label(302,30,205,'الرؤية محدودة بالضباب')+(id===64?sign(51,105,184,51)+label(296,210,205,'خفّف حسب مدى الرؤية',dark,chalk):label(215,210,234,'خفّف وشغّل النور الواطئ',dark,chalk)))
 }
 if(id===65){
  const down=(a,b)=>'M'+a+' '+(71+a/4)+' L'+b+' '+(71+b/4)
  const sideCar=(key,x,c)=>actor(key,x,71+x/4,Math.atan(.25)*180/Math.PI,'<g transform="scale(.86)">'+sideProfile(0,0,0,c)+'</g>')
  step('قبل النزلة، خفّف واختار غيار منخفض مناسب.',{me:down(50,82),lead:down(212,264)},1800)
  step('خلّي المحرّك يساعدك بالتهدئة، وزيد المسافة عن اللي قدّامك.',{me:down(82,143),lead:down(264,363)},2800)
  return scene('نزلة طويلة، الخضراء تترك مسافة أكبر خلف الزرقاء',
   path('M0 71L430 178.5V240H0Z','#b7d6aa')+path('M0 71L430 178.5V210L0 102.5Z',road)+
   line('M0 86.75L430 194.25','#fff',2,'18 16')+
   sign(25,343,14,69)+txt(250,48,'نزلة طويلة',ink,22)+
   sideCar('me',50,green)+sideCar('lead',212,blue)+
   label(93,196,154,'غيار منخفض',ink,chalk),'#def1f3')
 }
 if(id===70||id===122){
  const rain=id===70
  const curve='M-60 62 H120 C225 62 212 177 318 177 H480'
  const route='M120 88 C199 88 194 203 318 203 H393'
  const drops=repeat(10,i=>line('M'+(i*46+8)+' 12l-6 12m16 5-6 12m8 93-6 12m-12 13-6 12','#b3e4fa',3))
  step(rain?'الطريق مبتلّة. خفّف قبل ما توصل للمنعطف.':'خفّف قبل المنعطف، حتى مع وجود نظام الثبات.',{me:straight(43,120,88)},1700)
  step(rain?'لفّ بهدوء وما تفرمل فجأة.':'إذا بلّشت السيارة تنحرف، نظام الثبات بيساعدها ترجع لمسارها.',{me:route},4250)
  return scene(rain?'تخفيف السرعة قبل المنعطف على طريق مبتلّة':'نظام الثبات يساعد السائق على البقاء في مساره',line(curve,'#f4efda',108)+line(curve,road,103)+line(curve,'white',2,'14 12')+(rain?drops+sign(26,56,125,52):line('M120 88 Q165 89 219 77','#b33b26',4,'6 7')+label(307,72,128,'انحراف محتمل',chalk,red))+label(316,26,210,rain?'خفّف قبل المنعطف':'نظام الثبات الإلكتروني')+guide(line(route,mint,4,'10 6')+forward(393,203,1,mint))+car('me',43,88,90))
 }
 if(id===99){
  const primary=actor('me',230,88,0,path('M-16 -9L-124 4V93L-16 32Z','#ffb347',.53)+line('M-16 -9L-124 4V93L-16 32',gold,2,'6 5')+vehicle(0,0,0,green))
  step('قبل ما تنتقل للمسلك اليسار، افحص المرايا وخذ نظرة سريعة فوق كتفك اليسار.',{me:'M230 88 L230 80',side:'M158 133 L158 112'},2000)
  step('الزرقاء كانت بالنقطة العمياء. خليك بمسلكك واستنّى تمرّ.',{me:'M230 80 L230 67',side:'M158 112 L158 24'},2500)
  return scene('سيّارة زرقاء تسير بجانبك إلى الخلف قليلًا في منطقة قد لا تظهر بالمرايا',box(100,0,188,240,road)+line('M194 0V240','white',2,'12 10')+primary+car('side',158,133,0,blue)+label(356,125,133,'النقطة العمياء')+line('M292 132L185 120',chalk,3)+dot(185,120,4,gold)+guide(line('M158 91V27l-8 11m8 -11 8 11',sky,4))+tree(48,60)+tree(66,92)+tree(348,180))
 }
 if(id===100){
  const reversing=actor('me',215,60,0,path('M-7 22H7L61 132H-61Z','#b5ffda',.37)+line('M-7 22L-61 132H61L7 22',mint,2,'8 5')+vehicle(0,0,0,green))
  step('ارجع ببطء بعد ما تفحص حواليك. الكاميرا بتفرجيك جزء من المكان بس.',{me:'M215 60 L215 87'},1800)
  step('سمعت صوت طفل؟ وقّف فورًا، وتأكد وينه قبل ما تتحرّك.',{child:'M348 148 L284 148'},2450)
  return scene('السائق يتوقّف أثناء الرجوع، والطفل يقترب من الجانب خارج مجال الكاميرا',box(0,0,430,30,sand)+box(0,30,430,210,road)+repeat(4,i=>line('M'+(74+94*i)+' 30V119','white',3))+vehicle(121,76,0,yellow)+vehicle(309,76,0,blue)+reversing+actor('child',348,148,0,person(yellow,.85))+label(79,201,138,'مجال الكاميرا')+line('M148 201L201 182',chalk,2)+dot(201,182,4,mint)+guide(line('M334 148H285l9 -7m-9 7 9 7',gold,3)))
 }
 if(id===112){
  const route='M134 125 C225 125 239 193 342 193 H378'
  step('طلع الهوا من الإطار فجأة. ثبّت المقود بإيديك الثنتين وخفّف بالتدريج.',{me:'M43 125 L134 125'},2000)
  step('بعد ما تتأكد إن المكان آمن، ابتعد عن السير ووقّف. ما تكمّل على إطار مثقوب.',{me:route},3650)
  return scene('مسار مركبة تتباطأ تدريجيًّا ثم تتوقّف خارج مسلك السير في مكان آمن',box(0,30,430,128,road)+line('M0 94H430','white',2,'16 12')+box(0,158,430,64,'#78858b')+line('M0 158H430',gold,3)+label(110,192,160,'خفّف بالتدريج')+tree(372,14,.8)+forward(343,62,-1)+guide(line(route,mint,4,'10 6')+dot(378,193,6,mint))+car('me',43,125,90))
 }
 if(id===124){
  const wet=path('M0 63Q41 69 87 62T169 87Q146 109 168 134T113 177H0Z','#6eb5db',.72)+repeat(4,i=>line('M'+(25+i%2*35)+' '+(79+i*24)+'q19 -6 42 0t39 0','#c5e8f6',2))
  step('إذا تبلّلت الفرامل، ممكن تضعف لفترة قصيرة.',{me:straight(123,228,121)},2300)
  step('بمكان آمن وخالي، امشِ ببطء وجرّب الفرامل بلطف.',{me:straight(228,298,121)},2500)
  return scene('فحص الفرامل برفق في مكان خالٍ بعد ابتلالها',box(0,60,430,120,road)+wet+label(304,29,186,'مكان آمن وخالي')+tree(49,26)+tree(83,29,.8)+guide(line('M160 121H298',mint,4,'8 7'))+label(214,211,244,'افحص الفرامل بلطف')+car('me',123,121,90))
 }
 if(id===132||id===133||id===136){
  const officer=id===132, horn=id===133, crossing=id===136
  let body=box(95,0,196,240,sand)+box(110,0,166,240,road)+line('M193 105V240','white',2,'14 10')
  if(!crossing)body+=box(0,0,430,88,road)+line('M0 44H110M276 44H430','white',2,'14 10')+line('M199 100H269','white',5)
  if(officer){
   const police=dot(0,-16,11,'#c48357')+box(-14,-31,28,11,dark,4)+box(-10,-21,20,4,'#122732',2)+line('M-12 8L-32 19L-36 -4M11 7L25 25',dark,12)+box(-18,-5,36,39,dark,7)+line('M-10 -1V30M10 -1V30M-16 20H16','#d4f77a',6)+box(-43,-16,14,16,'white',5)+line('M-41 -10v-11m5 11v-14m5 14v-11m-3 12 8 -8','white',4)
   step('الضو أخضر، بس الشرطي طلب منك توقّف. اتبع أمره ووقّف قبل الخط.',{me:'M234 211 L234 130'},2300)
   return scene('شرطي المرور يرفع يده طالبًا الوقوف رغم الضوء الأخضر',body+group(221,44,1.1,police)+signal(309,131,2)+label(61,145,106,'قِف')+guide(line('M234 181V132l-7 9m7 -9 7 9',gold,3))+car('me',234,211,0))
  }
  if(horn){
   const quiet=group(57,148,.82,dot(0,0,40,chalk)+path('M-27 -6H-15L5 -21V21L-15 6H-27Z',dark)+line('M13 -10Q25 0 13 10M21 -18Q40 0 21 18',dark,4)+line('M-26 -26L26 26',red,6))
   step('الضو أخضر وتأخّر السائق لحظة. ما في خطر، فاستنّى بدون زمّور.',{front:'M234 130 L234 118'},1700)
   step('لما تتحرّك السيارة اللي قدّامك، اترك مسافة أمان وافحص المفترق قبل ما تدخل.',{front:'M234 118 L234 24',me:'M234 212 L234 154'},2600)
   return scene('تأخّر السائق عند الأخضر ليس سببًا لاستعمال الزامور',body+quiet+signal(309,131,2)+label(354,207,137,'بدون زمّور')+car('me',234,212,0)+car('front',234,130,0,blue))
  }
  step('الضو أحمر وما في خط توقّف. وقّف قبل ممرّ المشاة.',{me:'M234 211 L234 129'},2300)
  step('خلّي الممرّ فاضي للمشاة، وضلّ واقف طول ما الضوّ أحمر.',{walker:'M300 70 L75 70'},3400)
  return scene('ضوء أحمر دون خطّ توقّف. المركبة تتوقف قبل ممرّ المشاة ويبقى الممرّ مفتوحًا',body+repeat(9,i=>box(115+i*18,48,11,44,'white'))+signal(316,135,0)+actor('walker',300,70,0,person(yellow))+label(54,129,89,'قِف هون')+line('M99 129L209 107',ink,5)+line('M99 129L209 107',gold,3)+dot(209,107,4,gold)+car('me',234,211,0))
 }
 if(id===135){
  step('حتى لو الخطّ متقطّع، الشاخصة بتمنعك تتجاوز السيارة الزرقاء.',{me:straight(43,155),lead:straight(178,290)},2200)
  step('خليك بمسلكك واترك مسافة أمان.',{me:straight(155,250),lead:straight(290,385)},1900)
  const noPass=guide(line('M84 150Q121 150 144 115T208 90','#ffbf8d',3,'6 5')+dot(213,90,15,chalk)+line('M205 82l16 16m0 -16-16 16',red,5))
  return scene('الالتزام بشاخصة منع التجاوز رغم وجود خطّ متقطّع',lane()+grove(219,26)+tree(40,209)+sign(40,98,183,54)+forward(350,90,-1)+noPass+label(301,211,193,'التجاوز ممنوع')+car('me',43,150,90)+car('lead',178,150,90,blue))
 }
 if(id===137){
  step('الـ55 تخصّ الطريق الجانبي. لازم المركبة تقدر تمشي 55 كم/س على الأقل ويكون مسموح إلها بهالسرعة.',{me:straight(47,139)},2000)
  step('أقصى سرعة للخضراء 40 كم/س، فما بتدخل الطريق الجانبي. هون بتكمّل دغري.',{me:straight(139,393)},2800)
  return scene('الطريق الجانبي عليه شاخصة 55. مركبة أقصى سرعتها 40 كم/س تتابع سيرها على الطريق الرئيسي',lane()+box(174,178,104,62,road)+line('M226 183V240','white',2,'10 8')+sign(76,111,182,56)+label(160,30,299,'أقصى سرعة للمركبة 40 كم/س')+tree(371,21)+tree(405,34,.78)+forward(339,90,-1)+guide(line('M83 150H387l-10 -8m10 8 -10 8',mint,4))+car('me',47,150,90)+txt(353,217,'طريق جانبي',ink,18))
 }
 return ''
}
