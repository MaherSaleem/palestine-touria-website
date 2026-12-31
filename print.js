const sheet=(title,body,tag='تؤوريا الخصوصي في فلسطين')=>`<section><div class="row"><small>${tag}</small><b>فلسطين &nbsp; / &nbsp; خصوصي B</b></div><h1>${title}</h1>${body}</section>`
const starts=[]
let book=sheet('مقدّمة — كيف تقرأ رسمة الطريق؟','<h3>شو الفرق بين الطريق والشارع والمسلك؟</h3>'+roadPrint()+'<h3>وصلت لمفترق، مين بمرّ بالأوّل؟</h3><p>إذا عندك شاخصة «أعطِ حق الأولوية» وفي سيارة بتقطع طريقك وإلها الأولوية، خلّيها تمرّ قبلك.</p>'+terms(junctionTerms())+'<div class="note">ابدأ بدرس واحد كل يوم. غطّي الشرح وحاول تتذكّر القاعدة من الرسمة، وبعدين جاوب على السؤال تحت الدرس. إذا في كلمة مش واضحة، ارجع لقسم المصطلحات بعد الدروس.</div>')
// Measure actual Arabic line breaks at the same inner width used by the A4 sheet.
const measureSheet=document.createElement('div')
measureSheet.style.cssText='position:absolute;visibility:hidden;width:182mm;top:0;right:0'
document.body.append(measureSheet)
units.forEach(([name,ideas],i)=>{
 starts.push((book.match(/<section>/g)||[]).length)
 const tag=chapter(i),example=lessonItems[i][0].q
 const blocks=ideas.map(([title,keys],j)=>{
  const samples=keys.filter(k=>/^\d+$/.test(k)&&k!=='105').map(k=>all[+k])
  let pic=samples[0]?cardArt(samples[0]):''
  const text=[]
  for(const key of keys){
   let k=+key.slice(1)
   if(key.startsWith('T')){pic=bend(k>>1,k%2);if(!samples.length)text.push(turnCases[k][3])}
   else if(key.startsWith('C')){
    if(!samples.length)text.push(groups[k][1].map(([label,desc])=>'<strong>'+label+'</strong> — '+desc).join('<br>'))
   }
   else if(key.startsWith('E')||key.startsWith('B')){
    if(!pic)pic=noteScene(key)
    if(key==='E9')continue
    if(key==='B7'){text.push(wheelList(true));continue}
    if(key==='B8')text.push(lineGuide())
    const row=key[0]==='E'?extraRules.flatMap(x=>x[1])[k]:bonus[k]
    text.push(row[1])
    if(key==='E8')text.push('<small>منهاج الخصوصي، ص 27–28، البند 9 ص 28</small>')
    if(key==='B8')text.push('<small>'+row[2]+'</small>')
    if(key==='B2')text.push(lessonNumbers('night',false))
   }else if(key!=='105'&&key!=='113'){
    if(key==='69'){text.push(all[69].q[2]+' <small>مسافة الأمان في منهاج الخصوصي، ص 22</small>');continue}
    text.push((combinedText[key]||all[+key].q[2])+(+key<30?signCitation(all[+key].q[0]):''))
    if(key==='116')text.push(coolantNotice)
    if(key==='72')text.push('حسب المادة 216، المسافة قبل المفترق. ملخّص الأهلية يذكر قبله وبعده. تأكّد من عدم وجود منع آخر.')
   }
  }
  return '<article class="printIdea" '+(pic?'':'style="display:block;min-height:0"')+'>'+(pic?'<div class="stage">'+pic+'</div>':'')+'<div><b>'+(j+1)+' — '+title+'</b><br>'+text.join('<br>')+'</div></article>'
 })
 if(opening[i+1])blocks[0]='<p>'+opening[i+1]+'</p>'+blocks[0]
 const task='<aside><b>سؤال سريع</b> &nbsp; '+example[3]+'<br><small>الجواب — '+example[4]+'</small></aside>'
 const title=(continued)=>num(i+1)+' — '+name+(continued?' (تابع)':'')
 function pages(list,again=false){
  measureSheet.innerHTML=sheet(title(again),list.join('')+task,tag)
  if(measureSheet.offsetHeight<975||list.length<=1){book+=sheet(title(again),list.join('')+task,tag);return}
  let split=Math.ceil(list.length/2)
  book+=sheet(title(again),list.slice(0,split).join(''),tag)
  pages(list.slice(split),true)
 }
 pages(blocks)
})
measureSheet.remove()
const appendix=(book.match(/<section>/g)||[]).length
const roadPics=lessonItems.flat().filter(x=>lessonScene(x.id).extra)
for(let j=0;j<roadPics.length;j+=6)book+=sheet('على الطريق — '+(j/6+1),picturePage(roadPics.slice(j,j+6)))

