// Lesson illustrations, keyed to the stable order of cards. Distances are schematic.
function safetyArt(id){
 const ink='#153c40',asphalt='#455b65',light='#e6f2dc',cream='#efdcb7',sand='#e2c28d',red='#c33732',gold='#ffda63',mint='#86f3ca',navy='#224251'
 const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`
 const ln=(d,c='white',w=4,opt='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${opt?'butt':'round'}" stroke-linejoin="round" ${opt}/>`
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const label=(x,y,t,c=ink,f=19)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${f}" font-weight="bold" fill="${c}">${t}</text>`
 const car=(x,y,a=0,c=green,z=1.6)=>`<g transform="translate(${x} ${y}) scale(${z})">${vehicle(0,0,a,c)}</g>`
 const foot=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${dot(0,-24,9,'#a76238')}${ln('M-1 -10V10L-10 28M0 10L13 27',navy,8)}${ln('M-14 1L2 -12L16 3','#087964',7)}</g>`
 const svg=(title,b)=>`<svg class="scene" role="img" aria-label="${title}" viewBox="0 0 420 210"><rect width="420" height="210" rx="15" fill="${light}"/>${b}</svg>`
 const lane=rect(0,54,420,108,asphalt)+ln('M0 58H420M0 158H420','#e3e5d4',3)
 const noPark=(x,y)=>dot(x,y,20,'white')+dot(x,y,17,red)+ln(`M${x-7} ${y-7}l14 14m0 -14l-14 14`,'white',5)
 const distance=(from,to,y,c)=>ln(`M${from} ${y}H${to}m0 -8v16M${from} ${y-8}v16`,c,4)
 const road=rect(58,0,226,210,asphalt)+rect(284,0,136,210,cream)+ln('M284 0V210','#fff',6)+ln('M112 196V14m-10 12L112 14l10 12','#b3cad0',4)
 const rail=(x)=>ln(`M${x} 0V210`,'#a2855d',40,'stroke-dasharray="5 12"')+ln(`M${x-12} 0V210 M${x+12} 0V210`,ink,7)
 const siren=(x,y)=>rect(x-29,y,58,9,'#348af4',4)+rect(x,y,29,9,red,4)+ln(`M${x-34} ${y}l-12 -8m12 16l-12 8M${x+34} ${y}l12 -8m-12 16l12 8`,gold,5)
 const ambulance=(x,y)=>`<g transform="translate(${x} ${y})">`+rect(-24,-47,48,94,'white',9)+rect(-20,-35,40,15,navy,4)+siren(0,-16)+dot(0,15,16,red)+dot(5,12,13,'white')+'</g>'
 const paper=(x,y,w,h)=>rect(x,y,w,h,navy,12)+rect(x+3,y+3,w-6,h-6,'white',10)
 const entry=(x,y,c=ink)=>ln(`M${x} ${y}h74m-74 12h46`,c,4)
 const traffic=(x,y,n)=>rect(x-22,y-57,44,114,'#21363c',9)+[red,gold,'#43ef99'].map((c,i)=>dot(x,y+(i-1)*35,13,i===n?c:'#5d7373')).join('')
 if(id===71)return svg('النعاس يؤخّر ردّ الفعل',dot(304,104,72,'#fad49c')+ln('M265 90q13 11 25 0m25 0q12 11 25 0',ink,5)+dot(303,133,15,'#965040')+ln('M251 54q48 -47 104 0','#62432d',15)+ln('M218 53h-22l22 -23h-22m-2 44h-14l14 -15h-14',navy,4)+dot(99,107,66,navy)+dot(99,107,57,'white')+ln('M99 56V107L129 132',ink,6)+dot(99,107,7,red)+ln('M99 56A51 51 0 0 1 148 93',red,7)+label(210,199,'النعاس يؤخّر ردّ الفعل'))
 if(id===72||id===73){
  const intersection=id===72
  const main=intersection?rect(279,0,141,210,asphalt)+ln('M350 0V210','white',3,'stroke-dasharray="11 10"')+rect(279,54,141,108,asphalt):ln('M308 63V156','white',44,'stroke-dasharray="7 6"')+foot(308,27,.75)
  return svg('ممنوع الاصطفاف في آخر 12 مترًا قبل '+(intersection?'المفترق':'ممر المشاة'),lane+rect(117,110,162,46,'#793335')+ln('M0 108H279','white',2,'stroke-dasharray="11 9"')+main+car(58,133,90,green,1.36)+ln('M115 132h73m-12 -9l12 9 -12 9',gold,4)+distance(117,279,46,red)+label(198,30,'12 متر',red)+noPark(238,132)+label(198,195,intersection?'قبل المفترق':'قبل ممرّ المشاة'))
 }
 if(id===74||id===77){
  let train=id===74
  const marker=train?rail(210):ln('M210 163V195',ink,6)+rect(180,168,60,38,'#15619d',5)+rect(187,175,46,21,'white',4)+rect(195,178,32,9,navy,3)+dot(197,196,5,navy)+dot(223,196,5,navy)
  const heading=train?'يُمنع الوقوف ضمن 20 مترًا قبل ملتقى السكّة وبعده':'محطّة بلا علامات أرضية. يُمنع الوقوف قبل الشاخصة وبعدها على جهة المحطّة. عرض الطريق هنا 12 مترًا أو أكثر'
  return svg(heading,lane+rect(32,train?61:109,356,train?94:46,'#793335')+ln('M0 108H420','white',2,'stroke-dasharray="12 10"')+
   marker+noPark(65,132)+noPark(355,132)+distance(32,train?190:210,46,red)+distance(train?230:210,388,46,red)+
   label(109,30,'20 م قبل',red,21)+label(311,30,'20 م بعد',red,21)+
   ln('M103 132H169l-12 -9m12 9 -12 9 M251 132H317l-12 -9m12 9 -12 9',gold,5)+
   (train?label(108,194,'قبل السكّة')+label(312,194,'بعد السكّة'):label(210,90,'عرض الطريق هون 12 م أو أكثر','white',18)+label(105,193,'قبل المحطّة')+label(315,193,'بعد المحطّة')))
 }
 if(id===86)return svg('حادث مع إصابة، أبلغ الإسعاف والشرطة فوراً',rect(0,0,420,210,navy,12)+ambulance(321,97)+rect(138,10,105,148,'#bfe2df',13)+rect(143,15,95,138,ink,10)+dot(190,85,36,'#20ad70')+ln('M173 65l-6 7q3 29 36 34l7 -7m-37 -34l9 12m17 15l11 7','white',8)+label(191,39,'اتصل','white',16)+label(210,191,'الشرطة والإسعاف','white')+siren(65,91))
 if(id===87)return svg('عند تضرّر مركبة صاحبها غائب اترك إشعاراً خطياً ظاهراً وبلّغ الشرطة',rect(15,23,164,165,asphalt,9)+car(97,106,0,blue,3.1)+rect(76,57,47,34,'white',3)+ln('M83 67h32m-32 9h21',ink,3)+ln('M123 59L227 31M123 91L227 148',ink,2,'stroke-dasharray="6 5"')+paper(227,22,165,132)+label(309,57,'إشعار خطّي')+entry(270,80)+entry(270,111)+label(310,189,'وبلّغ الشرطة'))
 if(id===88||id===89||id===95){
  let vehicleDoc=id===89,insurance=id===95
  let symbol=vehicleDoc?[135,210,285].map(x=>dot(x,92,16,navy)+ln(`M${x-23} 131q23 -35 46 0`,navy,10)).join(''):insurance?ln('M209 70L243 80V100Q241 124 209 138Q177 124 175 100V80Z','#147357',5)+ln('M193 101l12 12 22-24','#147357',6):dot(177,103,26,'#d9f4ed')+dot(243,103,26,'#d9f4ed')+ln('M150 94L128 78M270 94L292 78M203 102H217',ink,6)+'<g fill="none" stroke="#153c40" stroke-width="6"><circle cx="177" cy="103" r="26"/><circle cx="243" cy="103" r="26"/></g>'
  return svg(insurance?'تأكّد من سريان وثيقة التأمين':vehicleDoc?'عدد الركّاب مسجّل في رخصة المركبة':'التزم بأي شرط في رخصتك مثل استعمال النظّارات',paper(44,9,332,192)+rect(47,12,326,43,'#09604f',7)+label(210,41,insurance?'وثيقة التأمين':vehicleDoc?'رخصة تسيير المركبة':'رخصة القيادة','white')+symbol+label(210,176,insurance?'تأكّد من الصلاحيّة':vehicleDoc?'راجع عدد الركّاب المسموح':'مثال على شرط استعمال النظّارات',ink,17))
 }
 if(id===94){
  const rear=(x,brake)=>`<g transform="translate(${x} 100)">`+ln('M-67 9L-43 -47H43L67 9','#125966',9)+rect(-72,0,144,40,'#11826d',10)+rect(-53,40,22,12,ink,4)+rect(31,40,22,12,ink,4)+rect(-24,17,48,16,'white',3)+rect(-64,8,25,14,brake?'#f63531':'#7a2b2b',4)+rect(39,8,25,14,brake?'#f63531':'#ffb000',4)+(brake?rect(-20,-11,40,7,red,3)+ln('M-80 10l-10 -4m10 13 -10 4 M80 10l10 -4m-10 13 10 4',red,4):ln('M80 10l10 -4m-10 13 10 4','#d28700',5))+'</g>'
  return svg('أضواء الفرامل حمراء، أما الغمّاز فيومض عند الإشارة إلى جهة الحركة',rear(107,true)+rear(313,false)+label(107,189,'كبح')+label(313,189,'غمّاز يمين'))
 }
 if(id===134)return svg('أنزل الراكب من جهة الرصيف بعد التوقّف التام',road+car(240,111,0,blue,2.1)+ln('M268 88L305 119',navy,8)+ln('M274 76H330m-8 -8 8 8 -8 8',ink,5)+foot(368,81,1.3)+label(348,167,'الرصيف'))
 return ''
}

// Examples without a quiz ID. Reuse the same diagrams in the book.
function noteScene(key){
 const {scene,box,sign,txt,line,road,car,dot,repeat,mint}=roadKit()
 if(key==='B0')return scene('شاخصة قف على اليسار فقط، الخضراء تريد الاستدارة يسارًا فتتوقّف قبل دخول المفترق',
  box(140,0,150,240,road)+box(0,27,430,104,road)+line('M0 79H140M290 79H430M215 132V240M215 0V27','white',2,'10 9')+
  sign(64,70,144,60)+car('G',252,174,0,green,1.24)+line('M252 139V105Q252 53 200 53H57l14 -10m-14 10 14 10',mint,4)+txt(360,167,'بدّك تلفّ يسار','#163931',18)+txt(360,199,'توقّف أوّلًا','#163931',19))
 if(key==='B1')return scene('استدارة على شكل حذوة حصان للرجوع بالاتجاه المعاكس في مكان مسموح وآمن',
  box(98,0,234,240,road)+line('M215 0V240','white',2.5,'13 12')+car('G',273,204,0,green,1.2)+
  line('M273 166V102A58 58 0 0 0 157 102V204l-10-13m10 13 10-13',mint,5)+txt(380,191,'البداية','#163931',19)+txt(49,182,'الاتجاه','#163931',18)+txt(49,209,'المعاكس','#163931',18))
 if(key==='E7')return scene('ممرّ مشاة على قسمين بينهما مساحة فاصلة، كل قسم ممرّ مستقل',
  box(0,31,430,178,road)+box(0,104,430,32,'#f3e3bc')+box(171,104,88,32,'#b9b9aa')+
  repeat(2,i=>repeat(6,j=>box(176,35+i*105+j*11,78,6,'white')))+
  line('M89 172H139l-10-9m10 9-10 9 M342 67H292l10 -9m-10 9 10 9','white',4)+
  txt(215,23,'قسم من الممرّ','#163931',18)+txt(215,233,'القسم الثاني','#163931',18)+txt(89,127,'مساحة فاصلة','#163931',17)+
  dot(216,119,11,'#25475b')+dot(216,117,7,'#ffbd84'))
 return ''
}
