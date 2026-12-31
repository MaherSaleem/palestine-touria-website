const scores=__SCORES__,gloss=__GLOSS__
const $=id=>document.getElementById(id),num=n=>String(n),map=(a,f)=>a.map(f).join(''),shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let st={review:{},done:[],wrong:[],history:[],pos:0},mem=false,timer,previous,tab=0,run=null
try{Object.assign(st,JSON.parse((localStorage.getItem('ps-theory-v2')||'{}').replace(/[\u0660-\u0669]/g,x=>String(x.charCodeAt(0)-1632))))}catch{}
adaptProgress(st)
refreshSavedItems(st)
if(st.open&&!st.open.exam){st.shortRun??=st.open;st.open=null}
const storageKey='ps-theory-v2'
let snapshot,refreshing=false
try{snapshot=localStorage.getItem(storageKey)}catch{mem=true}
// Prevent a background tab (including its scroll/pagehide handlers) from
// overwriting newer answers or submitting an already completed exam.
function save(){
 if(refreshing||mem)return
 try{
  if(localStorage.getItem(storageKey)!==snapshot){syncProgress();return}
  const data=JSON.stringify(st)
  if(data!==snapshot){localStorage.setItem(storageKey,data);snapshot=data}
 }catch{mem=true}
}
function syncProgress(){
 if(mem||refreshing)return
 let raw=localStorage.getItem(storageKey)
 if(!raw||raw===snapshot)return
 refreshing=true
 try{
  snapshot=raw
  st={review:{},done:[],wrong:[],history:[],pos:0,trials:{},revised:[],...JSON.parse(raw)}
  adaptProgress(st);refreshSavedItems(st)
  if(!location.hash||location.hash==='#/'||/^#\/(?:exam|review|(?:study|lessons).*(?:quiz|done))/.test(location.hash)){
   const y=scrollY
   renderedHash=null
   readRoute()
   scrollTo(0,y)
  }else syncIdeaButtons()
 }finally{refreshing=false}
}
addEventListener('storage',e=>{if(e.key===storageKey)syncProgress()})
addEventListener('pageshow',syncProgress)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncProgress()})
const btn=(s,fn,c='soft')=>`<button class="${c}" onclick="${fn}">${s}</button>`,bar=(v,t)=>`<div class="bar"><i style="width:${v/t*100}%"></i></div>`
const tabs=['خطّتي','الشاخصات','المراجعة','امتحان']
function show(t,h){stopThumbs();stopReading();haltDrive();clearInterval(timer);tab=t;t=t===3?3:t===0?0:t===2?1:2;$('nav').innerHTML=map(tabs,(s,i)=>`<a href="#/${tabRoutes[i]}" data-route class="${t===i?'on':''}" ${t===i?'aria-current="page"':''}>${s}</a>`);$('main').innerHTML=h;renderTimerNotice();reviewNavigation();simplifyView();window.scrollTo(0,0)}
const mark=i=>`<span class="badge">تكرار ${num(scores[i].s)} من 3</span>`
const norm=t=>t.replace(/[ًٌٍَُِّْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه')
const termList=gloss.flatMap(group=>group[1])
const termIndex=new Map()
const termKey=text=>norm(text).replace(/^ال/,'')
termList.forEach(([name],i)=>{
 for(let word of name.replace(/\)$/,'').split(' ('))termIndex.set(termKey(word),i)
})
termIndex.set(termKey('طريق القاطعة'),termIndex.get(termKey('طريق قاطعة')))
termIndex.set(termKey('الضوء الواطئ'),termIndex.get(termKey('نور الالتقاء')))
termIndex.set(termKey('النقطة العمياء'),termIndex.get(termKey('نقطة عمياء')))
termIndex.set(termKey('الطريق البلدية'),termIndex.get(termKey('طريق بلدية')))
termIndex.set(termKey('الطريق السريعة'),termIndex.get(termKey('طريق سريعة')))
function openTerm(index,event){
 let [name,def,k]=termList[index]
 let d=zoom(k,name)
 trackDialog(d,event,{term:index})
 let p=document.createElement('p')
 p.innerHTML=ruleWords(def)
 d.querySelector('.stage').after(p)
 if(['parkWait','parkDrop','passLeft','passRight'].includes(k)){
  d.classList.add('parkDialog')
  const head=d.querySelector('h3'),bar=document.createElement('div')
  bar.className="popHead"
  head.before(bar)
  bar.append(head)
  bar.insertAdjacentHTML('beforeend',`<button aria-label="إغلاق التعريف" class="soft" onclick="this.closest('dialog').close()">×</button>`)
  if(k==='passLeft'||k==='passRight'){
   p.insertAdjacentHTML('afterend',`<div class="parkGuide">
   <aside>${k==='passLeft'?'إذا المركبة بدها تستدير يسار وأعطت إشارة، ممكن تعبر من يمينها إذا في مجال آمن ومسموح.':'بُطء السيارة وحده ما بسمحلك تمرّ من يمينها. خلّي مسافة جانبية كافية، ولا تطلع على الرصيف.'}</aside>
   <small><a href="https://al-shawa.ps/Content/subject9.pdf#page=16" target="_blank" rel="noopener">منهاج الخصوصي ص 16 و17</a>، وقانون المرور المادتان 45 و46.</small></div>`)
   return
  }
  p.insertAdjacentHTML('afterend',`<div class="parkGuide">
  <b>شو الفرق؟</b>
  <div>${img(55)}<div><b>خط واحد يمنع الوقوف.</b> ممنوع تستنّى راكب. ممكن تنزّله فورًا إذا المكان آمن وما في منع آخر.</div></div>
  <div>${img(56)}<div><b>خطّان يمنعان الوقوف والتوقّف.</b> حتى لو بدّه ينزل فورًا، اختار مكان ثاني مسموح.</div></div>
  <aside>عند الضوء الأحمر أو شاخصة «قف» لازم تتوقّف. هاي وقفة واجبة لتنفيذ تعليمات السير.</aside>
  <small>تعريف الوقوف في قانون المرور، المادة 1. الشاخصتان 329 و330 في منهاج الشاخصات، ص 18.</small></div>`)
 }
}
function terms(rows){
 return `<table class="termsTable" style="border-collapse:collapse;width:100%;text-align:right"><tbody>${map(rows,row=>{
  let [name,def,k]=row,id=termList.indexOf(row)
  return `<tr style="border-bottom:1px solid #e1e7dc"><td style="padding:12px 0;width:29%"><button class="termName" aria-haspopup="dialog" onclick="openTerm(${id},event)">${name}</button></td><td style="padding:12px 8px">${highlight(def)}</td><td style="width:20%"><button class="tiny" style="padding:0;width:100%" aria-label="كبّر رسم ${name}" aria-haspopup="dialog" onclick="openTerm(${id},event)">${art(k)}</button></td></tr>`
 })}</tbody></table>`
}
// Work on the original Arabic text, before adding glossary buttons. Matching
// complete words keeps منعطف distinct from منع and الزمّور distinct from إلزام.
const ruleLexicon=new Map()
for(let [kind,words] of Object.entries({
 ban:'منع المنع ممنوع الممنوع ممنوعة يمنع تمنع تمنعها بمنع بمنعوا بتمنع بيمنع',
 must:'إلزام الإلزام إلزامي إلزامية لازم يجب ملزم ملزمة الملزمة يلزمك تلزمك بلزمك بتلزمك بتلزم تلزم التزم',
 allow:'مسموح مسموحا مسموحة المسموح المسموحة يجوز بجوز يسمح بيسمح بتسمح بتسمحلك',
 warn:'تحذير'
})){
 for(let word of words.split(' '))for(let prefix of ['','و','ف'])ruleLexicon.set(norm(prefix+word),kind)
}
function ruleWords(text,plain=s=>s){
 let result='',start=0
 for(let match of text.matchAll(/[\p{L}\p{M}]+/gu)){
  const raw=match[0],word=norm(raw),i=match.index,end=i+raw.length
  let kind=ruleLexicon.get(word)
  if(!kind)continue
  // A restriction ending does not grant unconditional permission. A physical
  // effect of a brake or a fault is not a traffic prohibition.
  let before=norm(text.slice(0,i)),after=norm(text.slice(end))
  if(/(?:نهايه(?: منطقه)?|انتهاء|الغاء|زوال|ما في(?: اشي)?|بدون|بلا|دون|مش|غير|لا|ليس|ليست|ما|عدم|ولا)\s+$/u.test(before))continue
  if(kind==='ban'&&(/^\s+(?:انغلاق|قفل|اغلاق|اخلاء)/u.test(after)||/(?:عطل بسيط|الازدحام|بيساعد|يساعد)\s+$/u.test(before)))continue
  result+=plain(text.slice(start,i))+'<mark class="ruleWord '+kind+'">'+raw+'</mark>'
  start=end
 }
 return result+plain(text.slice(start))
}
termIndex.set(termKey('وضع الوقوف'),termIndex.get(termKey('وضع الوقوف P')))
termIndex.set(termKey('توقّفها'),termIndex.get(termKey('التوقّف')))
function studyTerms(text){
 return ruleWords(text,s=>s.replace(/(?:التجاوز|الاجتياز|العبور عن اليمين|المرور من اليمين|مسافة الوقوف|وضع الوقوف(?: P)?|فرامل الوقوف|خطّ? (?:التوقّ?ف|الوقوف)|الوقوف|التوقّ?ف(?! التام)|وقوف|توقّ?فها)(?![\p{L}\p{M}])/gu,highlightTerms))
}
function highlight(t){return ruleWords(t,highlightTerms)}
function highlightTerms(t){
 return t.replace(/(?:ال)?(?:تزحلق|انزلاق|طريق القاطعة|حذوة حصان|طريق البلدية|طريق السريعة|طريق|شارع|مسلك|رصيف|مفترق|شاخصة|منعطف|منحدر|عائق|اجتياز|تجاوز|قابض|بطارية|استدارة|مسافة الأمان|سرعة القصوى|سبيل|معتام)(?![اأ-ي])|العبور عن اليمين|المرور من اليمين|حقّ? الأولوية|النقطة العمياء|ممرّ المشاة|مسافة (?:ردّ الفعل|الفرملة|الوقوف)|خطّ? (?:التوقّ?ف|الوقوف)|وضع الوقوف(?: P)?|فرامل الوقوف|(?:الوقوف|التوقّ?ف(?! التام)|وقوف|توقّ?فها)(?![\p{L}\p{M}])|[0-9]+(?: متر| سم| ملم| كم\/س)?|لا تتجاوز|توقّف تماماً|الضوء الواطئ|الضوء العالي|غيار منخفض|الفرامل|أقصى اليسار|أقصى اليمين/gu,w=>{
  let id=termIndex.get(termKey(w))
  if(id!==undefined)return `<button class="inlineTerm" aria-haspopup="dialog" data-term="${id}" onclick="openTerm(${id},event)">${w}</button>`
  return `<strong class="emph">${w}</strong>`
 })
}
function zoom(k,title){let d=document.createElement('dialog');d.setAttribute('aria-label',title||'تفاصيل الشاخصة');d.style='width:min(600px,96%);border:0;border-radius:20px';d.innerHTML='<div class="stage">'+art(k)+'</div>'+btn('إغلاق','this.parentNode.close()','soft wide');if(title){let h=document.createElement('h3');h.textContent=title;d.prepend(h)}document.body.append(d);d.onclose=()=>d.remove();d.showModal();return d}
function dictionary(back=false,query='',section=0){
visit('glossary'+querySuffix(query),'المصطلحات',false,{from:back?location.hash:null})
show(1,`<div class="focus"><div class="row"><h2>المصطلحات</h2>${back?btn('رجوع للدرس','restore()'):btn('مقدّمة مصوّرة','intro()')}</div><p>مرّر لتشوف كل الكلمات، أو ابحث عن كلمة. اضغط على اسم المصطلح أو رسمته عشان تشوف الشرح بحجم أكبر.</p><input type="search" placeholder="ابحث عن مصطلح مثل مسلك أو فرملة" id="findTerm" oninput="search(this.value);setFilter(this.value,'glossary')" aria-label="ابحث عن مصطلح"><select id="jumpTerm" aria-label="انتقل لمجموعة مصطلحات" onchange="if(this.value)chooseGlossary(+this.value,true)"><option value="">انتقل لمجموعة مصطلحات</option>${map(gloss,([name],i)=>`<option value="${i+1}">${name}</option>`)}</select><a class="textAction wide" data-route href="#/compare/words">مصطلحات متشابهة ←</a><div id="terms"></div></div>`);$('findTerm').value=query;search(query,section)
if(section)$('termGroup'+section)?.scrollIntoView()}
function restore(){if(history.state?.from)history.back();else home()}
function chooseGlossary(i,jump=false){
 let el=$('termGroup'+i)
 let active=jump||!el.open
 let text=$('findTerm').value
 $('jumpTerm').value=''
 el.open=active
 visit('glossary'+(active?'/'+i:'')+querySuffix(text),'المصطلحات',true,{from:history.state?.from})
 el.scrollIntoView()
}
// Both «مسلك» and «المسلك» should lead to the definition itself.
const lookupKey=s=>norm(s).toLowerCase().replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/انزلاق/g,'تزحلق').replace(/للخلف/g,'خلف').replace(/زامور/g,"زمور").replace(/حدوه/g,'حذوه').replace(/ـ/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/(^| )ال(?=\p{L}{3})/gu,'$1')
// Match whole terms before partial words. Keep the ministry wording for display.
function searchRank(text,q){
 let t=lookupKey(text)
 if(!q||t===q)return 0
 if((' '+t+' ').includes(' '+q+' '))return 1
 if(t.startsWith(q))return 2
 if(q.split(' ').every(w=>t.includes(w)))return 3
 return 4
}
function termMatches(q){
 return termList.map(row=>{
  let name=lookupKey(row[0]),short=lookupKey(row[0].split(' (')[0])
  let score=name===q||short===q?0:searchRank(name,q)<=2?1:searchRank(name,q)===3?2:searchRank(row[1],q)<4?3:4
  return {row,score}
 }).filter(x=>x.score<4).sort((a,b)=>a.score-b.score)
}
function search(s,section=0){
 let q=lookupKey(s)
 $('jumpTerm').hidden=!!q
 if(q){
  let hits=termMatches(q),names=hits.filter(x=>x.score<3),more=hits.filter(x=>x.score===3)
  let list=(title,xs)=>xs.length?`<div class="card"><h3>${title} (${xs.length})</h3>${terms(xs.map(x=>x.row))}</div>`:''
  $('terms').innerHTML=reviewComparison(q)+list('المصطلحات',names)+list('وردت الكلمة في الشرح',more)||'جرّب كلمة أقصر.'
  observeThumbs($('terms'))
  return
 }
 $('terms').innerHTML=map(gloss,([name,rows],i)=>`<details class="card" id="termGroup${i+1}" open><summary onclick="chooseGlossary(${i+1});return false">${name} <bdi dir="ltr">(${rows.length})</bdi></summary>${i?'':guide()}${terms(rows)}</details>`)
 observeThumbs($('terms'))
}
function options(x,order,fn,a,correct=false){return map(order,(k,h)=>`<button class="option ${correct?"":"read"} ${correct&&k==0?'good':a===k?correct?'bad':'selected':''}" ${correct?'disabled':''} onclick="${fn}(${k})"><b>${correct&&!k?'✓':correct&&a===k?'✕':'أبجد'[h]}</b>${x.q[4+k]}</button>`)}
function day(){let d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)}
function due(){return Object.keys(st.review).map(Number).filter(i=>st.review[i].next<=day()).sort((a,b)=>Number(st.wrong.includes(b))-Number(st.wrong.includes(a))||st.review[a].next-st.review[b].next).slice(0,5)}
function update(id,wrong){let old=st.review[id],level=wrong?0:(!old?1:old.next>day()?Math.max(1,old.level):Math.min(4,old.level+1));st.review[id]={level,next:day()+[1,1,3,7,14][level]};st.wrong=st.wrong.filter(k=>k!=id);if(wrong)st.wrong.push(id)}
const names=['التحذير','الإرشاد','الاستعلام','سطح الطريق','الضوئية','المساعدة','الأولوية والمسافات'],signs=labels.flatMap((a,c)=>a.map((name,i)=>({c,name,k:labels.slice(0,c).flat().length+i+1})))
function pairStudy(a,b){
 const card=all.slice(0,30).find(x=>+x.q[0]===a)||all.slice(0,30).find(x=>+x.q[0]===b)
 if(card)return `<a class="switchModel" data-route href="#/${lessonPath(card.i,card.j)}">راجع الدرس ${card.i+1} — ${units[card.i][0]} ←</a>`
 const step=shapes.indexOf(shapeFor(a))
 return `<a class="switchModel" data-route href="#/review/final/${step+1}">راجع ${shapes[step].name} بالصور ←</a>`
}
function pairsView(){return map([[84,85,'بالشاخصتين في درّاجة. الإطار الأحمر بمنع دخول الدرّاجات، والدائرة الزرقاء بتعني إنّ السبيل مخصّص إلها.'],[35,46,'الدائرة الفارغة بتمنع مرور كلّ المركبات. دائرة فيها سيارة ودرّاجة نارية بتمنع مرور المركبات الآلية.'],[40,41,'الإطار الأحمر بداية منع التجاوز. الخطّ الأسود المائل على نفس الرمز بيعني نهاية هالمنع.'],[51,52,'رقم بإطار أحمر بداية التحديد، ورقم مشطوب نهاية التحديد الخاص.'],[141,142,'المعيّن الأصفر بيعطيك حق الأولوية حتى شاخصة النهاية أو المفترق القريب. الخط الأسود المائل يعني انتهاء الأولوية.'],[143,144,'بدون سهمين، الرقم هو المسافة لحدّ المكان. بين سهمين، الرقم هو طول المقطع اللي بتسري عليه الشاخصة.'],[63,64,'عند «قف» توقّف بالكامل حتى لو الطريق فاضية. عند «أعطِ حق الأولوية» توقّف إذا لزم.'],[27,96,'المثلث بحذّر مسبقاً، والمربّع بحدّد مكان الممرّ.'],[55,56,'خط واحد يمنع الوقوف. خطّين بمنعوا حتى التوقّف لإنزال راكب.'],[69,94,'الدائرة بتُلزمك باتجاه السهم. المربّع بوصف شارع باتجاه واحد.'],[39,93,'شوف لون السهم اللي لفوق. إذا أحمر، أعطِ حق الأولوية للسير المقابل. إذا أبيض، الأولوية إلك. تأكّد إنّ الممر آمن قبل ما تدخل.'],[36,35,'الشريط يمنع الدخول من جهتك. الدائرة الفارغة تغلق الطريق للمركبات من الجهتين.'],[51,76,'الرقم داخل الإطار الأحمر هو أعلى سرعة مسموحة. الدائرة الزرقاء بتسمح بالدخول بس إذا مركبتك قادرة توصل للسرعة المكتوبة ومسموح إلها تسير فيها.'],[53,54,'رمز البيت بيعني بداية طريق بلدية. الخطّ المائل فوق البيت بيعني نهايتها.']],([a,b,t])=>`<div class="card comparePair"><div class="pair">${map([a,b],k=>`<div class="sign">${img(k)}${studyTerms(signs[k-1].name)}</div>`)}</div><p>${studyTerms(t)}</p>${pairStudy(a,b)}</div>`)}
function compareSigns(){if(restoring)redirect('compare/signs');comparePage(2)}
// Do not present a broader true statement as an incorrect answer.
const overlappingSigns=[[63,64,65,72,39],[124,128,133],[127,129,130],[120,121,123],[105,106,109,110,113],[55,56,57],[41,43],[40,42],[75,76,77],[44,45,46,82,90],[85,86,87,89],[91,99,102],[97,98],[2,3,4,5,6],[7,8],[11,12,13,16,17]]
function signItem(k,arrange=shuffle){let x=signs[k-1],d=arrange(signs.filter(y=>y.c==x.c&&y.k!=k&&!overlappingSigns.some(set=>set.includes(k)&&set.includes(y.k)))).slice(0,3)
return {id:all.length+k-1,i:-1,q:[k,'معاني الشاخصات','المجموعة «'+names[x.c]+'». معنى الشاخصة «'+x.name+'».','ما مدلول الشاخصة المبيّنة أمامك؟',x.name,...d.map(y=>y.name)]}}
// Keep the position and score of an older answer. Refresh explanations and
// any unanswered sign that still has obsolete or overlapping choices.
for(let session of [st.open,st.shortRun,st.lastResult,...st.history,...Object.values(st.trials||{})]){
 if(!session?.items)continue
 session.items=session.items.map((x,i)=>{
  if(x.i!==-1)return x
  let k=+x.q[0],sign=signs[k-1]
  if(!sign)return x
  const alternatives=x.q.slice(5)
  const valid=alternatives.every(name=>signs.some(y=>y.c===sign.c&&y.k!==k&&y.name===name&&
   !overlappingSigns.some(set=>set.includes(k)&&set.includes(y.k))))
  if(valid&&x.q[4]===sign.name)return x
  let fresh=signItem(k)
  if((session.ans??session.answers)?.[i]!=null)fresh.q.splice(5,3,...alternatives)
  return fresh
 })
}
function fromId(id){return id<all.length?all[id]:signItem(id-all.length+1)}
function testSigns(c){start(shuffle(groupSigns(c)).slice(0,10).map(x=>signItem(x.k)),'اختبار الشاخصات')}
function practice(model=0){
 expirePending()
 visit(model?'exam/models/'+model:'exam',model?modelLabel(model):'امتحان')
 show(3,`<div class="focus practiceMenu"><h1>الامتحانات</h1>${examModes(model)}
${st.expired&&st.history[0]?.uid===st.expired?'<div class="note">انتهى وقت المحاكاة. '+btn('شوف النتيجة','review(0)','primary wide')+'</div>':''}
${[st.open,st.shortRun].map((x,i)=>x&&!x.end?'<div class="note">'+(x.model?modelLabel(x.model):x.exam&&x.guided?'اختبار مع تصحيح فوري':x.title)+' — سؤال '+(x.pos+1)+' من '+x.items.length+' '+btn(i?'كمّل الاختبار القصير':x.guided?'كمّل الاختبار':'كمّل الامتحان',i?'resume(true)':'resume()',i||st.expired?'textAction':'primary wide')+'</div>':'').join('')}
<div class="card examSetup" data-model="${model}"><h2>${model?modelLabel(model):'امتحان خصوصي'} — 30 سؤال</h2>
${model?modelInfo(model)+'<a class="switchModel" href="#/exam/models" data-route>اختار نموذج ثاني ←</a>':'<small>أسئلة بتتغيّر كل مرّة. عشان ترجع لنفس الأسئلة، اختار «نماذج مرقّمة».</small>'}
<fieldset><legend>متى بدّك تعرف الجواب الصح؟</legend>
<label><input type="radio" name="mode" value="exam" checked onchange="setupMode(false)"><span>محاكاة الامتحان<small>التصحيح بعد التسليم. بتقدر تغيّر أي جواب قبل التسليم. علامتك بتنحسب ضمن هدف الجاهزية.</small></span></label>
<label><input type="radio" name="mode" value="guided" id="instant" onchange="setupMode(true)"><span>اختبار مع تصحيح فوري<small>بتشوف الجواب والسبب فورًا. ما بتقدر تغيّر اختيارك. هالاختبار ما بأثّر على الجاهزية.</small></span></label>
</fieldset>
<div class="row" id="timeBox"><label for="limit">مدّة المحاكاة</label><select id="limit" onchange="timerHint()"><option value="0">بدون مؤقّت</option><option value="30">30 دقيقة</option><option value="40">40 دقيقة</option></select></div>
<small id="timerHint" hidden>المؤقّت بيضلّ شغّال حتى لو طلعت. بانتهاء الوقت بنسلّم تلقائيًا، وكل سؤال فاضي علامته صفر وما بنضيفه لأخطائك. أقلّ من 28 برجع سلسلة الجاهزية للصفر.</small>
<button id="launch" class="${st.open||st.expired?'textAction':'primary'} wide" onclick="exam($('instant').checked?false:+$('limit').value,$('instant').checked,${model})">ابدأ الامتحان ←</button>
<small>للنجاح بالمحاكاة بدّك 25 جواب صح من 30.</small></div>
<h2>اختبار قصير</h2>${savedIds().length?btn('أسئلتي المحفوظة ('+savedIds().length+')','savedPage()','soft wide'):''}<small>التصحيح بعد كل سؤال. ما بأثّر على الجاهزية.</small>
<div class="grid">${btn('5 أسئلة سريعة','quick()','item')}${st.wrong.length?btn('راجع أخطائي ('+num(st.wrong.length)+')','mistakes()','item'):'<small class="noMistakes">ما عندك أخطاء للمراجعة حاليًا.</small>'}${btn('صور الشاخصات','testSigns(-1)','item')}${btn('رسومات المفترقات','start(all.slice(36,42),"رسومات المفترقات")'.replaceAll('"',"'"),'item')}</div>
${milestones()}<h3 class="section">آخر 6 محاولات بالمحاكاة</h3>${st.history.length?map(st.history,x=>`<div class="row card"><b>${x.model?modelLabel(x.model)+' — ':'عشوائي — '}${num(x.n)} من 30</b><small>${submissionInfo(x)}</small>${btn('راجع','review('+st.history.indexOf(x)+')')}</div>`):'أول نتيجة رح تظهر هون.'}
${btn('امتحانات المدارس والصوتيات','refs()','soft wide')}</div>`)}
function timerHint(){$('timerHint').hidden=$('instant').checked||!Number($('limit').value)}
function setupMode(guided){
 timerHint()
 $('timeBox').hidden=guided
 $('launch').textContent=guided?'ابدأ الاختبار بدون مؤقّت ←':'ابدأ الامتحان ←'
}
function quick(){start(diverse(all,5),'تدريب سريع')}
function mistakes(i=-1){
 let a=st.wrong.map(fromId).filter(x=>i<0||x.i==i)
 if(i===-1&&st.shortRun?.reviewing){
  let drill=st.shortRun
  let pending=drill.items.filter((x,j)=>drill.ans[j]===null)
  if(pending.length&&pending.length===a.length&&pending.every(x=>st.wrong.includes(x.id))){
   drill.pos=drill.ans.indexOf(null)
   return resume(true)
  }
  st.shortRun=null
  save()
 }
 if(a.length)start(shuffle(a),'مراجعة الأخطاء');else {visit('exam/mistakes','أخطائي');show(3,`<div class="card"><h2>ما في أخطاء للمراجعة حالياً</h2><p>السؤال اللي بتغلط فيه بنحفظه هون. لما تجاوبه صح، بنشيله من القائمة.</p>${btn('جرّب 5 أسئلة','quick()','primary')}</div>`)}}
