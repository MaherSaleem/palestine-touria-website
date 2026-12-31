const cues=__CUES__;const explain=(s,format=highlight)=>s.split('|').map(l=>{let [a,b]=l.split('=');return '<div class=cue><b>'+format(a)+'</b><span>←</span>'+format(b)+'</div>'}).join('');
// Source: Ministry traffic signs, page 18 (329, 330, 331) and page 32 (705).
// The old school image for 330 had two parallel stripes instead of a cross.
const signData=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
function signSource(i){
 const vector=verifiedSignSvg(+i)
 if(vector)return signData(vector)
 let svg
 if(i===54)svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="white" stroke="#7e8082" stroke-width="2"/><path fill="#a4a4a4" d="M18 51L50 18 82 51H69V82H56V55H44V82H31V51Z"/><path stroke="#181818" stroke-width="13" d="M26 91L74 9"/></svg>'
 if([55,56,59].includes(i)){
  svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#1346bf" stroke="#dc1521" stroke-width="10"/><path stroke="#dc1521" stroke-width="9" d="M19 19L81 81${i===55?'':' M19 81L81 19'}"/>${i===59?'<path d="M19 81L81 19" stroke="#151515" stroke-width="12"/>':''}</svg>`
 }
 // Ministry 503, 802 and 803. Show a transition into the double line.
 if([107,108,109].includes(i)){
  const stripes=i===107?'<path stroke="#ffe433" stroke-width="5" stroke-dasharray="20 11" d="M0 39H190M0 49H190"/><path fill="#ffe433" d="M26 21l14 -7 14 7-14 7zM116 21l14-7 14 7-14 7z"/>':
    i===108?'<path stroke="white" stroke-width="4" d="M0 40H190M0 48H190"/>':
    '<path stroke="white" stroke-width="4" d="M0 40H38M0 48H38"/><path stroke="white" stroke-width="4" d="M43 44H190" stroke-dasharray="17 5"/>'
  svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 88"><rect width="190" height="88" fill="#57595c"/>'+stripes+'</svg>'
 }
 if(i===130){
  svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 114 158">
  <style>@media screen and (prefers-reduced-motion:no-preference){.blink{animation:pulse 1.4s ease-in-out 3}}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.24}}</style>
  <rect x="28" y="1" width="58" height="156" rx="11" fill="#28373e"/>
  <g fill="#56656c" stroke="#162329" stroke-width="3"><circle cx="57" cy="32" r="20"/><circle cx="57" cy="126" r="20"/><circle cx="57" cy="79" r="20"/></g>
  <g class="blink"><circle cx="57" cy="79" r="20" fill="#ffd323"/><path d="M6 79H19M10 58L21 65M10 100L21 93M95 79H108M93 65L104 58M93 93L104 100" stroke="#bf7800" stroke-width="5" stroke-linecap="round"/></g></svg>`
 }
 return svg?signData(svg):'data:image/'+([20,21,22,143,144].includes(i)?'png':'jpeg')+';base64,'+pics[i]
}
const img=i=>`<img data-sign="${+i}" src="${signSource(+i)}" alt="إشارة مرورية">`
function cardArt(x){
 const {id,q}=x
 if(x.i<0)return art(q[0])
 const demo=lessonScene(id)
 if(demo.svg&&!demo.extra)return demo.svg
 return safetyArt(id)||mechArt(id)||extraArt(id)||art(q[0])
}
const landscape=`<svg viewBox="0 0 540 315" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#97d3cc"/><stop offset="1" stop-color="#ffefbb"/></linearGradient>
<g id="olive"><path d="M0 0q4-32 -8-46m8 32 14-25" fill="none" stroke="#724736" stroke-width="6"/><path d="M-25-44c-12-20 8-34 22-32 26-10 44 24 27 39-17 17-50 10-49-7" fill="#296b55"/><path d="M-20-54q13-31 35-12M-9-40l20-12" stroke="#71a463" stroke-width="5" stroke-linecap="round" fill="none"/></g>
<g id="house"><path d="M0 0v-42h45V0" fill="#ffedc9"/><path d="M45 0v-42h14V0" fill="#d2a975"/><path d="M-3-43h64" stroke="#905838" stroke-width="5"/><path d="M9-22v-12h8v12m10 0v-12h8v12M17 0v-13q6-8 12 0V0" fill="#376961"/></g></defs>
<path fill="url(#sky)" d="M0 0H540V315H0z"/><circle cx="172" cy="79" r="43" fill="#ffda7c"/>
<path d="M0 132Q70 81 188 131T373 96T540 117V315H0" fill="#78afa1"/>
<path d="M0 149Q94 87 247 158T540 135V315H0" fill="#4b9272"/>
<g transform="translate(236 141) scale(.84)"><use href="#house" x="80" y="-19"/><use href="#house" x="36" y="-5"/><use href="#house" x="128" y="-9"/><use href="#house" y="12"/><use href="#house" x="92" y="20"/><path d="M27-40v-57q10-18 19 0v57" fill="#fae7bd"/><path d="M23-81h27M36-108v-12" stroke="#406f59" stroke-width="4"/><path d="M154-60q19-35 39 0" fill="#137963"/><use href="#house" x="150" y="-14"/></g>
<path d="M0 129Q170 191 304 150T540 168V315H0" fill="#a5bc66"/>
<path d="M0 177Q149 141 340 192T540 169V315H0" fill="#619551"/>
<path d="M320 148Q189 165 253 195T97 315H520Q514 244 327 199T335 148" fill="#fae6b7"/>
<path d="M322 148Q198 165 261 195T123 315H498Q490 244 319 199T332 148" fill="#3f585b"/>
<path d="M328 148Q208 165 290 195T313 315" stroke="#fff6cc" fill="none" stroke-width="5" stroke-dasharray="18 16"/>
<use href="#olive" transform="translate(42 210) scale(1.55)"/><use href="#olive" x="180" y="178"/><use href="#olive" transform="translate(411 206) scale(1.34)"/>
<path d="M106 260V135" stroke="#e8ede0" stroke-width="10"/><path d="M106 260V135" stroke="#294e49" stroke-width="3"/>
<path d="M106 86 55 176H157Z" fill="#fffdf3" stroke="#ed483d" stroke-width="10" stroke-linejoin="round"/><path d="M110 160Q110 141 94 135" fill="none" stroke="#233937" stroke-width="10"/>
<g transform="translate(203 184)"><ellipse cx="59" cy="91" rx="82" ry="11" fill="#163535" opacity=".45"/><rect x="2" y="63" width="23" height="32" rx="7" fill="#162e32"/><rect x="101" y="63" width="23" height="32" rx="7" fill="#162e32"/>
<path d="M-3 80V52L9 37 22 8Q28-1 60 0Q98-1 103 7L117 36 129 48V81Q64 94-3 80" fill="#ffb32d" stroke="#9a531e" stroke-width="3"/>
<path d="M17 36 28 10Q64 5 96 10L107 36Z" fill="#23525a"/><path d="M42 9H62L43 35H23M70 9H78L59 35H51" fill="#529497"/>
<path d="M-9 35H4M120 35H135M34 64H92" stroke="#193f43" stroke-width="10" stroke-linecap="round"/><path d="M2 49 27 53 23 63H4M124 49 99 53 103 63H122" fill="#fffadb"/><path d="M1 78H122" stroke="#d87e1d" stroke-width="7"/><rect x="45" y="71" width="36" height="11" rx="2" fill="#fafdf1"/></g>
<path d="M81 56q10-6 15 2 7-9 16-7m-4-15q6-5 11 0 3-6 10-6" stroke="#256158" fill="none" stroke-width="3"/></svg>`
function vehicle(x,y,rot,color){return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-13" y="-22" width="26" height="44" rx="8" fill="${color}" stroke="#fff" stroke-width="1.6"/><path d="M-10-13H10L8-5H-8ZM-9 14H9L8 8H-8Z" fill="#203845"/><path d="M-9-18h5m8 0h5" stroke="white" stroke-width="3"/></g>`}
const green='#00ad76',blue='#2481ee',yellow='#fcb725'
function scene(k){
let vert='<path d="M215 0V240" stroke="#fff" stroke-dasharray="12 8" stroke-width="2"/>',base='<rect width="430" height="240" rx="14" fill="#c7e1c4"/>',road='#52616a',p=base+'<path fill="'+road+'" d="M163 0h104v240H163Z"/>'+vert+'<path d="M0 68H430V172H0Z" fill="'+road+'"/><path d="M0 120H163M267 120H430" stroke="#f7f5de" stroke-width="2" stroke-dasharray="12 8"/>'
const arrow=(d,c)=>'<path fill="none" stroke="'+c+'" stroke-linecap="round" stroke-width="4" d="'+d+'"/>'
if(k=='gap'||k=='brake'){p=base+`<rect y="52" width="430" height="132" fill="${road}"/><path d="M254 73H182l10-8m-10 8 10 8" stroke="#fff" stroke-width="3" fill="none"/><path stroke="#fff" stroke-width="3" stroke-dasharray="20 14" d="M0 95H430"/>`+vehicle(365,139,-90,green)+(k=='brake'?'':vehicle(64,139,-90,blue)+arrow('M105 148H325M105 139v18M325 139v18','#fff'))
if(k=='brake')p+=arrow('M105 168H236',yellow)+arrow('M236 168H365','#4ce7ae')+'<text x="365" y="211" text-anchor="middle">انتبهت</text><text x="236" y="211" text-anchor="middle">فرملت</text><text x="105" y="211" text-anchor="middle">وقفت</text>'
}else if(k=='round'){p+=`<circle cx="215" cy="120" r="98" fill="${road}"/><circle cx="215" cy="120" r="49" fill="#aaca7e" stroke="white" stroke-width="4"/>`+vehicle(242,216,0,green)+vehicle(166,171,132,blue)+arrow('M197 189Q238 203 269 164l-14 2m14-2-1 14','#fff')
}else{
if(k=='dirt')p+='<path d="M266 68H430V172H266Z" fill="#bc9159"/>'
if(k!='rotate')p+=vehicle(241,209,0,green)+arrow(k=='left'?'M241 181V142Q241 93 194 93H97l10-9m-10 9 10 9':k=='turn'?'M241 181Q241 146 289 146H375l-9-9m9 9-9 9':'M241 181V28l-9 10m9-10 9 10','#59f8b8')
if(k=='left')p+=vehicle(189,29,180,blue)+arrow('M189 57V208l-9-9m9 9 9-9','#82caff')
else if(k!='turn')p+=vehicle(334,94,-90,blue)+arrow('M302 94H97l9-9m-9 9 9 9','#85cdff')
if(k=='three'||k=='rotate')p+=vehicle(189,29,180,yellow)+arrow('M189 57V205l-8-8m8 8 8-8','#ffcf4c')
if(k=='stop'||k=='three')p+='<image href="data:image/jpeg;base64,'+pics[k=='stop'?64:63]+'" x="'+(k=='stop'?275:278)+'" y="'+(k=='stop'?16:181)+'" width="47" height="47"/>'
}
return '<svg class="scene" viewBox="0 0 430 240">'+p+'</svg>'
}
const icons={oil:'M24 43h20l13 13 28-19 7 6-32 31H30L12 53V42h12v23M26 32h20M36 32v11M89 58q-13 18 0 18t0-18',heat:'M40 57V18q10-11 18 0v39a15 15 0 1 1-18 0M60 23h12M60 35h12M60 47h12M8 87q9-6 19 0t19 0 19 0 19 0',battery:'M10 30h80v51H10ZM22 30v-9h13v9M65 30v-9h13v9M21 53h16M61 53h16M69 45v16',engine:'M14 43h12l9-12h33l8 12v7l15-7v34l-15-8v10H36L25 68H14ZM6 39v32M6 54h8M40 20h22M51 20v11',belt:'M50 10a12 12 0 1 0 .1 0M26 84V58Q26 39 45 39h10q19 0 19 19v26M15 82 84 23M15 68l70 15',hybrid:'M51 8 22 57h24l-3 35 33-52H52Z',tire:'M50 10a40 40 0 1 0 .1 0M50 26a24 24 0 1 0 .1 0M50 29v42M29 50h42M35 35l30 30M35 65l30-30'}
function art(k){
if(k==='across'||k==='haltLine')return crossingPicture(k)
if(k==='lowGear')return mechArt(106)
if(String(k).startsWith('motion'))return lessonScene(+k.slice(6)).svg
if(k==='gearP')return extraArt(105)
if(k==='passLeft'||k==='passRight')return lessonScene(k==='passLeft'?54:58).svg
if(k==='parkWait'||k==='parkDrop')return parkingPicture(k)
if(String(k).startsWith('pic-'))return termArt(k.slice(4))
if(k==='uturn')return '<svg viewBox="0 0 190 118"><rect x="16" width="158" height="118" fill="#4b5660" rx="7"/><path stroke="white" stroke-width="2" d="M26 0V118M164 0V118"/><path stroke="white" stroke-width="3" stroke-dasharray="10 7" d="M95 0V118"/><path fill="none" stroke="#ffd259" stroke-width="9" d="M130 107V55a35 35 0 1 0-70 0V84"/><path fill="#ffd259" d="M42 78H78L60 104Z"/></svg>'
if(k=='triangle')return '<svg viewBox="0 0 160 115"><path d="M15 106H145" stroke="#163b35" stroke-width="7"/><path d="M80 14 26 96H134Z" stroke="#df342b" stroke-width="12" stroke-linejoin="round" fill="none"/></svg>'
if(+k)return img(+k)
if(k=='car')return landscape
if(k in icons||['ABS','ESP'].includes(k))return '<svg viewBox="0 0 300 138"><rect x="51" y="7" width="198" height="124" rx="30" fill="#183639"/><g transform="translate(100 19)" fill="none" stroke="'+(['oil','battery','heat','belt'].includes(k)?'#ff7057':'#ffc84f')+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'+(icons[k]?'<path d="'+icons[k]+'"/>':'<circle cx="50" cy="50" r="44"/><text x="50" y="60" text-anchor="middle" fill="#ffca58" font-weight="700" font-size="30" stroke="none">'+k+'</text>')+'</g></svg>'
return scene(k)}
function bend(a,b){
let x=a?190:240,y=b?144:94
return '<svg viewBox="0 0 360 218" style="width:100%"><rect width="360" height="218" fill="#dfedda" rx="13"/><path fill="#42585f" d="M164 0h104v218H164ZM0 68H360V172H0Z"/><path d="M216 0V68M216 172V218M0 120H164M268 120H360" stroke="white" stroke-width="2" stroke-dasharray="7 5"/>'+vehicle(x,194,0,green)+vehicle(35,y,-90,green)+'<path stroke="#67f9b9" stroke-width="4" fill="none" d="M'+x+' 169Q'+x+' '+y+' 146 '+y+'H65l11-9m-11 9 11 9"/><path d="M'+(a?'240 210v-32l-7 8m7-8 7 8':'190 178v32l-7-8m7 8 7-8')+' M'+(b?'122 94H86l8-8m-8 8 8 8':'86 144h36l-8-8m8 8-8 8')+'" fill="none" stroke="#fff" stroke-width="3"/></svg>'}
const turnCases=[[0,0,'من اتجاهين إلى اتجاهين','ابدأ قرب خطّ الوسط من جهتك. ادخل يمين الشارع الجديد.'],[0,1,'من اتجاهين إلى اتجاه واحد','ابدأ قرب خطّ الوسط من جهتك. ادخل أقصى يسار الشارع الجديد.'],[1,0,'من اتجاه واحد إلى اتجاهين','ابدأ من أقصى اليسار. ادخل يمين الشارع الجديد.'],[1,1,'من اتجاه واحد إلى اتجاه واحد','ابدأ من أقصى اليسار. ادخل أقصى يسار الشارع الجديد.']]
function bends(){return '<p>ابدأ من أسفل الرسم وتتبّع المركبة وهي بتلفّ يسار. السهم الأبيض ببيّن اتجاه السير بالمسلك الثاني. بكل شارع مسلكين، وما في أسهم خاصة بتحدّد مسار الاستدارة.</p><div class="grid">'+map(turnCases,([a,b,h,t])=>'<div class="card"><b>'+h+'</b>'+bend(a,b)+'<div>'+t+'</div></div>')+'</div><div class="note">إذا في أسهم بتحدّد مسار الاستدارة، اتّبعها. إذا في أكثر من مسلك باتجاهك، ابدأ من أقصى اليسار ضمن مسالكك. وإذا الشارع الجديد فيه أكثر من مسلك باتجاهك، ادخل المسلك الأيسر من مسالكك.</div>'}
function turns(){visit('turns','الاستدارة');show(1,'<h2>الاستدارة لليسار بأربع رسومات</h2>'+bends()+btn('جرّب درس الاستدارة','lesson(13,0)','primary wide'))}
function numbers(){return '<div class="grid">'+map([['50 — 80 — 110 كم/س','حدود الخصوصي بالترتيب، طريق بلدية عادية، خارج المدن بطريق عادية، طريق سريعة. التزم بالتحديد الخاص وخفّف حسب الظروف.'],['25 كم/س','السرعة القصوى بشارع مختلط.'],['12 متر','لا تصفّ ضمن 12 متر قبل مفترق أو ممرّ مشاة أو خط توقّف بالحالة العادية.'],['20 متر','منع الوقوف قبل ملتقى السكّة وبعده. عند محطّة حافلات بلا تخطيط، نفس المسافة قبل الشاخصة وبعدها. مقابل المحطّة، نفس المنع إذا عرض الطريق أقلّ من 12 م.'],['4 أمتار','إذا لزم تتوقّف عند السكّة وما في خطّ توقّف ولا حاجز، اترك 4 م على الأقل قبل أقرب قضيب.'],['40 سم','أقصى بُعد للعجلات القريبة عن حافة الرصيف بالوقوف الموازي.'],['100 متر','مسافة الرؤية لمثلث التحذير. وهو كمان أقل مسافة خلف مركبة أمن بمهمّة لسائق عادي غير مرتبط فيها.'],['ثانيتان على الأقل','تقدير عملي للفاصل بطريق جافّة وظروف جيّدة. زيد الفاصل بالمطر والضباب.'],['24 ساعة','أقصى مهلة لإبلاغ أقرب مركز شرطة عند إلحاق الضرر بمركبة وصاحبها غائب. اترك إشعاراً خطياً بالبيانات وبلّغ فوراً.'],['ردّ الفعل + الفرملة','مسافة الوقوف من ملاحظة الخطر للتوقّف التام. مثال، 10 أمتار قبل الضغط و15 بعده، المجموع 25 متراً.']],([s,t])=>'<div class="card"><h3>'+s+'</h3>'+t+'</div>')+'</div>'}
function digits(){visit('numbers','الأرقام');show(1,'<h2>أرقام بدها تركيز</h2>'+numbers()+btn('راجع درس السرعة','lesson(15,0)','primary wide'))}
const words=['الطريق','الشارع','المسلك'],colors=['#733f9c','#0b628e','#006447']
function sketch(n){
let y=[3,40,89][n],h=[168,98,49][n]
return `<svg viewBox="0 0 400 174" style="display:block;width:100%;max-width:510px;margin:auto"><rect x="4" y="3" width="392" height="168" rx="9" fill="#e8e9dc"/><rect x="4" y="40" width="392" height="98" fill="#455760"/><rect x="5" y="${y}" width="390" height="${h}" rx="7" fill="${colors[n]}" fill-opacity=".24" stroke="${colors[n]}" stroke-width="7"/><rect x="10" y="${y+5}" width="380" height="${h-10}" rx="4" fill="none" stroke="white" stroke-width="2"/><path d="M8 89H392" stroke="white" stroke-dasharray="14 8" stroke-width="2"/>${vehicle(77,64,-90,blue)}${vehicle(313,113,90,yellow)}<g text-anchor="middle" font-size="16" font-weight="bold"><text x="200" y="29">رصيف للمشاة</text><g fill="white"><text x="212" y="71">مسلك</text><text x="190" y="119">مسلك بالاتجاه المعاكس</text></g><text x="200" y="160">رصيف للمشاة</text></g></svg>`}
const differences=['كل المساحة المفتوحة للمرور. بالرسم، الطريق بتشمل الشارع والرصيفين.','الجزء المخصّص لسير المركبات. بالرسم، الشارع فيه مسلكين وما بشمل الرصيف.','جزء من الشارع بكفّي لصفّ واحد من المركبات، وحدة ورا الثانية.']
function guide(){
 const areas=['الشارع والرصيفين مع بعض','المسلكين من دون الرصيفين','مسلك واحد عند السيارة الصفراء']
 return `<div class="roadGuide"><p>نفس المشهد 3 مرّات. لاحظ كيف الإطار الملوّن بصغر بكل رسمة.</p>${map(words,(word,i)=>`
  <figure style="--ink:${colors[i]}">
   <figcaption><strong>${word}</strong>${differences[i]}</figcaption>
   <div role="img" aria-label="الإطار حول ${areas[i]}">${sketch(i)}</div>
  </figure>`)}</div>`
}
function roadPrint(){return '<div class="triptych">'+map(words,(w,i)=>'<div>'+sketch(i)+'<b class="emph" style="color:'+colors[i]+'">'+w+'</b><br>'+differences[i]+'</div>')+'</div>'}
const bonus=[
['شاخصة «قف» على اليسار فقط','إذا شاخصة «قف» على اليمين، لازم تتوقّف مهما كان اتجاهك. إذا كانت على اليسار فقط، بتلزمك تتوقّف لما تستدير يسار أو تعمل استدارة حذوة حصان لليسار، يعني تلفّ وترجع بالاتجاه المعاكس.','منهاج الشاخصات ص 20'],
['الاستدارة بشكل حذوة حصان','لا تستدير بعكس الاتجاه عند منعطف أو قرب قمّة منحدر أو إذا الرؤية محجوبة أو الشاخصة تمنعها.','منهاج الخصوصي ص 21'],
['الإنارة ليلاً بجو صافٍ','وقت الإنارة ممكن يبدأ وإنت لسه بالنهار، مثلًا إذا الضباب حجب الرؤية. بالليل داخل المدن، ممنوع تستعمل نور الطريق العالي إذا إنارة الشارع كافية.','ص 31'],
['دوريّات الوقاية وعمّال الطريق','التزم بشاخصة «قف» لدورية المدرسة، وبشاخصات «قف» و«سر باتجاه السهم» لعمّال الأشغال المخوّلين.','ص 36–37'],
['لوحتا تمييز المركبة','حافظ على اللوحتين نظيفتين ومكشوفتين. تُضاء الخلفية بالأبيض لتُقرأ من 20 متراً على الأقل وقت الإنارة في جوّ صافٍ.','ص 37–38'],
['عطل بسيط يمنع السير','إذا لزم إصلاحه بالمكان، تجنّب إزعاج الآخرين واستعمل الوقت اللازم فقط وبحد أقصى 24 ساعة. احمِ نفسك من حركة السير.','ص 42–43'],
['حزام المروحة','إذا اجتمع ارتفاع الحرارة وانقطاع الشحن، ممكن يكون السبب انقطاع الحزام المشترك بالمركبات المجهّزة فيه. توقّف بأمان ولا تفتح غطاء المبرّد الساخن.','ص 45'],
['تغيير العجلة','بعد تثبيت المركبة بمكان آمن وإنزال الركاب، رخِّ البراغي قليلاً قبل الرفع. بعد تركيب العجلة شدّ مبدئياً، نزّل المركبة ثم أكمل الشدّ حسب تعليمات المصنّع.','ص 49'],
['الخطوط الفاصلة','الخطّ الأبيض المتقطّع فيه فراغات. بتقدر تعبره للتجاوز إذا كان مسموح وآمن، أو لتنفيذ أمر قانوني. الخطّ الفاصل المتواصل ما فيه فراغات، وممنوع تقطعه. إذا شفت خطّين متواصلين جنب بعض، هاد خطّ فاصل متواصل مزدوج. خليك عَ يمينه وما تعبره.','منهاج الشاخصات، ص 34، رقم 801 و803']]
function bonusView(rows=bonus){return '<div class="grid">'+map(rows,([h,t,r])=>'<div class="card"><h3>'+h+'</h3>'+highlight(t)+'<br><small>'+r+'</small></div>')+'</div>'}
function detailsPage(){visit('extra','مراجعة إضافية');show(1,'<h2>مراجعة إضافية من المنهاج</h2>'+bonusView()+btn('ارجع للدروس','home()','primary wide'))}

