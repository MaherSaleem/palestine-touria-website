// Small, reusable vector diagrams, shared by the glossary, zoom view and print layout.
function termArt(key){
 const ink='#183b43',gold='#ffbc32',mint='#0a876b',red='#d54139',sky='#3885bc',paper='#f1f6ef',road='#53636c',white='white'
 const line=(d,c=ink,w=5,f='none')=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
 const box=(x,y,w,h,c,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const dot=(x,y,r,c=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const label=(x,y,t,c=ink,n=25)=>`<text x="${x}" y="${y}" direction="ltr" text-anchor="middle" fill="${c}" font-size="${n}" font-weight="bold">${t}</text>`
 const wheel=(x,y,r=12)=>dot(x,y,r)+dot(x,y,r*.45,white)
 const person=(x,y,c)=>dot(x,y,6,c)+line(`M${x} ${y+10}v13l-7 11m7-11 8 10m-16-16 8-6 9 6`,c,5)
 const lanes=box(0,10,180,100,road)+line('M0 60H180',white,2).replace('<path','<path stroke-dasharray="12 8"')
 const car=(x,y,c)=>vehicle(x,y,-90,c)
 const rear=box(28,55,124,43,ink,12)+line('M38 58 53 27H127L142 58Z',ink,6,'#a2d5de')+box(58,67,64,20,white)+box(38,90,20,16,ink)+box(122,90,20,16,ink)
 const lamp=(x,c)=>box(x,64,23,16,c)+line('M'+(x+11)+' 55v-8m-15 12 -6 -6m36 6 6-6',c,4)
 const clock=dot(90,63,46,ink)+dot(90,63,38,white)+line('M90 39V64L113 73',mint,7)+box(80,3,20,9,ink)
 const beam=(length,y)=>line(`M50 ${y-7}l${length} -14v42L50 ${y+7}Z`,'#ffe9a2',1,'#ffe9a2')+vehicle(27,y,90,mint)
 const dial=(s,tip)=>dot(90,62,53,ink)+line('M51 67A39 39 0 1 1 129 67',white,4)+line('M90 64L'+tip,gold,5)+dot(90,64,6,gold)+label(90,94,s,white,18)
 const side=line('M21 84V58L53 51 72 28H118L140 50 161 57V84Z',ink,4,mint)+line('M66 50 79 35H95V50ZM104 35H114L128 50H104Z',white,2,white)+wheel(51,84,16)+wheel(134,84,16)
 const seat=box(35,44,28,62,ink)+box(36,88,85,20,ink)+dot(83,29,17,gold)+line('M80 54V78H117L135 98',mint,15)
 let body='',bg=paper
 switch(key){
 case 'road':case 'street':case 'lane':case 'walk':case 'user':case 'edge':
  body=box(0,0,180,120,key==='road'?'#c9aeeb':key==='walk'?gold:'#e1e4db')+box(0,25,180,70,key==='road'?'#7f5aaa':key==='street'?sky:road,0)
  if(key==='lane')body+=box(0,61,180,34,mint,0)
  body+=line('M0 60h29m13 0h31m13 0h30m14 0h30',white,2)+car(55,43,gold)+vehicle(128,78,90,'#32b88c')
  if(key==='edge')body+=line('M0 28H180M0 92H180',gold,4)+box(0,96,180,24,'#d5ab72',0)
  else body+=`<g transform="translate(95 3) scale(.56)">${person(0,0,ink)}</g>`
  if(key==='user')body+=line('M97 16L80 40',gold,3)+person(91,38,gold)
  break
 case 'median':body=lanes+box(0,51,180,18,white)+box(0,54,180,12,'#8bb354')+car(61,30,sky)+vehicle(122,87,90,gold);break
 case 'barrier':body=lanes+car(135,83,mint)+box(39,62,17,41,white)+line('M41 70l13-6m-13 18 13-6m-13 18 13-6',red,6);break
 case 'paved':body=line('M8 115 60 8H120L172 115Z',road,6,road)+line('M90 12v12m0 14v18m0 18v33',white,4)+line('M68 10 22 116M113 10 158 116',gold,3);break
 case 'pass':case 'passed':case 'shift':case 'reverse':case 'blind':
  body=lanes
  if(key==='blind')body+=line('M85 50 148 13H179V53Z',gold,1,gold)+car(81,75,mint)+car(147,33,red)
  else if(key==='reverse')body+=car(53,84,mint)+line('M85 84H155l-13-12m13 12-13 12',gold)
  else body+=car(152,85,mint)+(key==='shift'?'':car(86,85,key==='passed'?gold:sky))+line('M143 64Q130 34 104 34H28l12-11m-12 11 12 11',key==='passed'?white:gold)
  break
 case 'safe':body=dial('km/h','67 45')+line('M10 25l-7 13m23-20-7 13M170 16l-7 13m15 3-7 13',sky);break
 case 'time':body=clock;break
 case 'view':body=line('M38 60 164 16V104Z','#b4ddce',2,'#b4ddce')+line('M8 60Q40 20 70 60Q40 100 8 60Z',ink,4,white)+dot(39,60,11,mint)+person(144,40,ink);break
 case 'night':bg=ink;body=dot(90,60,43,gold)+dot(108,43,37,ink)+dot(135,60,4,white)+dot(37,26,3,white);break
 case 'fog':bg=road;body=beam(73,60)+line('M78 17h75M101 38h67M109 62h41M83 88h73M116 106h43',white,5);break
 case 'high':case 'low':bg=ink;body=beam(key==='high'?117:52,43)+label(90,101,key==='high'?'100 m':'30 m',white);break
 case 'dip':case 'switch':bg=ink;body=beam(118,29)+beam(50,89)+line('M141 62v34l-10-11m10 11 10-11',gold);break
 case 'signal':case 'brakeLight':case 'hazard':bg='#dce7e7';body=rear+lamp(33,key==='brakeLight'?red:gold)+(key==='signal'?box(124,64,23,16,'#893b3d'):lamp(124,key==='brakeLight'?red:gold));break
 case 'horn':body=line('M22 47H52L94 19V101L52 73H22Z',ink,5,mint)+line('M112 41q17 20 0 38M129 28q28 32 0 64M145 15q37 45 0 90',ink,6);break
 case 'auto':body=side;break
 case 'bus':body=box(12,19,156,72,sky,10)+box(20,29,140,32,white)+line('M53 27V63M92 27V63M128 27V63',sky,6)+wheel(46,91,15)+wheel(132,91,15);break
 case 'police':body=side+box(77,12,18,14,red)+box(95,12,18,14,sky)+box(70,59,45,9,white);break
 case 'driver':case 'permit':case 'insurance':
  body=box(17,13,146,94,key==='driver'?mint:sky,11)+box(22,19,136,82,white,7)+line('M35 38h46M35 57h36M35 76h44',ink,5)
  body+=key==='driver'?dot(120,45,14,sky)+line('M99 84V78Q120 47 141 78V84Z',sky,2,sky):key==='permit'?`<g transform="translate(85 34) scale(.4)">${side}</g>`:line('M94 39 120 29 146 39Q146 79 120 90Q94 79 94 39',mint,3,mint)+line('M107 58l10 11 17-22',white)
  break
 case 'gear':case 'neutral':body=line('M40 20V100M90 20V100M140 20V100M40 60H140',ink,9)+(key==='gear'?dot(40,20,16,gold):dot(90,60,24,gold)+label(90,69,'N'));break
 case 'clutch':body=[30,90,150].map((x,i)=>line('M'+x+' 12v41',ink,7)+box(x-19,42,38,59,i?road:gold)+line('M'+(x-10)+' 56h20m-20 13h20m-20 13h20',i?white:ink,3)).join('');break
 case 'park':body=dot(90,60,45,red)+dot(90,60,37,white)+label(90,79,'P',red,53)+line('M43 17Q10 60 43 103M137 17Q170 60 137 103',red,7);break
 case 'jack':body=line('M60 10H120M34 110H146M90 17 33 61 90 104 147 61Z',ink,8)+line('M20 61H158V44H177',mint,6);break
 case 'fluid':body=box(52,5,38,16,ink)+line('M54 24H128L146 48V110H34V48Z','#2273a8',4,'#2273a8')+label(90,77,'AdBlue',white,22);break
 case 'head':body=seat+box(26,12,33,32,gold);break
 case 'bag':body=seat+dot(136,49,33,sky)+dot(136,49,29,'#ceedff');break
 case 'amps':body=dial('A','106 39')+label(62,69,'−',white,19)+label(118,69,'+',white,19);break
 case 'speedometer':body=dial('km/h','111 42');break
 case 'machine':body=box(15,71,95,29,ink,15)+box(34,23,57,48,gold)+box(45,30,36,24,ink)+line('M93 61 121 18 152 80',gold,12)+line('M132 75H163V96H150Z',ink,4,ink);break
 case 'tractor':body=box(24,55,131,34,mint)+box(43,11,68,57,mint)+box(53,19,46,30,white)+line('M137 53V27',ink,6)+wheel(56,79,34)+wheel(138,91,20);break
 case 'cargo':body=box(10,18,95,69,sky)+line('M111 41H137L165 67V86H111Z',mint,4,mint)+wheel(43,90,17)+wheel(133,90,17);break
 default:throw Error('Missing term art '+key)
 }
 if(['pass','passed','shift','reverse','blind'].includes(key))body=`<g transform="translate(180 0) scale(-1 1)">${body}</g>`
 return `<svg viewBox="0 0 180 120" aria-hidden="true"><rect width="180" height="120" fill="${bg}" rx="12"/>${body}</svg>`
}