function picturePage(items){
 return '<div class="paperPics">'+map(items,x=>`<div>${lessonScene(x.id).svg}<b>${x.q[1]}</b><br>${lessonScene(x.id).svg.match(/aria-label="([^"]*)"/)[1]}</div>`)+'</div><small>المسافات للتوضيح فقط. شغّل الحركة على الموقع لمشاهدة ترتيب الخطوات.</small>'
}
book+=sheet('الاستدارة إلى اليسار',bends())
book+=sheet('السرعة والوقوف والسكّة',clusters.slice(0,3).map(compactTable).join(''))
book+=sheet('الإنارة وأرقام بتتكرّر',clusters.slice(3,5).map(compactTable).join(''))
book+=sheet('تثبيت المركبة ووحدات القياس',clusters.slice(5).map(compactTable).join(''))
book+=sheet('كلمات بتتشابه ومعناها مختلف',[0,1,2,3,4].map(n=>difference(n,true)).join(''))
book+=sheet('قارن قبل ما تجاوب',[5,6,7,8,9].map(n=>difference(n,true)).join(''))
book+=sheet('انتبه للكلمة اللي بتغيّر الجواب',[10,11,12,13,14,15].map(n=>difference(n,true)).join(''))
book+=sheet('وين بختلف المعنى؟',[16,17,18,19,20,21].map(n=>difference(n,true)).join(''))
book+=sheet('من أسئلة المدارس — الطريق',[22,23,24,25,26,31].map(n=>difference(n,true)).join(''))
book+=sheet('من أسئلة المدارس — المركبة',[27,28,29,30].map(n=>difference(n,true)).join(''))
book+=sheet('مراجعة إضافية من المنهاج',bonusView(bonus.slice(0,8)))
extraRules.forEach(([title,rows])=>book+=sheet(title,'<small>من نسخة منهاج الخصوصي 2015. تحقّق من دائرة الترخيص من الإجراءات السارية.</small>'+ruleCards(rows)))
book+=sheet('شواخص بتشبه بعض',map([[63,64,'عند «قف» توقّف تماماً حتى لو الطريق فاضية. المثلث المقلوب يلزمك بإعطاء حق الأولوية والتوقّف عند الحاجة.'],[55,56,'خط واحد يمنع الوقوف وخطّين بمنعوا الوقوف والتوقّف.'],[141,142,'المُعيّن الأصفر يمنحك الأولوية حتى شاخصة النهاية أو المفترق القريب. الخط المائل ينهي الأولوية.'],[143,144,'رقم بدون سهمين يعني المسافة حتى المكان. بين سهمين يعني طول المقطع.'],[27,96,'مثلّث قبل الممرّ ومربّع عنده. أعطِ المشاة حق الأولوية.']],([a,b,t])=>'<article style="grid-template-columns:100px 100px 1fr"><div class="stage">'+img(a)+'</div><div class="stage">'+img(b)+'</div>'+ruleWords(t)+'</article>')+'<small>المعيّن ولوحات المسافة من منهاج الشاخصات ص 21 و30.</small>')
let g=gloss.slice(1).flatMap(x=>x[1]);for(let i=0;i<g.length;i+=10)book+=sheet('المصطلحات — '+num(i/10+1),terms(g.slice(i,i+10)))
links.forEach(([n,l],i)=>book+=sheet(n,'<div class="links">'+map(l,([a,h])=>`<a href="${h}">${a}</a>`)+'</div><p>اضغط على اسم المرجع لفتحه بالإنترنت.</p>'+['نماذج المدارس للتدريب. لم نتحقّق من أوراق رسمية لامتحانات سابقة. بالمحاكاة استهدف 28 من 30 أو أكثر خمس مرات متتالية، وراجع كل سؤال أخطأت فيه.','الملخّصات بتساعدك تراجع بسرعة. راجع اللائحة عند اختلاف الأرقام، مثلاً المادّة 216 تمنع الوقوف على ممرّ المشاة وضمن 12 متراً قبله. مرجع الشاخصات الأساسي منهاج شاخصات المرور (ملف 2022)، ومعه أمثلة من المدارس. رسوم الاقتراب من السكّة من ص 10.','الملفّان باسم الوزارة ومستضافان لدى مدارس. التاريخان يخصّان إنشاء الملفّين. لم نتمكّن من التحقق من أحدث طبعة على موقع الوزارة. المادة 143 تنص على 30 سؤالاً على الأقل و25 إجابة صحيحة على الأقل. تأكّد من ترتيبات الفحص الحالية مع المدرسة.'][i]+'<div class="note">درجة التكرار بالموقع تقريبية لموضوع البحث في بنكي الأهلية وركن رام الله. 3 إذا بلغ 3% في كليهما أو 5% بأحدهما، و2 إذا بلغ 2% بأحدهما دون شرط 3، و1 للبقية. التكرار ما بضمن ظهور سؤال معيّن بالفحص.</div>'))
document.body.innerHTML=book