function exam(timed,guided=false,model=0){
 if(st.open?.exam){
  if(expirePending())return review(0)
  let answered=st.open.ans.filter(v=>v!==null).length
  let warning=st.open.end?'باقي '+timeLeft(st.open.end)+' للتسليم التلقائي. إذا انتهى الوقت والعلامة أقلّ من 28 بترجع سلسلة الجاهزية للصفر. ':''
  if(!confirm(warning+'عندك محاولة مفتوحة. جاوبت '+answered+' من 30. إذا بدأت من جديد بتترك المحاولة الحالية بدون علامة أو تغيير لسلسلة الجاهزية. بدك تبدأ من جديد؟'))return resume()
  if(expirePending())return review(0)
  st.open=null
 }
 start(model?fixedItems(model):mix(),model?modelLabel(model):'امتحان خصوصي',timed,true,guided,model)
}
function start(items,title,timed=false,exam=false,guided=!exam,model=0){
 if(!exam&&st.shortRun?.ans.some(a=>a!==null)&&!confirm('لسّه عندك اختبار قصير ما خلّصته. إذا بدأت اختبار جديد، ما بتقدر تكمّل القديم. أخطاؤك محفوظة بالمراجعة. بدك تبدأ من جديد؟'))return resume(true)
 run={guided,items,title,exam,...(model?{model}:{}),savedDrill:title==='أسئلتي المحفوظة',reviewing:title==='مراجعة الأخطاء'||(title==='إعادة المحاولة'&&run?.reviewing),ans:items.map(()=>null),orders:items.map(()=>shuffle([0,1,2,3])),pos:0,end:timed?Date.now()+(timed===40?2400000:1800000):0};page(0)}
