// Figures for the specific scenario, never substitute an unrelated dashboard warning.
function mechArt(id){
 if(id<96||id>131||!Number.isInteger(id))return ''
 const ink='#173d43',mint='#0b7a69',blue='#19739d',red='#b54a24',gold='#ffa935',paper='#fff'
 const label=(x,y,t,c=ink,n=19)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${n}" font-weight="bold" fill="${c}">${t}</text>`
 const path=(d,c=ink,w=5,f='none')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${f}"/>`
 const rect=(x,y,w,h,c=ink,r=9)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const circle=(x,y,r,c=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const at=(x,y,s,a,b)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${b}</g>`
 const drop=(x,y,c=blue)=>at(x,y,1,0,path('M0 -12Q-15 10 0 10Q15 10 0 -12',c,1,c))
 const car=path('M1 0V-20L16-25L33-45H71L90-25L116-18L120 0Z',ink,3,mint)+path('M25-25L37-39H67L81-25Z',paper,1,paper)+path('M52-40V-25',mint,4)+[24,95].map(x=>circle(x,0,13)+circle(x,0,6,paper)).join('')
 const gear=(x,t)=>rect(x-26,36,52,64)+label(x,80,t,'#ffdc87',31)
 const pedal=(x,active)=>path('M'+x+' 12v59',ink,10)+rect(x-29,46,58,62,active?gold:'#acc1bf')+path('M'+(x-17)+' 61h34m-34 14h34m-34 14h34',ink,4)
 const brake=circle(0,0,47)+circle(0,0,37,'#aec7c5')+circle(0,0,18)+circle(0,0,7,paper)+path('M19-32Q45-19 32 20',red,18)
 const engine=path('M-45-18H-27L-17-31H13L24-20H36V-6L48-12V19L36 12V23H-10L-21 14H-45ZM-54-12V11M-53 1H-46M0-31V-42M-12-42H12',ink,5,'#b9dbd5')
 let body=''
 switch(id){
  case 96:case 97:{
   body=path('M89 126H263M101 129V115H166V127',ink,5)+path('M84 56L96 111H178',mint,15)+path('M87 59L82 34',ink,6)+rect(68,13,24,36,mint)
   body+=circle(114,31,18,'#d99962')+path('M131 28l6 7h-6','#d99962',3,'#d99962')+path('M118 54L125 95L181 88L219 117L235 108',ink,15)+path('M121 56L159 72L195 56',blue,11)+path('M189 37L208 73M204 64L238 44M237 101L249 113',ink,6)
   body+=id===96?path('M95 143h85m-10-8 10 8-10 8m-65-16-10 8 10 8',mint,4)+label(268,146,'اضبط المقعد'):path('M48 13H177',red,3)+path('M172 7l7 6-7 6',red,3)+label(259,23,'بنفس المستوى',red,17)
   break
  }
  case 98:
   body=rect(108,6,144,151,'#c8ddd9',28)+circle(180,36,25,'#e7aa75')+
    path('M157 28Q178 1 203 28Q192 14 180 15Q166 14 157 28',ink,5,ink)+circle(171,34,2.8)+circle(189,34,2.8)+path('M173 46Q180 51 187 46',ink,2)+
    path('M142 131V83Q180 60 218 83V131Z',mint,17,mint)+
    path('M241 54L128 135L230 131',gold,11)+rect(120,127,17,19,red,3)+
    circle(180,114,30,ink)+circle(180,114,23,'#c7e2df')+path('M154 111L180 116L206 111M180 116V141',ink,7)+circle(180,115,9)+
    circle(151,111,7,'#e7aa75')+circle(209,111,7,'#e7aa75')+label(301,43,'كتفه اليسار',ink,18)+label(54,116,'حوضه',ink,18)+label(54,140,'اليمين',ink,18)+path('M248 56H274M91 133H114',ink,2)
   break
  case 100:body=rect(74,8,212,107)+rect(83,16,194,89,'#60747a')+path('M101 97L140 33M259 97L220 33','#ffdc87',4)+path('M126 83H234M143 56H217',paper,2)+circle(308,66,11,red)+path('M308 81V102M292 87H324M308 100L295 119M308 100L321 119',red,7)+label(180,144,'الطفل خارج صورة الكاميرا');break
  case 101:body=rect(94,8,172,102)+path('M132 93L112 39Q180 13 248 39L228 93Q180 77 132 93Z',paper,4)+[151,180,209].map(x=>at(x,53,1,0,path('M0 22C12 10-10 6 0-8M-8-2L0-10L5-1',gold,4))).join('')+label(180,142,'مزيل بخار الزجاج الأمامي');break
  case 103:body=pedal(63,true)+pedal(180,false)+pedal(297,false)+label(63,140,'القابض',red)+label(180,140,'الفرامل')+label(297,140,'الوقود');break
  case 104:body=pedal(73,true)+label(73,141,'الفرامل')+gear(184,'P')+gear(303,'D')+path('M222 68H264M252 56L264 68L252 80',mint)+label(243,141,'ثم السير للأمام');break
  case 106:body=path('M10 24L350 138','#526967',18)+path('M10 24L350 138',paper,2)+at(133,44,.87,18.5,car)+label(133,138,'غيار منخفض')+path('M269 52l59 20-22 5m22-5-14-17',mint,6);break
  case 108:body=circle(181,63,54)+circle(181,63,45,paper)+path('M145 64l6-1m7-26 5 6m18-16v7m24 4-5 6m17 19h-7',ink,4)+path('M181 72L201 48',red)+circle(181,72,6)+path('M145 102Q61 134 72 55',ink,9)+rect(61,36,22,31,mint,3)+label(180,146,'مقياس ضغط الإطارات');break
  case 109:case 111:{
   const tread=(x,wear,name)=>at(x,9,1,0,rect(-54,0,108,100,ink,17)+[-26,0,26].map(q=>path('M'+q+' 6v88','#98adaf',6)).join('')+[-45,45].map(a=>[19,39,59,79].map(y=>path('M'+a+' '+y+'l'+(-Math.sign(a)*14)+' 9','#98adaf',4)).join('')).join('')+(wear===1?rect(-32,0,64,100,'#cb6331',3):wear===2?rect(-54,2,28,96,'#cb6331')+rect(26,2,28,96,'#cb6331'):wear===3?rect(-52,1,104,98,'#556770',17):'')+label(0,134,name,ink,17))
   body=id===109?tread(265,1,'تآكل الوسط')+tread(94,2,'تآكل الطرفين'):tread(265,0,'أخاديد واضحة')+tread(94,3,'إطار ممسوح')
   break
  }
  case 110:body=at(107,83,2.4,0,vehicle(0,0,0,mint))+[68,133].map(x=>[42,99].map(y=>rect(x,y,13,28,x===133&&y===42?red:ink,4)).join('')).join('')+path('M164 53H221M178 42L164 53L178 64',red)+label(268,88,'ضغط أقلّ',red)+label(266,117,'الأمامي الأيمن');break
  case 112:body=circle(180,77,62)+circle(180,77,50,paper)+path('M124 68L180 80L236 68M180 80V132',ink,14)+circle(180,80,21)+[119,241].map(x=>rect(x-14,53,28,40,'#d3905c',12)+rect(x<180?x+3:x-17,68,14,21,'#fbc192')).join('');break
  case 113:body=at(26,96,1.72,0,car)+path('M145 96L117 119L145 142L173 119ZM110 119H180',blue,5)+path('M123 144H167M134 96H156',ink,6)+path('M145 91L220 19H241M147 76L145 91L160 88',red,4)+label(291,24,'نقطة الرفع',red,17)+label(240,145,'الرافعة');break

  case 115:body=rect(12,64,271,22,'#92a7a7')+rect(12,64,101,22,'#9b531b')+circle(305,75,26,ink)+circle(305,75,16,paper)+path('M72 56V95M175 56V95',ink,4)+label(72,42,'الأدنى')+label(175,42,'الأعلى')+label(176,136,'مستوى الزيت بين العلامتين')+path('M113 90V113M105 98L113 90L121 98',red,3);break
  case 119:body=rect(54,15,252,94,ink,16)+path('M107 32L75 62L107 92V75H145V49H107Z','#6f8987',3,'#6f8987')+path('M250 32L282 62L250 92V75H212V49H250Z','#62ed94',3,'#62ed94')+label(180,144,'مؤشّر الاتجاه الأيمن');break
  case 120:{
   const strip=x=>rect(x,34,161,126,'#445b65',6)+at(x+105,137,.87,0,vehicle(0,0,0,green))+
    rect(x+80,48,50,20,'#ffcd67',2)+path('M'+(x+88)+' 64l9 -12m7 12 9 -12m7 12 6 -9',ink,4)
   body=strip(4)+strip(195)+label(84,25,'مع ABS')+label(275,25,'بدون ABS')+
    path('M300 110V78l-8 9m8-9 8 9','#ffac9c',4)+path('M109 110C109 79 48 105 48 60V46l-8 9m8-9 8 9','#85ffd0',4)
   break
  }
  case 121:body=pedal(180,true)+path('M124 56l-13 13 13 13m-16-35L86 69l22 22m128-35 13 13-13 13m16-35 22 22-22 22',blue,4)+label(180,143,'نبض بالدعسة، ضلّ ضاغط');break
  case 122:body=path('M144 163Q100 68 245 0','#526269',106)+path('M144 163Q100 68 245 0',paper,3)+at(145,87,1.5,25,vehicle(0,0,0,mint))+label(44,43,'ESP',ink,24)+label(277,97,'يساعد على',ink,16)+label(277,123,'حفظ المسار',ink,16);break
  case 123:body=at(88,81,2.6,0,vehicle(0,0,0,mint))+[47,128].map(x=>[45,118].map(y=>rect(x-7,y-14,14,28,ink,5)).join('')).join('')+rect(121,31,14,28,red,5)+path('M149 44H208M160 34L149 44L160 54',red,4)+label(254,62,'مثال',red)+label(254,90,'فرملة عجلة')+label(254,118,'واحدة');break
  case 124:body=at(182,62,1,0,brake)+drop(103,43)+drop(115,91)+drop(267,75)+drop(254,32)+label(180,143,'ابتلال الفرامل');break
  case 125:body=gear(290,'4')+gear(180,'3')+gear(70,'2')+path('M252 67H215M225 57L215 67L225 77M142 67H105M115 57L105 67L115 77',mint,4)+label(180,138,'مثال لنزول الغيارات بالتدريج',ink,17);break
  case 126:body=rect(20,33,130,66,ink,6)+Array.from({length:9},(_,i)=>path('M'+(30+13*i)+' 41v50',gold,6)).join('')+label(85,141,'مرشّح الهواء')+rect(253,8,14,24,ink,4)+rect(245,25,30,47,'#88a7b2',5)+rect(249,28,22,43,'#f6f8ef',3)+path('M246 36H274M246 43H274M246 50H274M246 57H274','#7796a2',3)+rect(236,63,48,17,ink,3)+rect(242,79,36,27,'#7a9093',3)+path('M246 101v13h11M264 104v4',ink,5)+path('M279 113l11-7m-8 14h12m-14 6 10 8',red,3)+label(260,145,'شمعة إشعال');break
  case 127:body=label(292,35,'هواء',blue)+label(68,35,'بنزين',red)+drop(68,59,red)+path('M273 48L204 87M223 88L204 87L213 69',blue)+path('M85 49L156 87M139 88L156 87L149 69',red)+rect(108,94,145,46)+label(180,125,'خليط',paper);break
  case 128:body=at(273,70,1,0,engine)+circle(86,68,43,mint)+path('M93 36L66 71H85L78 99L106 62H87Z',gold,2,gold)+path('M162 65H198M180 47V83',ink,6)+label(86,143,'محرّك كهربائي',ink,17)+label(273,143,'محرّك احتراق',ink,17);break
  case 129:{
   const tank=(x,c,t)=>rect(x-62,47,124,60,c)+rect(x-25,25,50,20,c,4)+label(x,85,t,paper,20)
   body=tank(90,ink,'ديزل')+tank(270,blue,'AdBlue')+label(180,142,'خزّانان منفصلان',ink,17)
   break
  }
  case 130:body=rect(41,12,278,103)+label(180,52,'AdBlue',paper,24)+rect(93,66,174,25,paper,5)+rect(98,71,24,15,gold,3)+rect(125,71,137,15,ink,3)+label(180,144,'مثال لتنبيه نقص السائل');break
  case 131:body=at(116,94,1.45,0,car)+path('M109 95Q90 86 81 96T54 96M107 76Q95 67 84 76T58 76','#728389',5)+path('M289 57L308 76L342 32',mint,10)+label(180,149,'الصيانة بتخفّف تلوّث الهوا',ink,18);break
  default:return ''
 }
 return `<svg role="img" aria-label="${all[id].q[1]}" viewBox="0 0 360 162" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`
}