const groups=[
['الطريق والشارع والمسلك',[['الطريق','كل المساحة، بما فيها الرصيف.'],['الشارع','الجزء المخصّص لسير المركبات.'],['المسلك','جزء من الشارع بعرض صفّ واحد من المركبات.']],'الرصيف المخصّص للمشاة جزء من شو؟',0,'الرصيف جزء من الطريق ومخصّص للمشاة. الشارع للمركبات، وفيه هون مسلكان.'],
['الوقوف والتوقّف',[['الوقوف','بتصفّ أو بتنتظر، حتى لو ضلّيت جوّا السيارة.'],['التوقّف','مثلًا، بتنزّل راكب أو بتطلّعه فورًا وبتكمّل بدون انتظار.']],'وقفت تستنّى صاحبك يطلع من البيت. أيّ مصطلح بنطبق؟',0,'المفتاح كلمة «تستنّى». انتظار الراكب وقوف، حتى لو المحرّك شغّال. عند الضوء الأحمر لازم تتوقّف امتثالًا للإشارة.'],
['ثلاث مسافات مختلفة',[['مسافة ردّ الفعل','المسافة من لحظة ما تشوف الخطر لحدّ ما تضغط على الفرامل.'],['مسافة الفرملة','المسافة من أوّل ضغطة على الفرامل لحدّ ما تتوقّف المركبة تمامًا.'],['مسافة الوقوف','من رؤية الخطر للتوقّف التام، يعني مجموع المسافتين.']],'أيّ مسافة بتبدأ مع الضغط على الفرامل؟',1,'ركّز على كلمة «الضغط». هون انتهى ردّ الفعل وبدأت الفرملة.'],
['قِف وأعطِ حق الأولوية',[['قف','وقفة كاملة أولاً، بعدها أعطِ حق الأولوية.'],['أعطِ حق الأولوية','خفّف، وتوقّف إذا لزم حتى تسمح لغيرك يمرّ.']],'الطريق فاضية. أي شاخصة بتلزمك بوقفة كاملة؟',0,'الكفّ الأبيض مع ثمانية أضلاع بلزمك توقف، حتى لو الطريق فاضية.'],
['المنع والإلزام والمعلومة',[['الإطار الأحمر على دائرة','غالبًا منع أو تقييد، مثل منع الاستدارة أو تحديد السرعة.'],['الدائرة الزرقاء بسهم','إلزام باتجاه السهم.'],['المربّع الأزرق بسهم أبيض واحد','بيدلّ على طريق باتجاه واحد.']],'أي شكل بعطيك معلومة إن الطريق باتجاه واحد؟',2,'السهم نفسه ممكن تشوفه داخل دائرة أو مربّع. انتبه للشكل حواليه.'],
['السرعة القصوى والسرعة المعقولة',[['السرعة القصوى','أعلى سرعة مسموحة.'],['السرعة المعقولة','سرعة بتناسب الرؤية وحالة الطريق، وممكن تكون أقلّ من الحدّ.']],'الحدّ 50 كم/س. خفّفت لأن الشارع زَلِق. شو بنسمّي السرعة المناسبة لهالظروف؟',1,'مش لازم توصل للسرعة القصوى. خفّف حسب الرؤية وحالة الطريق.'],
['التحذير ومكان العبور',[['مثلّث فيه مشاة','بتقترب من ممرّ مشاة.'],['مربّع أزرق فيه مشاة','مكان الممرّ نفسه، أعطِ المشاة حق الأولوية.']],'أي شاخصة بتحذّرك قبل ما توصل للممرّ؟',0,'الرسمة متشابهة، لكن المثلّث تحذير مسبق.'],
['المنعطف والاستدارة',[['منعطف','الطريق نفسها بتغيّر اتجاهها.'],['استدارة','إنت بتغيّر وجهة السير، مثلاً بتدخل شارع جانبي.']],'الطريق انحنت يمين وبقيت ماشي بنفس الشارع. شو اسم هالمكان؟',0,'المنعطف جزء من الطريق نفسها.'],
['نور الطريق ونور الالتقاء',[['نور الطريق','العالي، بنوّر لمسافة أبعد.'],['نور الالتقاء','الواطئ، حتى ما تبهر السائق المقابل.']],'وقت تقترب من مركبة مقابلة بالليل أي نور بتختار؟',1,'الواطئ هو نور الالتقاء.'],
['الفرامل والثبات',[['ABS','بيساعد يمنع انغلاق العجلات، يعني توقّف دورانها أثناء الفرملة والمركبة لسه بتتحرّك.'],['ESP','بيساعد السائق يحافظ على مسار المركبة إذا بلّشت تنزلق.']],'أيّ نظام بيساعد يمنع انغلاق العجلات عند الفرملة؟',0,'انغلاق العجلات مرتبط بنظام ABS. المحافظة على المسار عند الانزلاق من وظائف ESP.']]
// Group id -> cards that teach each idea. IDs stay stable for saved progress.
// For example, the parking comparison needs the unsigned bus stop as well
// as the crossing, junction and railway. Never insert it on the first mention.
const comparisonNeeds={
 0:[48],1:[13,14],2:[66,67,68],3:[4,5],4:[1,2,17],5:[60,61,62,63,64],
 6:[9],7:[1,7],8:[92],9:[120,122],11:[72,73,74,77],12:[85],
 13:[30,36,37],14:[80,81],15:[5,38],16:[20],17:[47,75],18:[66,71],
 19:[31,55],21:[108,109],22:[25,26,27],26:[94],28:[115],31:[54,58]
}
const hints=Object.fromEntries(Object.entries(comparisonNeeds).map(([group,ids])=>[Math.max(...ids),+group]))
// Further material is taught separately in final review, after the 23 lessons.
const supplementalGroups={speeds:[20],lights:[23],terms:[10,24,25,27,29],driver:[30]}
const finalComparisons=Object.values(supplementalGroups).flat()
function difference(n,full=false,standalone=false){if(n===undefined)return ''
let [title,parts,q,correct,why]=groups[n]
let examples={3:[64,63],4:[37,69,94],6:[27,96]}[n]
let list=examples?'<div class="visualCompare">'+map(parts,([t,d],i)=>`<div>${img(examples[i])}<strong style="color:${colors[i]}">${studyTerms(t)}</strong><span>${studyTerms(d)}</span></div>`)+'</div>':map(parts,([t,d],i)=>`<div><strong class="emph" style="color:${colors[i]}">${studyTerms(t)}</strong> — ${studyTerms(d)}</div>`)
if(n===31||n===1){
 const pics=n===31?['passLeft','passRight']:['parkWait','parkDrop']
 list='<div class="roadPairs">'+map(parts,([t,d],i)=>`<div>${art(pics[i])}<b>${studyTerms(t)}</b> — ${d}</div>`)+'</div>'
}
const heading=standalone?`<h3><span>${pairOrder.indexOf(n)+1}</span>${studyTerms(title)}</h3>`:`<b>انتبه للفرق — ${studyTerms(title)}</b>`
if(standalone&&n===0)list=guide()
return `<div class="difference">${heading}${standalone?contrastNote(n):''}${list}${full?'':`<div class="compareTry tryPanel">${tryHeading('سؤال سريع')}${n==0&&!standalone?sketch(2):''}<b>${q}</b><div class="tabs">${map(parts,(p,j)=>btn(p[0],'checkDiff(this,'+n+','+j+')'))}</div><div aria-live="polite" class="feedback"></div></div>`}</div>`}
function checkDiff(el,n,j){
 let [,parts,,correct,why]=groups[n],ok=j===correct
 let panel=el.closest('.difference'),feedback=panel.querySelector('.feedback')
 panel.querySelectorAll('.tabs button').forEach((button,i)=>{
  button.classList.toggle('answerRight',i===correct)
  button.classList.toggle('answerWrong',!ok&&i===j)
  button.setAttribute('aria-pressed',String(i===j))
 })
 feedback.innerHTML=`${ok?'':'<b class="missed">إجابتك غير صحيحة</b>'}
 <b class="solution">${ok?'صح!':'الجواب الصحيح'} «${parts[correct][0]}»</b>
 <div>${ruleWords(why)}</div>`
 feedback.scrollIntoView({block:'nearest'})
}
function unpack(k){
let i=all.slice(0,30).findIndex(x=>+x.q[0]==k),x=signs[k-1]
if(i>=0)return explain(cues[i],ruleWords)
let a=k<=34?'نوع الشاخصة=تحذير':k<=54?'المجموعة=منع أو تحديد أو نهاية قيد':k<=90?'المجموعة=إرشاد':k<=104?'المجموعة=استعلامات':k<=123?'مكان العلامة=على سطح الطريق أو حافّتها':k<=133?'نوع الإشارة=ضوئية':k<=140?'نوع الشاخصة=مساعدة':k<=142?'الشكل=مُعيّن أصفر':'الشكل=لوحة مسافة إضافية'
if(k==129)a+='|الأصفر الثابت=قف، رح يظهر الأحمر|الأصفر المتقطّع=تقدّم بانتباه وأعطِ المشاة الأولوية'
if(k==102)a+='|2200 كغم=الوزن الإجمالي المسموح به للمركبة، وممنوع تعيق المشاة'
if(k==141||k==142)a+='|'+(k==141?'بدون خط مائل=الأولوية إلك حتى نهايتها أو المفترق القريب':'خط أسود مائل=انتهاء الأولوية')
if(k==143||k==144)a+='|'+(k==143?'بدون أسهم=كم باقي للمكان':'سهمين للأعلى=قدّيش طول المقطع')
return explain(a+'|المعنى='+x.name,ruleWords)}