function resume(short=false){run=short?st.shortRun:st.open;if(!run)return practice();page(run.pos)}
function page(p){
if(p<0||p>=run.items.length)return
run.uid??=Date.now().toString(36)+Math.random().toString(36).slice(2)
const path='exam/session/'+(p+1)
// Switching back from a short drill can leave the visible question number unchanged.
visit(path,run.title+' — '+num(p+1),history.state?.attempt===run.uid||location.hash==='#/'+path,{attempt:run.uid})
run.pos=p
if(run.exam)st.open=run;else st.shortRun=run
save()
if(run.exam)return classic(p)
let {title,items,ans,orders}=run,x=items[p],a=ans[p],n=items.length,filled=ans.filter(k=>k!==null).length
show(run.reviewing||run.savedDrill?1:3,`<div class="focus"><div class="row"><b>${title}</b><span id="clock"></span></div><div class="row"><small>سؤال ${num(p+1)} من ${num(n)}</small>${bar(filled,n)}<small>أجبت ${num(filled)}</small></div>
<div class="card"><div class="saveLine">${bookmarkButton(x.id)}<small id="saveNotice" role="status"></small></div>${questionArt(x)}<h3 class="read">${x.q[3]}</h3>${options(x,orders[p],'selectAnswer',a,run.checked?.[p])}
${run.checked?.[p]?pickFeedback(x,a):run.guided?'<small>بتشوف التصحيح فورًا وما بتقدر تغيّر إجابتك.</small>':''}
<div class="row shortNav">${p?btn('→ السابق','page('+(p-1)+')'):'<span></span>'}${p<n-1?btn('التالي ←','page('+(p+1)+')','primary'):filled==n?btn('شوف النتيجة','finish()','primary'):ans.indexOf(null)<p?btn('ارجع لسؤال تركته','page('+ans.indexOf(null)+')','primary'):''}</div></div>
<div class="keys${run.guided?' instantNumbers':''}">${questionNumbers(p)}</div>${filled==n&&p<n-1?btn('سلّم الإجابات','finish()','primary wide'):''}</div>`)
if(run.end){timer=setInterval(tick,500);tick()}}
function tick(){if(run.end<=Date.now())return finish();$('clock').textContent=timeLeft(run.end)}
function selectAnswer(k){
 if(run.end&&Date.now()>=run.end)return finish()
 let i=run.pos
 if(run.checked?.[i])return
 run.ans[i]=k
 if(run.guided){
  run.checked??={}
  run.checked[i]=true
  // Save now, even if the learner leaves before finishing the exercise.
  update(run.items[i].id,k!==0)
  run.recorded??={}
  run.recorded[i]=true
  page(i)
  $('pickFeedback').focus({preventScroll:true})
  document.querySelector('.classic .strip,.shortNav').scrollIntoView({block:'nearest'})
  return
 }
 const full=!run.ans.includes(null)
 if(run.auto&&!full&&i<run.items.length-1)return page(i+1)
 let y=scrollY;page(i);scrollTo(0,y)
 if(full)document.querySelector('.strip .wide')?.scrollIntoView({block:'nearest'})
}
function expirePending(){
 const x=st.open
 if(!x?.end||x.end>Date.now())return false
 recordAttempt(x)
 return true
}
function recordAttempt(x){
 if(x.savedDrill&&x.items.length>1)st.lastSavedId=x.items.at(-1).id
 if(x.end&&x.end<=Date.now()){x.expired=true;st.expired=x.uid}
 x.n=x.ans.filter(k=>k===0).length;x.date=new Date().toLocaleDateString('ar-u-nu-latn');x.time=new Date().toTimeString().slice(0,5);x.items.forEach((q,i)=>{
 if(!x.recorded?.[i]&&x.ans[i]!==null)update(q.id,x.ans[i]!==0)
})
if(x.exam)recordModel(x)
if(x.exam&&!x.guided)st.history=[x,...st.history].slice(0,6);if(x.exam)st.open=null;else st.shortRun=null
st.lastResult=x;save()
}
function finish(){
 clearInterval(timer)
 const x=run
 if(x.n===undefined)recordAttempt(x)
 result(x)
}
function simplifyView(){
 const main=$('main')
 for(const card of main.querySelectorAll('.concept,.correctionCard,.comparePair,.studyTest #explanation,article.card:not(.concept),#pickFeedback,.difference:not(.concept .difference)')){
  simplifyCard(card)
 }
}
// One definition per term, even when an inflected form maps to the same entry.
function simplifyCard(card){
 const seen=new Set()
 for(const link of card.querySelectorAll('button.inlineTerm')){
  const key=link.dataset.term
  if(seen.has(key))link.replaceWith(link.textContent)
  else seen.add(key)
 }
 const rules=[...(card.querySelector('.readingText')||card).querySelectorAll('mark.ruleWord')]
 const rule=rules.find(el=>/^(?:ممنوع|مسموح|لازم|الزام|بمنع|يجب|يجوز)/.test(norm(el.textContent)))||
   rules.find(el=>!el.classList.contains('warn'))||rules[0]
 for(const tag of card.querySelectorAll('mark.ruleWord')){
  if(tag!==rule)tag.replaceWith(tag.textContent)
 }
}
function review(i){result(st.history[i])}
function result(x){if(st.expired&&x.uid===st.expired)delete st.expired;x.uid??=Date.now().toString(36);save();visit('exam/result','نتيجة التدريب',location.hash.startsWith('#/exam/session/'),{attempt:x.uid});const blank=x.ans.filter(v=>v===null).length
const errors=x.items.map((q,i)=>({...q,number:i+1,a:x.ans[i]})).filter(y=>y.a!==null&&y.a!==0)

show(x.reviewing||x.savedDrill?1:3,`<div class="focus examResult"><div class="card resultOverview">${x.exam?'<b>'+(x.model?modelLabel(x.model):'امتحان عشوائي')+'</b>':''}<div class="stat">${num(x.n)} من ${num(x.items.length)}</div><h2>${x.exam&&x.guided?'اختبار مع تصحيح فوري — خارج سلسلة الجاهزية':!errors.length&&!blank?'علامة كاملة!':x.exam?x.n>=28?'حقّقت 28 أو أكثر بهالمحاولة!':x.n>=25?'نجحت بالمحاكاة! هدفك الجاي 28 من 30':'للنجاح بالمحاكاة بدّك 25 إجابة صحيحة من 30':'كل محاولة بتعلّمك إشي جديد'}</h2>
<div class="scoreBreakdown"><span><i aria-hidden="true">✓</i> صحّ ${x.n}</span><span><i aria-hidden="true">×</i> غلط ${errors.length}</span><span>بدون إجابة ${blank}</span></div>
${x.expired?'<p>انتهى الوقت، '+blank+' بدون جواب. الموقع سلّم إجاباتك تلقائيًا.</p>':''}
${blank?'<p>كل سؤال تركته علامته صفر. ما أضفنا الأسئلة الفاضية لأخطائك.</p>':''}
${errors.length?'<p>راجع السبب، وحاول تحكي القاعدة بكلماتك.</p>'+btn('شوف التصحيح ('+errors.length+') ↓','showCorrections()','primary wide'):''}
${errors.length?btn('حلّ الأسئلة اللي غلطت فيها مرّة ثانية','retry()','textAction wide'):''}
${blank?btn('حلّ الأسئلة اللي تركتها ('+blank+')','retry(true)','retryUnanswered '+(errors.length?'textAction':'primary')+' wide'):''}

${x.savedDrill?btn('ارجع لأسئلتي المحفوظة','savedPage()',errors.length?'textAction wide':'primary wide'):btn(x.model?'ارجع للنماذج':x.exam?'ارجع للامتحانات':'ارجع لخطّتي',x.model?'modelList()':x.exam?'practice()':'home()',(errors.length||blank?'textAction':'primary')+' wide')}</div>
${x.exam&&!x.guided?readinessLine():''}${modelResultLink(x)}${specificReview(errors)}
${errors.length?'<h2 id="corrections" tabindex="-1">تصحيح الإجابات</h2>':''}
${map(errors,y=>`<div class="card correctionCard"><div class="row"><h3>السؤال ${y.number} من ${x.items.length}</h3>${bookmarkButton(y.id)}</div>${correctionBody(y)}${frequency(y.id)}${correctionLink(y)}</div>`)}
${errors.length?btn('حلّ الأسئلة اللي غلطت فيها مرّة ثانية','retry()','textAction wide')+btn('ارجع للنتيجة','scrollTo(0,0)','textAction wide'):''}
${x.exam?'<div id="savedAccess">'+savedAccess()+'</div><button class="textAction wide" aria-controls="attemptItems" aria-expanded="false" onclick="listAttempt(this)">اعرض كل أسئلة المحاولة</button><div hidden id="attemptItems"></div>':''}</div>`)
run=x}
function showCorrections(){
 let heading=$('corrections')
 heading.focus({preventScroll:true})
 heading.scrollIntoView({block:'start'})
}
function retry(unanswered=false){
 const items=run.items.filter((x,i)=>unanswered?run.ans[i]===null:run.ans[i]!==null&&run.ans[i]!==0)
 if(items.length)start(items,unanswered?'أسئلة تركتها بدون إجابة':'إعادة المحاولة')
}