// Calculate destinations after the measured lesson splits, including continuation pages.
const pages=[...document.querySelectorAll('body>section')]
const titles=pages.map(el=>el.querySelector('h1').textContent)
const indexPages=2,outline=[[1,'فهرس الدروس',1]]
pages.forEach((el,i)=>{
 el.id='sheet'+i
 el.querySelector('.row b').innerHTML='<a class="backIndex" href="#index'+(i<starts[22]?1:2)+'">↑ الفهرس</a> &nbsp; فلسطين / خصوصي B'
})
function entry(n,label,depth=2){
 if(n<0)throw Error('Missing section '+label)
 const page=n+indexPages+1
 outline.push([depth,label,page])
 return `<a class="tocRow" href="#sheet${n}"><span>${label}</span><i></i><b>${page}</b></a>`
}
function chapterLinks(k){
 const [a,b,name]=phases[k],title='الفصل '+(k+1)+' — '+name
 outline.push([1,title,starts[a]+indexPages+1])
 return `<h3>${title}</h3>`+starts.slice(a,b).map((n,i)=>entry(n,(i+a+1)+' — '+units[i+a][0])).join('')
}
const index=(id,text)=>`<section class="toc" id="index${id}"><div class="row"><b>تؤوريا الخصوصي في فلسطين</b><a href="#index${3-id}">${id===1?'الدروس 23–36 والمراجعة ←':'→ الدروس 1–22'}</a></div><h1>فهرس الدروس</h1><small>اضغط على اسم الدرس لتفتحه</small>${text}</section>`
const first=index(1,entry(0,titles[0],1)+[0,1,2].map(chapterLinks).join(''))
const last=index(2,[3,4,5].map(chapterLinks).join('')+'<h3>المراجعة والمراجع</h3>'+
 entry(appendix,'رسومات على الطريق',1)+
 ['الاستدارة إلى اليسار','السرعة والوقوف والسكّة','كلمات بتتشابه ومعناها مختلف','مراجعة إضافية من المنهاج','شواخص بتشبه بعض','المصطلحات — 1',links[0][0]].map((name,i)=>entry(titles.indexOf(name,appendix),['الاستدارة إلى اليسار','جداول الأرقام والمسافات','مقارنات وأسئلة','مراجعة إضافية من المنهاج','شاخصات متشابهة','المصطلحات','المراجع والاختبارات'][i],1)).join(''))
document.body.insertAdjacentHTML('afterbegin',first+last)
window.bookOutline=outline