const mov={
right:['BG','الزرقاء من يمين الخضراء، فبتمرّ أولاً.','بعد خلوّ المفترق، بتمرّ الخضراء.'],
rotate:['YB','من مقعد سائق الزرقاء، الصفراء عاليمين.','هسّا الطريق فاضية للزرقاء.'],
stop:['GB','الزرقاء عندها «قف». الخضراء بتمرّ أولاً.','بعد الوقفة الكاملة والتأكد، بتتحرّك الزرقاء.'],
three:['YBG','الخضراء عندها «أعطِ حق الأولوية». الصفراء على يمين الزرقاء فبتمرّ أولاً.','هسّا الزرقاء بتقطع المفترق.','بعد ما فضي المفترق بتتحرّك الخضراء.'],
dirt:['GB','الزرقاء طالعة من طريق ترابية. الخضراء على الطريق المعبّدة بتمرّ أولاً.','الزرقاء بتتأكّد إن الطريق خالية وبتدخل.'],
left:['BG','الزرقاء المقابلة مكمّلة لقدّام. الخضراء بتستنى.','الطريق خالية. الخضراء بتستدير يسار.'],
turn:['G','من أقصى اليمين لأقصى اليمين بعد التأكّد من خلوّ المسار.'],
brake:['RF','شفت الخطر. قبل الضغط على الفرامل المركبة بتقطع مسافة ردّ الفعل.','ضغطت الفرامل. السرعة بتقلّ تدريجياً حتى الوقوف. الجزأين مع بعض مسافة الوقوف.']}
function extraArt(id){
const svg=b=>'<svg class="scene" viewBox="0 0 420 210">'+b+'</svg>'
if([79,80,81,75].includes(id)){
let curb=id!=81,angle=id==80?-32:id==75?0:32
return svg(`<rect x="0" width="310" height="210" fill="#4a5e63"/><path stroke="#fff" stroke-width="3" stroke-dasharray="14 10" d="M103 0V210"/>${curb?'<rect x="310" width="110" height="210" fill="#eed7a8"/><path stroke="#fff" stroke-width="8" d="M314 0V210"/>':''}<g transform="translate(244 105) scale(3)">${vehicle(0,0,0,green)}${[-13,13].map(x=>`<rect x="${x-2.8}" y="-16" width="5.6" height="12" rx="2" fill="#15272f" stroke="#fff" stroke-width=".7" transform="rotate(${angle} ${x} -10)"/>`).join('')}</g><text x="365" y="112" text-anchor="middle">${curb?'رصيف':'بلا رصيف'}</text><text x="55" y="113" fill="white" text-anchor="middle">${id==79?'نزول':id==75?'موازٍ':'صعود'}</text>${id==75?'<path stroke="#ffcf4c" stroke-width="4" d="M285 100h23m-23-7v14m23-14v14"/><text x="363" y="156" font-size="16" text-anchor="middle">حتى 40 سم</text>':''}`)
}
if([99,55,83].includes(id))return svg(`<rect width="420" height="210" fill="#485965"/><path stroke="#fff" stroke-dasharray="13 9" stroke-width="3" d="M140 0v210M280 0v210"/><path fill="#fbab57" opacity=".6" d="M193 75 0 110V198ZM227 75 420 110V198Z"/><g transform="translate(210 80) scale(1.9)">${vehicle(0,0,0,green)}</g>${vehicle(84,140,0,blue)}<text x="211" y="192" fill="white" text-anchor="middle">بالبرتقالي مناطق ممكن ما تبين بالمرايا</text>`)
if([102,103].includes(id))return svg('<rect x="20" y="10" width="380" height="190" rx="24" fill="#284546"/>'+map(['القابض','الفرامل','الوقود'],(t,i)=>`<g transform="translate(${92+i*118} 0)"><path stroke="#94aaa1" stroke-width="10" d="M0 10V87"/><rect x="-29" y="58" width="58" height="75" rx="9" fill="${['#9ad2c3','#fec35a','#91cbe8'][i]}"/><path stroke="#304c47" stroke-width="4" d="M-18 76H18M-18 94H18M-18 112H18"/><text y="170" fill="white" text-anchor="middle">${t}</text></g>`))
if([78,104,105].includes(id))return svg('<rect x="20" y="22" width="380" height="166" rx="25" fill="#1a363b"/>'+map(['P','R','N','D'],(t,i)=>`<text x="${72+91*i}" y="105" font-size="52" font-weight="bold" text-anchor="middle" fill="${i==0?'#ffcf52':'white'}">${t}</text><text x="${72+91*i}" y="145" fill="#d3ebda" text-anchor="middle">${['وقوف','رجوع','محايد','سير'][i]}</text>`))
if([92,93].includes(id))return svg(`<rect width="420" height="210" fill="#203848"/>${[0,1].map(i=>`<path d="M335 ${52+100*i}l${i?-138:-297} -42v84Z" fill="#fce99a" opacity=".8"/>${vehicle(362,52+i*100,-90,green)}<text x="127" y="${61+100*i}" text-anchor="middle" fill="${i?'#fff':'#193332'}">${i?'نور الالتقاء':'نور الطريق'}</text>`).join('')}`)
if([107,124,125].includes(id))return svg('<rect x="90" width="240" height="210" rx="35" fill="#213639"/><g stroke="#ff6057" stroke-width="9" fill="none" stroke-linecap="round"><circle cx="210" cy="105" r="59"/><path d="M210 76v32m0 22v2M152 47Q107 105 152 163M268 47Q313 105 268 163"/></g>')
return ''}