const links=[
['امتحانات وشرح بالصوت',[
['الجوهري — امتحان عشوائي خصوصي 2026، 40 دقيقة','https://maherjohari-d-school.com/teoria/ForTestYourSelf.php?random_exam_id=32&Name=اسئلة%20تؤوريا%20خصوصي%202026&IsSh=0'],
['ماهر الجوهري — 17 مجموعة خصوصي 2026','https://maherjohari-d-school.com/teoria/ShowQuizes.php?Type=500&ExamName=اسئلة%20تؤوريا%20خصوصي%202026'],
['ماهر الجوهري — افتح النموذج الأول مباشرة','https://maherjohari-d-school.com/teoria/ShowQuiz.php?EId=6000&examType=500&ExamName=تؤوريا%20خصوصي&Order=1'],
['عبد الله — استمع للسؤال والإجابات','https://abdallah-sch.com/quiz/private-2026-shafawi/1'],
['عبد الله — فيديوهات الشاخصات والاستدارات والمسافات','https://abdallah-sch.com/videos'],
['عبد الله — 17 مجموعة خصوصي','https://abdallah-sch.com/category/private-2026'],
['الشوّا — 17 نموذجاً مختلطاً','https://al-shawa.ps/Quiz/PrivateTest'],
['الشوّا — جرّب النموذج التاسع','https://al-shawa.ps/Quiz/Test/408'],
['ركن رام الله — امتحان تجريبي مختلط','https://roknramalha.com/quiz.php?cat=1'],
['ركن رام الله — رسومات المفترقات والاستدارات','https://roknramalha.com/quiz.php?set=487'],
['ركن رام الله — بنك أسئلة الخصوصي 2026، 75 صفحة','https://roknramalha.com/uploads/20261229_050836_02e69897.pdf'],
['مكاوي — امتحانات الخصوصي 2026','https://mekkawe.com/teoria/private-2026'],
['الأهلية — 23 مجموعة للتدريب حسب الموضوع','https://www.al-ahliya.com/teoria/quiz/private'],
['النهضة — نماذج الخصوصي','https://alnahda-school.com/all/private'],
['السوق المفتوح — الدليل متاح. رابط امتحان الخصوصي ما فتح وقت المراجعة','https://ps.opensooq.com/drivings/main']]],
['ملخّصات المدارس',[
['الأهلية — ملخّص 2011، 25 صفحة. راجع رسومات الاستدارة بصفحة الملف 17','https://www.al-ahliya.com/eb/1540020001.pdf'],
['ماهر الجوهري — كتاب التؤوريا، 28 صفحة','https://maherjohari-d-school.com/assets/files/drivingbook02.pdf'],
['مكاوي — 28 صفحة. مسافة الوقوف ص 19 وكهرباء المركبة ص 25','https://mekkawe.com/assets/files/drivingbook02new1.pdf'],
['ركن رام الله — 30 صفحة. الميكانيك من ص 20، وتجاوز قسم الشحن من ص 26','https://roknramalha.com/uploads/20261127_212258_321fede5.pdf'],
['مكاوي — الشاخصات مع رسومات من الطريق','https://mekkawe.com/assets/files/signs.pdf'],
['الأهلية — دليل الشاخصات وصور إضافية للتدريب','https://www.al-ahliya.com/index.php?page=signals']]],
['منهاج الوزارة والقانون',[
['منهاج شاخصات المرور — ملف 2022 عند ركن رام الله، 38 صفحة','https://roknramalha.com/file/palestine-traffic-signs-ministry.pdf'],
['منهاج الخصوصي — ملف 2015 عند الشوّا، 49 صفحة','https://al-shawa.ps/Content/subject9.pdf'],
['قانون المرور رقم 5 لسنة 2000 — مقام، جامعة النجاح','https://maqam.najah.edu/legislation/79/'],
['اللائحة التنفيذية 393 لسنة 2005 — المواد 143 و205 و216–218','https://maqam.najah.edu/legislation/784/'],
['تعديل 2017 — جدول السرعات رقم 1','https://maqam.najah.edu/legislation/787/'],
['وزارة النقل والمواصلات الفلسطينية — فيسبوك','https://www.facebook.com/motpal'],['موقع وزارة النقل والمواصلات','https://www.mot.gov.ps/'],['قسم ملفات الوزارة','https://www.mot.gov.ps/pdfscategories']]]]
function refs(first=false){visit(first?'references/frequency':'references',first?'تكرار الأسئلة':'المراجع');
let report=`<div class="card" id="analysis"><h2>شو بيتكرّر بالنماذج؟</h2>
<p>إذا شفت <b>تكرار 3 من 3</b>، معناها إنّ الموضوع تكرّر كثير بأسئلة المدارس. هاد الرقم بيساعدك ترتّب المراجعة وما بضمن شو رح ييجي بالفحص. ادرس كل قواعد الأولوية والسلامة حتى لو تكرارها قليل.</p>
<details open><summary>كيف حسبناها؟</summary><p>في رقمين مختلفين. درجة <b>الموضوع</b> من 3، وعدد النماذج اللي ذكرت <b>فكرة معيّنة</b> من 40.</p><p>للفكرة الواحدة، بنبحث عن كلماتها بنصّ الأسئلة. إذا لقيناها في 10 نماذج أو أكثر بنكتب «متكرّرة كثير»، وفي 5 إلى 9 «متكرّرة»، وأقل من 5 «وردت بالنماذج».</p>
<p>لحساب درجة الموضوع، ربطنا كل سؤال واضح بموضوع واحد. تركنا الأسئلة اللي ما قدرنا نحدّد موضوعها. في الأهلية صنّفنا 616 من 678 سؤالاً في 23 مجموعة. وفي ركن رام الله صنّفنا 445 من 509 في 17 مجموعة. تكرار الفكرة داخل البنك بيُحسب كل مرّة. حسبنا نسبة كل موضوع من كامل كل بنك بشكل منفصل.</p>
<p>3 من 3 إذا وصل الموضوع إلى 3% في البنكين أو 5% في واحد. 2 من 3 إذا وصل إلى 2% في واحد بدون ما يحقّق الشرط الأول. 1 من 3 لباقي المواضيع. هذا تقسيم دراسي من إعدادنا. الموضوع الواسع ممكن يحصل على درجة أعلى لأنه بيشمل أكثر من فكرة.</p>
<p>فتحنا 128 نموذج خصوصي فيها 3,824 سؤال مع التكرار. الأهلية 23 نموذج (678 سؤال)، النهضة 20 (600)، الشوّا 17 (510)، والجوهري ومكاوي وركن رام الله وعبد الله لكلّ منهم 17 (509). في 3 محاولات عشوائية إضافية عند الجوهري لقينا 85 صيغة نصّية مميّزة قابلة للمقارنة، وكلها ظهرت في الـ17 نموذج. المقارنة النصّية ما بتثبت تطابق الصور.</p>
<p>ليش اخترنا بنكين للتكرار؟ لأن المدارس بتشارك أسئلة كثيرة. مثلاً 307 صيغ نصية مختلفة بالجوهري تطابقت مع أسئلة غير مصوّرة بالركن. ولمراجعة الأجوبة قارنا نص السؤال والبدائل الأربعة مع توحيد الإملاء وتجاهل ترتيب الخيارات واستبعاد الصور. ما اختلف نصّ الجواب الصح في 120 تطابق بين الأهلية والركن، و123 بين الأهلية وعبد الله، و266 بين الركن وعبد الله. المقارنات بتتداخل واتفاق المدارس ما بيثبت الصحّة لحاله.</p>
<p>191 سؤال بالأهلية فيها رمز صورة بنص السؤال. في الركن 200 سؤال بصورة في السؤال أو البدائل، منها 9 رسومات استدارة و26 للأولوية بنهاية البنك. طريقة عدّ الصور مختلفة. بالامتحان التجريبي عنا 10 أسئلة عن الشاخصات، و13 عن قواعد السير، و5 عن المركبة والسلامة، وسؤالين على رسومات. اخترنا التوزيع بالاستعانة بالنموذج التاسع للشوّا.</p></details>
<details open><summary>عدد الأسئلة حسب الموضوع ومثال على الفكرة</summary><small>التكرار محسوب حسب تصنيف البحث الأصلي. اضغط على رقم الدرس لفتحه بالخطة الجديدة.</small>
${map(scores,(x,i)=>`<div style="border-top:1px solid #d7e4d9;padding:13px 0"><div class="row"><b>${questionBank[i][0]}</b>${mark(i)}</div><small>الأهلية ${num(x.a)} — ركن رام الله ${num(x.r)}</small><div>${x.example}</div><div class="tabs">${map([...new Set(all.filter(y=>y.source===i).map(y=>y.i))].sort((a,b)=>a-b),v=>btn('درس '+(v+1),'lesson('+v+')'))}</div></div>`)}</details>
</div>`
show(4,`<div class="focus"><h1>المراجع وطريقة الدراسة</h1><!--printlink--><p>ابدأ بدرس قصير، وجرّب أسئلته. ثاني يوم ارجع لأخطائك. بعد ما تخلص، جرّب امتحان مدرسة جديد عليك. الروابط الخارجية بدها إنترنت.</p>${first?report:''}<div class="note">المادة 143 من اللائحة بتنصّ على 30 سؤال على الأقل و25 إجابة صحيحة على الأقل. اعتمدنا 25 من 30 بالمحاكاة. تأكّد من تعليمات مركز الفحص الحالية. ما قدرنا نوثّق أوراق امتحانات سابقة رسمية أو نتحقّق من آخر طبعة عبر موقع الوزارة.</div>
${map([links[2],links[0],links[1]],([t,a],i)=>`<div class="card links"><h2>${t}</h2>${i?'':'<p>للشاخصات، مرجعنا الأساسي منهاج الفحص النظري «شاخصات المرور المعتمدة في دولة فلسطين» (ملف 2022). لباقي دروس الخصوصي، بنرجع لمنهاج الخصوصي (ملف 2015) ولقانون المرور واللائحة وتعديلاتها.</p><small>الملفّين باسم الوزارة وبتستضيفهم مدارس. السنة هي تاريخ إنشاء الملف، وما بتأكّد إنّه آخر طبعة.</small>'}${map(a,([n,h])=>`<a href="${h}" target="_blank" rel="noopener noreferrer">${n}</a>`)}</div>`)}
<p>رسوم الاقتراب من السكّة ومسافاتها من ص 10، والمُعيّن الأصفر ولوحات المسافة من ص 21 و30 بمنهاج الشاخصات 2022. بعض صور التدريب بتختلف بالأرقام عن أمثلة الدليل. اقرأ الرقم على الشاخصة اللي بالسؤال.</p><h3>وين بتختلف الملخّصات؟</h3><p>ملخّص الأهلية ص 11 (صفحة 12 بالملف) بذكر 12 م قبل المفترق وبعده، وقبل ممرّ المشاة فقط. بالموقع اتّبعنا المادة 216 ومنهاج الخصوصي ص 27. ممنوع تصفّ داخل المفترق أو على ممرّ المشاة أو ضمن 12 م قبل كل واحد فيهم. بعد ما تتجاوزهم، تأكّد إنّه ما في سبب ثاني يمنع الوقوف.</p><p>مدة أول رخصة سنتان حسب منهاج الخصوصي ص 11. للتجديد أو الإصدار تأكّد من سلطة الترخيص.</p><p>بعض التعليمات القديمة في منهاج الخصوصي ص 45 بتذكر فتح المبرّد بحذر عند ارتفاع الحرارة. لتجنّب الحروق، <b>لا تفتح غطاء المبرّد وهو ساخن</b>. توقّف بأمان وأطفئ المحرّك واتبع دليل المركبة.</p>${first?'':report}${science()}</div>`)}
