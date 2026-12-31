// The green car is the learner's. The example numbers are zero-based lesson cards.
function signExample(id,h){
 if(id<0||id>29)return ''
 const {box,line,txt,dot,repeat,car,actor,guide,step,scene,sign,road,mint,gold,sky}=h
 const curb='#f0e7d3',ink='#203943',red='#c93638',white='#fff'
 const arrow=(x,y,a,c=white,l=33)=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+line('M0 '+l+'V0L-8 9M0 0L8 9',c,4)+'</g>'
 const crossOut=(x,y)=>dot(x,y,14,white)+line('M'+(x-7)+' '+(y-7)+'l14 14m-14 0l14-14',red,5)
 const tree=(x,y)=>dot(x+3,y+5,14,'#aac99c')+dot(x,y,14,'#669964')+dot(x-3,y-3,10,'#80b272')+dot(x-6,y-7,4,'#aed28a')
 const walker=dot(1,16,9,'#19373925')+line('M-7 16L0 5L7 16M-11 3L0-4L10 2',ink,5)+line('M0-3V6','#f07832',10)+dot(0,-12,7,ink)
 const vertical=box(116,0,178,240,curb)+box(125,0,160,240,road)
 const centre=line('M205 0V240',white,3,'13 10')
 const horizontal=box(0,40,430,160,curb)+box(0,48,430,144,road)
 const dash=line('M0 120H430',white,3,'14 11')
 const cross=vertical+box(0,41,430,108,curb)+box(0,50,430,90,road)+box(125,37,160,116,road)
  +line('M0 95H123M288 95H430M205 0V47M205 143V240',white,3,'12 10')
 const stopLine=line('M209 151H281',white,6)
 const me=(x=245,y=212,a=0)=>car('me',x,y,a,green)
 const ahead=guide(arrow(245,24,0,mint,155))
 const stopAtLine='M245 212V181'
 const goStraight='M245 181V26'
 const crossingCar=()=>car('other',44,118,90,blue)+guide(arrow(390,118,90,sky,312))
 const letPass=()=>{
  step('استنّى قبل المفترق وخلّي السيارة الزرقاء تمرّ أوّل.',{other:'M44 118H399'},2800)
  step('بعد ما تمرّ الزرقاء، افحص الجهتين وتقدّم إذا الطريق خالية.',{me:goStraight},2200)
 }
 if(id===0){
  const cone=(x,y)=>box(x-8,y+4,16,4,ink,1)+line('M'+(x-5)+' '+(y+2)+'l5-12 5 12z','#f68a29',4)+line('M'+(x-3)+' '+(y-2)+'h6',white,3)
  step('خفّف قبل منطقة الأشغال وخليك بعيد عن العامل.',{me:'M245 212C245 167 230 157 230 120V28'},3600)
  return scene('مركبة تخفّف وتمرّ بمحاذاة الأشغال داخل مسلكها',vertical+centre+tree(48,181)+tree(77,206)+sign(9,306,148,62)+
   box(259,15,43,94,'#b78a60',6)+repeat(3,i=>cone(259,23+i*40))+cone(275,123)+
   '<g transform="translate(281 59)">'+walker+box(-9,-16,18,6,gold,3)+line('M9 0L20 15',ink,3)+'</g>'+
   txt(366,63,'أشغال')+guide(arrow(230,25,0,mint,120))+me())
 }
 if(id===1||id===2||id===18){
  const turn=id===18,straight=id===2
  step(turn?'هون اخترنا نلفّ يسار بعد ما تأكّدنا إنّ الطريق المقابلة خالية.':straight?'كمّل للأمام حسب السهم.':'ممنوع تلفّ يسار. بهالمثال الطريق سالكة لقدّام، فبنكمّل دغري.',
   {me:turn?'M245 212V135Q245 72 181 72H31':'M245 212V26'},2900)
  const choices=turn?guide(line('M245 175V134Q245 72 181 72H72',mint,4)+arrow(42,72,-90,mint)):guide(crossOut(85,72))
  return scene(turn?'طريقان متاحان، للأمام أو لليسار. الخضراء تختار اليسار':straight?'عند السهم المستقيم تسير المركبة إلى الأمام فقط':'الاستدارة يساراً ممنوعة والمركبة تتابع للأمام',
   cross+sign(turn?70:straight?69:37,305,160,60)+tree(42,191)+tree(73,205)+ahead+choices+
   (id===1?'':guide(crossOut(356,118)))+me())
 }
 if(id===3){
  step('مسموح تدخل، بس الشارع مسكّر من الطرف الثاني.',{me:'M34 153H300'},3400)
  return scene('الخضراء تدخل شارعاً ينتهي بحافة مغلقة',box(0,47,371,143,curb,11)+box(-10,56,372,125,road,4)+
   line('M0 118H335',white,3,'13 11')+repeat(6,i=>box(355,58+i*20,7,20,i%2?white:red))+
   sign(92,56,185,51)+txt(313,32,'نهاية الشارع')+tree(401,80)+tree(398,115)+
   guide(arrow(305,153,90,mint,233))+me(34,153,90))
 }
 if(id===4||id===27){
  let flashing=id===27
  letPass()
  return scene(flashing?'أصفر وامض مع شاخصة أولوية. تعبر الزرقاء أولاً ثم الخضراء':'الخضراء تفسح الطريق للزرقاء التي تعبر المفترق',
   cross+(flashing?tree(48,185):'')+sign(63,302,158,58)+(flashing?sign(130,360,153,68):'')+
   (flashing?guide(arrow(245,27,0,mint,49)+txt(64,27,'بتمرّ أول')+line('M54 34L44 95l-6-10m6 10 9-8',gold,4)+txt(91,225,'بتستنى')+line('M130 215L222 185l-9-4m9 4-5 9','#173e39',6)+line('M130 215L222 185l-9-4m9 4-5 9',gold,3)):guide(arrow(245,27,0,mint,49)+txt(60,188,'بتمرّ أول',ink,19)+line('M44 134V159',ink,2)+txt(162,224,'بتستنى',white,19)+line('M186 205L228 185',white,2)))+crossingCar()+me(245,181))
 }
 if(id===5||id===10){
  const warning=id===10
  step(warning?'خفّف عند المثلّث واستعدّ للتوقّف قبل الخطّ عند شاخصة «قف».':'توقّف تمامًا قبل الخط حتى لو المفترق فاضي.',{me:stopAtLine},1500,'brake')
  step('وقفة كاملة. افحص الطريق القاطعة وأعطِ الأولوية.',{},1250)
  step('هسّا الطريق خالية، بتقدر تكمل.',{me:goStraight},2200)
  return scene(warning?'المثلّث تحذير مسبق، والوقفة الكاملة قبل خطّ التوقّف':'تتوقف الخضراء تماماً قبل الخط ثم تعبر بعد التأكد',
   cross+stopLine+sign(64,300,142,44)+(warning?sign(24,300,193,44)+txt(383,221,'تحذير'):'')+
   txt(381,172,'قف')+tree(49,193)+guide(arrow(245,29,0,mint,108))+me())
 }
 if(id===6){
  step('خفّف وتفقّد الشارع اللي عاليمين قبل ما تتابع.',{me:'M245 212V26'},3400)
  return scene('الخضراء تتابع في الشارع بعد التأكد من خلوّ التفرع الأيمن',
   vertical+centre+box(285,41,145,108,curb)+box(280,50,150,90,road)+line('M288 95H430',white,3,'14 10')+
   sign(11,316,159,62)+txt(356,31,'شارع جانبي')+tree(61,65)+tree(42,97)+ahead+me())
 }
 if(id===7){
  const bend='M95 300V186C95 75 300 165 300 53V-60'
  const path='M119 211V187C119 103 324 190 324 54V27'
  step('خفّف قبل المنعطف. خليك بنفس المسلك مع انحناء الطريق لليمين.',{me:'M119 211V187C119 145 170.25 145.75 221.5 140'},2100)
  step('هسّا المسلك بنحني لليسار. ضلّ على يمين الخط.',{me:'M221.5 140C272.75 134.25 324 122 324 54V27'},2300)
  return scene('من أسفل الرسم تنحني الطريق يميناً ثم يساراً',line(bend,curb,104)+line(bend,road,94)+line(bend,white,3)+
   sign(5,156,183,51)+txt(58,31,'أوّلها يمين',ink,18)+txt(353,207,'بعدها يسار',ink,18)+dot(61,123,17,ink)+txt(61,130,'1',white,20)+dot(356,123,17,ink)+txt(356,130,'2',white,20)+tree(167,48)+tree(196,28)+
   guide(line(path,mint,4)+arrow(324,28,0,mint,23))+me(119,211))
 }
 if(id===8){
  const puddle=(x,y)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="38" ry="11" fill="#7093a5"/>'+line('M'+(x-23)+' '+y+'h13m8 4h11','#b8e4f2',2)
  step('خفّف تدريجيًا وخلي المسافة تكبر بينك وبين الزرقاء.',{me:'M36 156H176',other:'M138 156H395'},3800)
  return scene('مركبتان على شارع مبلّل. الخضراء تزيد مسافة الأمان',horizontal+dash+
   puddle(303,81)+puddle(198,163)+puddle(367,141)+puddle(58,99)+sign(26,5,186,53)+txt(215,28,'شارع مبلّل')+
   guide(arrow(363,156,90,sky,178))+car('other',138,156,90,blue)+me(36,156,90))
 }
 if(id===9){
  step('خفّف ووقّف قبل الممرّ. أعطِ الماشي حق الأولوية.',{me:'M245 211V132'},1850,'brake')
  step('خليك واقف لحدّ ما يكمّل الماشي عبوره بأمان.',{person:'M302 74H99'},3250)
  step('تأكّد إن الممرّ فاضي وكمّل.',{me:'M245 132V25'},1900)
  return scene('مثلث قبل ممر المشاة ومربّع عنده. تنتظر الخضراء حتى يعبر الماشي',vertical+
   line('M205 108V240',white,3,'13 11')+repeat(8,i=>box(130+i*20,54,11,41,white))+
   sign(27,316,166,56)+txt(346,154,'قبل الممرّ')+sign(96,326,43,50)+txt(350,115,'عند الممرّ')+
   guide(arrow(245,125,0,mint,51))+actor('person',302,74,0,walker)+me(245,211))
 }
 if(id===11||id===17){
  const two=id===11
  step(two?'خليك باليمين. الزرقاء جاية من الاتجاه المقابل.':'المسلكان بنفس الاتجاه. راقب المركبة اللي بجانبك.',
   {me:'M245 211V56',other:two?'M165 28V210':'M165 168V27'},2900)
  return scene(two?'المركبتان تتقابلان، كل مركبة على يمينها':'المركبتان تتقدّمان بنفس الاتجاه',
   vertical+centre+sign(two?29:94,304,147,61)+tree(70,48)+tree(45,74)+
   guide(arrow(245,42,0,mint,125)+arrow(165,two?194:28,two?180:0,sky,two?130:109))+
   car('other',165,two?28:168,two?180:0,blue)+me(245,211))
 }
 if(id===12){
  step('ممنوع تكمّل دغري من هون. بهالمثال مسموح تلفّ يمين بعد ما تتأكّد إنّ الطريق خالية.',{me:'M245 212V158Q245 118 287 118H398'},2950)
  return scene('الدخول للأمام ممنوع من هذه الجهة، تختار الخضراء شارعاً مفتوحاً يميناً',
   cross+box(201,0,9,52,road)+sign(36,294,1,47)+guide(crossOut(245,27)+line('M245 176V158Q245 118 287 118H357',mint,4)+arrow(390,118,90,mint))+
   tree(50,185)+tree(81,207)+me())
 }
 if(id===13||id===14||id===23){
  const drop=id===13,paint=id===23
  const path='M39 153H112C161 153 165 174 217 174'
  if(drop){
   step('إذا التوقّف آمن ومسموح، قرّب من حافّة الرصيف ووقّف لتنزيل الراكب فورًا.',{me:path,person:path},2300,'brake')
   step('بنزل الراكب من جهة الرصيف بدون انتظار.',{person:'M217 174V217'},1400)
   step('شغّل الغمّاز وافحص المرايا والنقطة العمياء قبل ما ترجع للسير.',{me:'M217 174C280 174 289 153 342 153H399'},2300)
  }else step('كمّل السير وابحث عن مكان مسموح لتنزيل الراكب.',{me:'M39 153H395'},3500)
  const edge=paint?repeat(20,i=>box(15+i*20,190,20,11,i%2?white:red)) : sign(drop?55:56,70,186,52)
  return scene(drop?'ينزل الراكب مباشرة على الرصيف ثم تتابع الخضراء السير دون انتظار':'تتابع الخضراء السير لأن التوقّف لإنزال راكب ممنوع هنا',
   horizontal+dash+box(0,195,430,45,curb)+edge+txt(215,29,drop?'تنزيل فوري بلا انتظار':'ممنوع التوقّف لإنزال راكب')+
   (drop?guide(line(path,mint,4)+arrow(391,153,90,mint,90))+actor('person',39,153,0,'<g transform="scale(.65)">'+walker+'</g>'):
    guide(arrow(385,153,90,mint,307))+crossOut(225,218))+me(39,153,90))
 }
 if(id===15||id===16){
  const yieldFirst=id===15
  const up='M237 212C237 178 205 170 205 136V104C205 70 237 62 237 28'
  const down='M173 28C173 62 205 70 205 104V136C205 170 173 178 173 212'
  if(yieldFirst){
   step('الأولوية للزرقاء. استنّى قبل الممرّ واترك إلها مجال تطلع منه.',{other:down},3200)
   step('الممرّ صار فاضي. مرّ بحذر.',{me:up},3200)
  }else{
   step('الأولوية إلك والممرّ خالي. اعبر بحذر.',{me:up},3200)
   step('بعد ما تطلع من الممرّ بتقدر الزرقاء تمرّ.',{other:down},3200)
  }
  const bridge='M115 0H295V57L232 96V144L295 183V240H115V183L178 144V96L115 57Z'
  return scene(yieldFirst?'الخضراء تفسح الممرّ الضيّق للزرقاء قبل المرور':'الخضراء تمرّ أولاً في الممرّ الضيّق ثم تعبر الزرقاء',
   box(0,101,430,38,'#8ec8d6')+repeat(4,i=>line('M'+(i<2?20:311)+' '+(111+14*(i%2))+'q12 -5 24 0t24 0t24 0','#b7e3ec',2))+
   '<path d="'+bridge+'" fill="'+road+'"/>'+line('M115 57L178 96V144L115 183M295 57L232 96V144L295 183',curb,6)+
   line('M205 0V46M205 194V240',white,3,'11 9')+
   sign(yieldFirst?39:93,304,166,62)+txt(358,45,'ممرّ ضيّق')+guide(txt(55,34,yieldFirst?'بتمرّ أول':'بتستنى')+txt(52,214,yieldFirst?'بتستنى':'بتمرّ أول')+line('M99 28H139l-9-7m9 7-9 7M94 211H222l-9-7m9 7-9 7','#133732',6)+line('M99 28H139l-9-7m9 7-9 7M94 211H222l-9-7m9 7-9 7',gold,3))+
   guide(arrow(205,yieldFirst?157:83,yieldFirst?180:0,yieldFirst?sky:mint,74))+
   car('other',173,28,180,blue,.85)+car('me',237,212,0,green,.85))
 }
 if(id===19||id===22){
  const island=id===22
  const path=island?'M245 212C245 170 273 177 273 128V76C273 55 260 49 260 26':'M205 212C205 155 269 166 269 117V26'
  step(island?'بهالمثال بنمرّ من يمين الجزيرة وبنضلّ برّا المساحة المخطّطة.':'مسموح تمرّ من الجهتين. هون اخترنا اليمين بعد ما تأكّدنا إنّ المسلك خالي.',{me:path},3100)
  const hatch='<path d="M205 25Q254 105 205 175Q156 105 205 25Z" fill="none" stroke="white" stroke-width="4"/>'+
   repeat(6,i=>{const x=[11,19,22,22,19,12][i];return line('M'+(205-x)+' '+(57+i*18)+'l'+(2*x)+' -14',white,4)})
  const divider=box(174,0,62,141,white,24)+box(178,4,54,133,curb,21)+tree(205,39)+sign(73,181,83,48)
  return scene(island?'تمرّ الخضراء عن يمين الجزيرة المخطّطة دون دخولها':'يمكن المرور من أيّ من جانبي العائق، وتختار الخضراء اليمين',
   box(66,0,278,240,curb)+box(74,0,262,240,road)+(island?hatch:divider)+
   guide((island?'':line('M205 185C176 157 136 158 136 115V60',mint,4)+arrow(136,30,0,mint))+
    line(path,mint,4)+arrow(island?260:269,26,0,mint,21))+(island?me():me(205,212)))
 }
 if(id===20){
  step('الخط المتواصل أقرب إلك، فخليك خلف الزرقاء بدون تجاوز.',{me:'M39 155H255',other:'M169 155H386'},3500)
  return scene('الخطّ المتواصل من جهة الخضراء يمنع التجاوز حتى لو المسلك المقابل خالٍ',
   horizontal+line('M0 126H430',white,4)+line('M0 113H430',white,4,'16 13')+
   txt(214,27,'المتقطّع من الجهة الثانية')+txt(214,225,'المتواصل من جهتك')+
   guide(arrow(139,155,90,mint,62)+arrow(379,155,90,sky,177))+me(39,155,90)+car('other',169,155,90,blue))
 }
 if(id===21){
  const path='M34 84H68C130 84 130 156 204 156H251'
  step('افحص المسلك الأيمن وشغّل الغمّاز. ارجع لليمين بأمان قبل بداية الخطّ المزدوج.',{me:path},2800)
  step('كمّل على يمين الخطّين المتواصلين.',{me:'M251 156H397'},1700)
  return scene('الخضراء تعود إلى اليمين قبل بداية الخطّ الفاصل المتواصل المزدوج',
   horizontal+line('M0 120H258',white,4,'17 7')+line('M268 114H430M268 126H430',white,4)+
   txt(128,27,'متقطّع متراصّ')+txt(345,27,'متواصل مزدوج')+guide(line(path,mint,4)+arrow(394,156,90,mint,143))+
   me(34,84,90))
 }
 if(id===24||id===25||id===26){
  const ready=id===24,jam=id===26
  let body=cross+stopLine+sign(ready?125:jam?126:127,308,149,82)
  if(ready){
   step('استعدّ، بس خليك واقف قبل الخط لحدّ ما يظهر الأخضر وتكون الطريق سالكة.',{other:'M153 73H34'},2350)
   body+=car('other',153,73,-90,blue)+guide(arrow(46,73,-90,sky,76))+me(245,181)+txt(65,193,'ضلّ واقف')
  }else{
   if(jam)body+=car('other',245,25,0,blue)+txt(365,30,'المخرج مسكّر')+guide(crossOut(245,93))
   step(jam?'الضوء أخضر بس المخرج مسكّر. استنّى قبل الخطّ حتى ما تسكّر المفترق.':'بتقدر توقف بأمان. خفّف ووقّف قبل الخط.',{me:stopAtLine},1900,'brake')
   body+=me()+txt(64,195,'قبل الخط')+line('M98 182L115 151H125','#355c55',2)+line('M125 151H197L187 145M197 151L187 157',gold,3)
  }
  return scene(ready?'أحمر وأصفر معاً. تبقى الخضراء متوقّفة قبل الخط':jam?'الضوء أخضر والطريق مزدحمة، تنتظر الخضراء خارج المفترق':'ظهر الأصفر الثابت، تتوقّف الخضراء بأمان قبل الخط',body)
 }
 if(id===28||id===29){
  const wait=id===29
  const rail=vertical+line('M205 84V240',white,3,'14 10')+
   repeat(16,i=>box(5+i*27,14,12,58,'#8e6648',2))+line('M0 26H430M0 60H430',ink,8)+line('M0 26H430M0 60H430','#c2ccd0',3)
  if(!wait){
   step('باقي 100 متر للسكّة. خفّف وخليك خلف الزرقاء بدون تجاوز.',{me:'M245 212V166',other:'M245 144V98'},2350)
   return scene('الخضراء تخفّف خلف الزرقاء عند علامة المئة متر قبل السكّة',
    rail+txt(61,121,'الرسم مش',ink,18)+txt(61,149,'بالمقياس',ink,18)+sign(22,314,137,68)+txt(348,226,'100 متر')+car('other',245,144,0,blue)+me())
  }
  step('الضوء الأحمر المزدوج بيضوي وبطفي. وقّف قبل الخطّ حتى لو الحاجز مرفوع.',{me:'M245 212V144'},2000,'brake')
  step('ضلّ واقف لحدّ ما ينتهي التحذير ويرتفع الحاجز بالكامل. افحص السكّة قبل ما تعبر.',{train:'M47 43H381'},3700)
  const train=box(-45,-20,90,40,'#eff3ef',8)+box(-42,-17,84,34,'#e9a036',6)+box(25,-14,9,28,ink,3)+
   repeat(4,i=>box(-36+i*14,-10,9,20,'#aa6623',2))+line('M38 -12v5M38 7v5',white,4)
  return scene('تقف الخضراء قبل خط التوقّف بسبب التحذير الأحمر، ويمرّ القطار أمامها',
   rail+line('M210 112H282',white,6)+sign(133,305,84,91)+txt(350,198,'أحمر وامض')+
   actor('train',47,43,0,train)+me())
 }
 return ''
}