groups.push(
['الطريق والسبيل',[['الطريق','مفتوحة للمرور العام.'],['السبيل','جزء مخصّص لفئة، زي الدراجات أو المشاة.']],'أي كلمة بتدلّ على مكان مخصّص لفئة معيّنة؟',1,'السبيل مخصّص لفئة. الرمز بحدّد مين بستخدمه.'],
['قبل أو بعد؟',[['12 متراً قبل','المفترق وممرّ المشاة وخط التوقّف.'],['20 متراً قبل وبعد','ملتقى السكّة، وشاخصة محطّة الحافلات إذا ما في تخطيط. مقابل المحطّة، نفس المنع إذا عرض الطريق أقلّ من 12 م. إذا العرض 12 م أو أكثر، بتقدر تصفّ بالجهة المقابلة إذا ما في مانع ثاني.']],'بدي أصفّ 15 متر بعد ملتقى سكّة. أي قاعدة بتشملني؟',1,'15 م أقلّ من 20 م. المنع بشمل المسافة بعد الملتقى كمان.'],
['مسافة الرؤية ومكان وضع المثلث',[['رؤية المثلث','القادم يشوفه من 100 متر على الأقل.'],['وضع المثلث','خلف المركبة بمكان آمن يحقّق الرؤية المطلوبة.']],'أي مسافة مرتبطة برقم 100 متر؟',0,'المطلوب رؤية المثلث. ما في شرط هون تحطّه على بُعد 100 متر بالضبط عن مركبتك.'],
['يمين مين؟',[['يمين السائق','تخيّل إنك قاعد مكانه ووجهك باتجاه سهمه.'],['يمين الورقة','بكون يمين السائق إذا كان متّجه لفوق الرسم.']],'المركبة متّجهة لليسار. على شو بتعتمد لتعرف مين عيمينها؟',0,'يمين السائق بهالحالة هو أعلى الورقة.'],
['الوقوف على اليمين بطلعة، مع رصيف أو بدونه',[['مع رصيف','وجّه العجلات الأمامية نحو وسط الطريق.'],['بدون رصيف','وجّهها نحو حافّة الطريق.']],'صفّيت عاليمين بطريق صاعدة ووجّهت العجلات نحو الوسط. بأي حالة؟',0,'وجود الرصيف هو اللي غيّر اتجاه العجلات بالصعود.'],
['وين موجودة شاخصة «قف»؟',[['شاخصة «قف» على اليمين','لازم تتوقّف، سواء بدك تكمّل للأمام أو تستدير.'],['شاخصة «قف» على اليسار فقط','بتلزم اللي بستدير يسار، بما فيه حذوة الحصان لليسار.']],'بدك تكمّل للأمام. بأيّ حالة بتلزمك الشاخصة تتوقّف؟',0,'انتبه لكلمة «فقط». إذا كانت الشاخصة على اليسار فقط، فهي خاصّة باللي بدّه يستدير يسار.'],
['خطّ متواصل جنب خطّ متقطّع',[['المتواصل من جهتك','لا تعبره.'],['المتقطّع من جهتك','ممكن تعبره عند الحاجة إذا الطريق آمنة والعبور مسموح.']],'الخطّ القريب متواصل والبعيد متقطّع. أيّ حالة بتطبّق؟',0,'شوف الخط اللي بتوصله عجلاتك أولاً.'],
['على الأقل أو على الأكثر',[['على الأقل','حدّ أدنى، مثل 4 أمتار قبل أقرب قضيب إذا لزم التوقّف وما في خطّ توقّف ولا حاجز.'],['على الأكثر','حدّ أعلى، مثل 40 سم عن الرصيف.']],'عجلات المركبة تبعد 30 سم عن الرصيف. أي تعبير يخصّ حدّ الـ40 سم؟',1,'30 سم ضمن الحدّ الأعلى المسموح.'],
['زمن ومسافة',[['زمن ردّ الفعل','مدة الاستجابة بالثواني.'],['مسافة ردّ الفعل','الأمتار اللي قطعتها المركبة خلال هالمدة.']],'بنفس زمن الاستجابة، شو بزيد لما تزيد السرعة؟',1,'المركبة الأسرع بتقطع مسافة أكبر بنفس الوقت.'],
['أعطيت إشارة أو أخذت الأولوية؟',[['مؤشّر الاتجاه','بخبر غيرك شو ناوي تعمل.'],['حق الأولوية','بتحدّده قواعد السير والشاخصات والإشارات.']],'شو بتستعمل عشان تخبر غيرك إنك بدك تغيّر المسلك؟',0,'الغمّاز ما بمنح حق الأولوية. قبل تغيير المسلك تأكد من خلوّه.'],
['متى ينتهي المفعول؟',[['السرعة الخاصّة','حتى شاخصة الإلغاء أو المفترق القريب وفق المادة 50، واتّبع أي تحديد جديد.'],['الطريق البلدية','حتى شاخصة نهاية الطريق البلدية أو بداية طريق سريعة.']],'مرقت بمفترق عادي داخل البلدة. أي وصف بضلّ قائم إذا ما شفت شاخصة النهاية؟',1,'لا تطبّق قاعدة المفترق على كلّ الشاخصات.'],
['ضغط الإطار والاهتراء',[['ضغط زائد','قد يتآكل الوسط أكثر.'],['ضغط ناقص','قد يتآكل الطرفان أكثر.']],'نقشة الإطار متآكلة بالوسط أكثر من الطرفين. شو السبب المحتمل؟',0,'افحص الضغط والإطار واتّبع قيمة الشركة المصنّعة.'])
const clusters=[
['السرعة القصوى للخصوصي','كم/ساعة','إذا ما في شاخصة أو قيد خاص. خفّف حسب الرؤية وحالة الطريق.',['شارع مختلط','25'],['طريق بلدية عادية','50'],['خارج المدن، طريق عادية','80'],['طريق سريعة','110']],
['منع الوقوف','المسافة','انتبه للجهة. الجدول للحالة العادية دون إذن خاص. ممنوع كمان داخل المفترق وعلى ممرّ المشاة.',['قبل المفترق أو الممرّ أو خط التوقّف','12 م قبله'],['ملتقى سكّة الحديد','20 م قبله وبعده'],['محطّة حافلات بلا تخطيط، على جهتها','20 م قبل الشاخصة و20 م بعدها'],['مقابل المحطّة بلا تخطيط','نفس المنع إذا عرض الطريق أقلّ من 12 م. عند 12 م أو أكثر يجوز الوقوف مقابلها إذا ما في منع آخر.'],['العجلات القريبة عند الوقوف الموازي','40 سم كحدّ أقصى عن الرصيف']],
['عند السكّة','المسافة','ميّز بين التحذير، ومنع صفّ السيارة، والتوقّف الإجباري.',['3 خطوط حمراء','300 م'],['خطّان','200 م'],['خط واحد','100 م'],['منع الوقوف','20 م قبل الملتقى و20 م بعده'],['وقفة واجبة بلا خطّ ولا حاجز','4 م على الأقل قبل أقرب قضيب']],
['الإنارة والرؤية','الحدّ الأدنى','الأرقام لجوّ صافٍ. فرّق بين قديش النور بضيء قدّامك، ومن أيّ مسافة غيرك بشوفه.',['نور الطريق العالي ليلاً','100 م'],['نور الالتقاء الواطئ ليلاً','30 م'],['رؤية مؤشّر الاتجاه (الغمّاز)','نهارًا 30 م<br>وقت الإنارة 150 م'],['رؤية نور الفرملة','نهارًا 30 م<br>وقت الإنارة 100 م'],['قراءة اللوحة الخلفية وقت الإنارة','20 م']],
['نفس الرقم بأكثر من سؤال','المعنى','دور على الاسم اللي جاي مع الرقم.',['100 م — مثلث التحذير','أقل مسافة ينشاف منها'],['100 م — خلف مركبة أمن بمهمّة','أقل فاصل لسائق عادي غير مرتبط بالمهمّة'],['100 م — نور الطريق','أقل مدى بالليل بجوّ صافٍ'],['100 م — خط أحمر واحد','المسافة المتبقية للسكّة'],['24 ساعة — تضرّرت مركبة وصاحبها غائب','اترك بياناتك خطّيًا وبلّغ أقرب مركز شرطة فورًا. 24 ساعة هي آخر مهلة.'],['24 ساعة — عطل بسيط يمنع السير','أقصى مدة للإصلاح الضروري بالمكان بلا إزعاج']],
['ثبّت المركبة قبل تركها','الغيار العادي واتجاه العجلات الأمامية','أطفئ المحرّك وثبّت فرامل الوقوف وخذ المفتاح. بالأوتوماتيك ثبّت وضع P أيضاً.',['منحدر نزولاً','غيار خلفي، والعجلات نحو الرصيف أو حافّة الطريق'],['صعود مع رصيف','غيار أوّل، والعجلات نحو وسط الطريق'],['صعود بدون رصيف','غيار أوّل، والعجلات نحو حافّة الطريق']],
['وحدات مختلفة','تذكّر','اقرأ الوحدة. السنتيمتر غير المتر، والزمن غير المسافة.',['عمق أخاديد الإطار حسب المنهاج','2 ملم على الأقل'],['فاصل أمان بطريق جافّة ورؤية جيدة','ثانيتان على الأقل كتقدير عملي. زيد الفاصل بالمطر والضباب.'],['الليل قانونًا','من ربع ساعة بعد غروب الشمس لحدّ ربع ساعة قبل شروقها'],['وقت الإنارة','الليل وأيّ وقت الرؤية فيه ضعيفة، حتى بالنهار']]]
// Split the mixed reference table by topic in the lessons and the printed course.
function lessonNumbers(id,withArt=true){
 const [,,,,gap,night,lighting]=clusters[6]
 if(id==='gap')return compactTable(['فاصل الأمان','الوقت','المهم تقدر تتوقّف بأمان حسب سرعة المركبتين وحالة الطريق. منهاج الخصوصي، ص 22.',gap],withArt?numberArt(6):'')
 if(id==='night')return compactTable(['الليل ووقت الإنارة','متى؟','وقت الإنارة بشمل الليل، وممكن يشمل جزء من النهار.',night,lighting])
 return illustratedTables(id,id+1)
}
function compactTable([h,c,tip,...rows],visual=''){return `<div class="card compare"><h3>${h}</h3><table><thead><tr><th>الحالة</th><th>${c}</th></tr></thead><tbody>${map(rows,([a,b])=>`<tr><td>${highlight(a)}</td><td>${highlight(b)}</td></tr>`)}</tbody></table><small>${ruleWords(tip)}</small>${typeof visual==='string'?visual:''}</div>`}
const compareLabels=['السرعات والأرقام','مصطلحات متشابهة','شاخصات متشابهة','افهم السؤال']
const compareIcons=['M3 18a10 10 0 1 1 18 0H3ZM12 15l5-6M6 13h1M12 8v1','M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-4-2-10 1v14','M12 2 1 21h22ZM12 9v5M12 17v.3','M5 3h14v18H5ZM9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17v.2']
function comparePage(section=0){
visit('compare/'+sections[section],compareLabels[section])
show(1,`<div class="focus"><div class="row"><h2>انتبه للفرق</h2></div>
<div class="choiceGrid">${map(compareLabels,(t,i)=>`<a href="#/compare/${sections[i]}" data-route ${i===section?'aria-current="page"':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${compareIcons[i]}"/></svg><span>${t}</span><b>${i===section?'✓':'←'}</b></a>`)}</div>
<div id="compareContent">${[()=>`<div id="jump0">${illustratedTables()}</div>`,()=>`<div id="wordList"><h2 id="jump1">مصطلحات متشابهة</h2>${wordShortcuts()}${orderedComparisons()}</div>`,()=>`<h2 id="jump2" class="section">شاخصات متشابهة</h2>${pairsView()}`,()=>`<h2 id="jump3">افهم السؤال</h2>${wordingPractice()}<div class="card"><h3>تذكير بطريقة السؤال</h3>${explain('يُمنع=دوّر على الفعل الممنوع، حتى لو باقي الخيارات تصرّفات سليمة.|يجوز=يعني مسموح. انتبه للشروط بالسؤال. «يجب» معناها لازم تعمله.|جميع الإجابات صحيحة=افحص كل خيار لحاله. إذا في خيار واحد غلط، استبعد «جميع الإجابات صحيحة».|قبل أو بعد=ارسم اتجاه السير بإصبعك قبل اختيار المسافة.|يمين أو يسار=تخيّل حالك محلّ السائق ووجهك باتجاه السير، وحدّد يمينك ويسارك.|ما الذي ينهي المفعول؟=دوّر على نهاية الحكم، مش على معنى الشاخصة.')}<details open><summary>من وين جت الأمثلة؟</summary>فحص نصوص الأسئلة والخيارات في الأهلية وركن رام الله. مثال من الركن، سؤال 207 عن الطريق والسبيل، و282 عن منع الوقوف قبل خطّ التوقّف. وفي الأهلية 88 عن رمزي الدرّاجة و106 عن منع دخول كل المركبات أو الآلية فقط. ترتيب الأسئلة ممكن يتغيّر. اعتمدنا الشرح من المنهاج والقانون.</details></div>`][section]()}</div>
<small>راجع منهاج الخصوصي ص 7–9، 15، 19، 23–32، 35، 38، 42–43، 49. ومنهاج الشاخصات ص 10 و20–21 و30، واللائحة 216–218، وجدول السرعات بتعديل 2017.</small>${btn('المراجع','refs()','soft wide')}</div>`)}
function streak(){return readyIds().length}
function readinessLine(){
 return `<p class="readinessLine"><strong>سلسلة الجاهزية — ${streak()} من 5</strong> ${btn('كيف بنحسبها؟','explainReadiness()','textAction')}</p>`
}
function explainReadiness(){
 practice()
 const target=$('readiness')
 target.focus({preventScroll:true})
 target.scrollIntoView({block:'center'})
}
function milestones(){
let n=streak(),ready=n===5
return `<div class="card" id="readiness" tabindex="-1"><div class="row"><h3>${ready?'حقّقت هدف الجاهزية!':'كيف بنحسب الجاهزية؟'}</h3><b>${num(n)} من 5</b></div>
<div class="route">${map([1,2,3,4,5],v=>`<span class="${v<=n?'hit':''}">${v<=n?'✓':num(v)}</span>`)}</div>
${ready?'<p>حقّقت 28 من 30 أو أكثر في 5 امتحانات ورا بعض بدون تصحيح فوري. حسب أدائك هون، أنت جاهز تجرّب نموذج خارجي جديد بدون مساعدة. إذا حافظت على مستواك، هاي إشارة منيحة للفحص الحقيقي.</p><a href="https://al-shawa.ps/Quiz/PrivateTest" target="_blank" rel="noopener">اختار نموذج جديد من الشوّا ↗</a>':'<p>اختار «محاكاة الامتحان». هدفك تجيب 28 من 30 أو أكثر في 5 امتحانات ورا بعض. إذا جبت أقلّ من 28، بتبدأ العدّ من جديد. تقدّمك بالدروس بضلّ محفوظ.</p>'}
<small>هاد هدف تدريبي. كل امتحان عشوائي بنحسب، والنموذج المرقّم بنحسب مرّة وحدة ضمن نفس السلسلة. أقلّ من 28 بصفّر العدّ حتى لو كرّرت النموذج. الامتحان بنحسب لما تسلّم أو يخلص الوقت. التدريب بالتصحيح الفوري ومراجعة الأخطاء والأسئلة القصيرة ما بغيّروا العدّ. وزّع الامتحانات على أكثر من يوم.</small></div>`}
function fresh(a,n,fn=x=>x.id){let rank=x=>{let i=st.history.findIndex(h=>h.items.some(y=>y.id===fn(x)));return i<0?100:i};return shuffle(a).sort((a,b)=>rank(b)-rank(a)).slice(0,n)}

const sameIdea=[[5,27,38],[1,37+137],[2,69+137],[3,92+137],[4,63+137],[8,70],[9,42],[13,14,23],[15,16],[26,35],[29,47],[30,31,36,37],[32,41],[33,72+137],[34,40],[45,7+137],[50,51,52],[53,100],[54,56],[55,83,99],[60,61,62,63],[65,106],[66,67,68,71],[72,73],[74,77],[78,105],[79,80,81],[88,95],[94,119],[96,97],[108,109],[120,121],[122,123],[129,130]]
function concept(x){
let i=sameIdea.findIndex(g=>g.includes(x.id))
return i<0?'item'+x.id:'rule'+i}
function diverse(pool,n,chosen=[]){
let ids=new Set(chosen.map(concept)),a=[],rank=x=>{let p=st.history.findIndex(h=>h.items.some(y=>y.id===x.id));return p<0?100:p}
for(let x of shuffle(pool).sort((x,y)=>rank(y)-rank(x))){
if(ids.has(concept(x)))continue
ids.add(concept(x));a.push(x)
if(a.length===n)return a}
return a}
function mix(){
let a=[],pick=(test,n)=>{a.push(...diverse(all.filter(x=>test(x.source)),n,a))}
pick(i=>i==6,2);pick(i=>i<5,7);pick(i=>i>=5&&i<=15&&i!=6||i==22,13);pick(i=>i>=16&&i<=21,5)
let exclude=new Set(a.map(x=>+x.q[0]))
for(let set of [[55,56,118],[39,93],[63,64,65],[27,96],[40,41],[35,36],[51,52,76],[69,94],[20,21,22],[53,54],[77,78],[103,104],[84,85],[141,142],[143,144]])if(set.some(k=>exclude.has(k)))set.forEach(k=>exclude.add(k))
for(let c of [[0],[1],[2,3,4,5,6]]){
 let pool=signs.filter(x=>c.includes(x.c)&&!exclude.has(x.k)).map(x=>signItem(x.k))
 a.push(...diverse(pool,1,a))}
return shuffle(a)}
function questionArt(x){
if(x.source===6)return '<div class="stage">'+junction(x.id,roadKit(),false)+'</div>'
if(x.i<0||x.source<5||x.source==6||x.id==137||x.id==135)return '<div class="stage">'+cardArt(x)+'</div>'
return ''}

groups.push(
['الضوء المتقطّع',[['أخضر متقطّع','قرب ينتهي الأخضر، وبعده أصفر ثابت ثمّ أحمر. استعدّ للتوقّف بدون تسارع.'],['أصفر متقطّع','خفّف وتقدّم بحذر حسب قواعد الأولوية والشاخصات.']],'أيّ ضوّ بتبعه إضاءة صفراء ثابتة ثم حمراء؟',0,'الأخضر المتقطّع بنبّهك إنّ الأخضر قرب ينتهي. أمّا الأصفر المتقطّع فمعناه خفّف وتقدّم بحذر. <small>منهاج الشاخصات ص 31 و32.</small>'],
['أيّ سهم؟',[['فوق الإشارة الضوئية','التزم بالاتجاهات المحدّدة. السهم المضيء بالأخضر يسمح باتجاهه فقط.'],['أصفر بلوحة المسالك 606','المسلك مخصّص للمواصلات العامة.']],'وين بكون السهم اللي بخصّص مسلك للمواصلات العامة؟',1,'منهاج الشاخصات ص 27 و31.'],
['الوقوف عاليسار',[['طريق ذات اتجاه واحد','ممكن تصفّ على اليسار مع اتجاه السير إذا ما في منع.'],['طريق مقسومة بجزيرة','الجزيرة وحدها ما بتخلي جهتك طريق ذات اتجاه واحد لأغراض الوقوف.']],'أيّ وصف ممكن يسمح بالوقوف عاليسار بغياب الموانع؟',0,'الخصوصي ص 27. الوقوف عالرصيف بس بمكان مخصّص.'],
['مسافة الإنارة',[['نور الرجوع للخلف','أبيض، بشتغل تلقائياً مع غيار الرجوع وبينوّر 10 أمتار كحد أقصى.'],['نور الالتقاء','30 متر على الأقل بالليل بجوّ صافٍ.']],'أيّ نور إله مسافة قصوى ما بصير يتجاوزها؟',0,'نور الرجوع للخلف حدّه الأقصى 10 م. نور الالتقاء لازم يضيء 30 م على الأقل. منهاج الخصوصي ص 31 و33.'],
['إشارة اليد',[['الغمّاز شغّال','استعمله وممكن تضيف إشارة اليد عند الحاجة.'],['الغمّاز تعطّل','لازم تعطي الإشارة باليد. توقّف بمكان آمن لإصلاح العطل.']],'بأيّ حالة بتلزم إشارة اليد؟',1,'الخصوصي ص 19. الإشارة ما بتعطيك الأولوية.'],
['شو ببيّن كل عدّاد؟',[['مقياس الأمبير','إذا البطارية عم تنشحن أو تفقد شحنتها.'],['السبيدومتر','سرعة المركبة بالكيلومتر بالساعة.'],['ساعة الحرارة','حرارة سائل تبريد المحرّك.']],'أيّ عدّاد ببيّن شحن البطارية أو تفريغها؟',0,'مقياس الأمبير للشحن والتفريغ. مقياس الوقود ببيّن كمية الوقود بالخزّان. منهاج الخصوصي ص 43.'],
['فحص الزيت وتغييره',[['الفحص','أرض مستوية والمحرّك مطفأ، اتّبع تعليمات المصنع.'],['التغيير','التزم بالمسافة أو المدّة اللي بتحدّدها الشركة.']],'بدك تقيس مستوى الزيت والسيارة واقفة على أرض مستوية. شو اسم هالعملية؟',0,'الخصوصي ص 44. الزيت بقلّل الاحتكاك.'],
['علامات بدها فحص',[['تآكل سريع بالإطارات','افحص الضغط وتوازن العجلات بالورشة.'],['مسحوق أبيض على أقطاب البطارية','خلّي فنّي ينظّف الأقطاب بأمان ويتأكّد من التوصيل.']],'أيّ علامة بتخلّيك تفحص توازن العجلات؟',0,'الخصوصي ص 45 و48. ما بنحكم من العلامة وحدها إن القطعة بدها تبديل.'],
['قبل السير وخلاله',[['قبل السير','إذا أول مرّة بتسوق هالمركبة، تعرّف على أجهزتها قبل ما تتحرّك. لا تسوق إذا الدواء بأثّر على سيطرتك.'],['خلال السير','امسك المقود بإيديك الثنتين إلا لضرورة تشغيل المركبة أو تنفيذ قاعدة سير. ممنوع تمسك الهاتف.']],'إمتى لازم تتعرّف على أجهزة سيارة بتسوقها لأوّل مرّة؟',0,'الخصوصي ص 13 و26.'])

groups.push(['التجاوز والعبور عن اليمين',[['التجاوز','الأصل إنك تسبق المركبة من يسارها وترجع لليمين بأمان.'],['العبور عن اليمين','بحالات محدّدة، منها إنها بدها تلفّ يسار وأشارت، والشارع فيه مجال آمن ومسموح من يمينها.']],'الزرقاء أشارت لليسار لتستدير. الخضراء مرّت من يمينها بمسلك خالٍ ومسموح. شو اسم هالحركة بالمنهاج؟',1,'حدّد الجهة بالنسبة للسائق. بطء المركبة وحده ما بسمحلك تمرّ من يمينها. <small>منهاج الخصوصي ص 16 و17.</small>'])
