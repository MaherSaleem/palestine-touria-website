const studied=i=>lessonItems[i].filter(x=>st.done.includes(x.id)).length
const completed=i=>studied(i)===lessonItems[i].length||st.readShort?.includes(i)
const needsWork=i=>lessonItems[i].filter(x=>st.wrong.includes(x.id)&&st.done.includes(x.id)).length
const firstPending=()=>lessonItems.find((_,i)=>!completed(i))?.find(x=>!st.done.includes(x.id))
const resumeTrial=t=>t.key==='daily'?'daily()':legacyKey(t.key)?'renderStudy(st.trials.'+t.key+')':'beginTest('+t.key+')'
function nextStep(){
 let x=firstPending()
 if(!st.introDone&&!st.done.length&&!st.started&&st.lastLesson==null)return {title:'مقدّمة — كيف تقرأ رسمة الطريق؟',label:'ابدأ من هون',fn:'intro()',id:-1,tip:'تعرّف على أجزاء الطريق، وشوف كيف الشاخصة بتساعدك تعرف مين بمرّ بالأوّل.'}
 if(!x&&st.wrong.length)return {title:'راجع الأسئلة اللي غلطت فيها',label:'راجع أخطائي ('+st.wrong.length+')',fn:'mistakes()',id:units.length,tip:'خلصت الدروس. كل سؤال بتجاوبه صح بنشيله من قائمة أخطائك.'}
 if(!x&&pendingRevision()>=0){
  let r=pendingRevision()
  return {title:finalSteps[r][0],caption:'قبل الامتحان — '+(r+1)+' من '+finalSteps.length,label:st.revised.length?'كمّل المراجعة':'ابدأ المراجعة',fn:'revisionStep('+r+')',id:units.length,tip:'خلصت الدروس. هسّا راجع الشاخصات والأرقام، وبعدها جرّب امتحان كامل.'}
 }
 if(!x&&flagged().length)return {title:'أجزاء علّمتها للمراجعة',label:'راجع الأجزاء المعلّمة ('+flagged().length+')',fn:'revisionIndex(true)',id:units.length,tip:'راجعت كل الأجزاء. ارجع للي حابب تثبّته أو جرّب امتحان وقت ما بدّك.',canPractice:true}
 if(!x&&streak()===5)return {title:'حقّقت هدف الجاهزية',label:'جرّب أسئلة من مدرسة ثانية',fn:'refs()',id:units.length,tip:'جرّب امتحان بصياغة جديدة من قائمة المدارس. بعد كل جواب اسأل حالك ليش اخترته.',canPractice:true}
 if(!x)return {title:'الامتحان التجريبي',label:'اختار امتحان',fn:'practice()',id:units.length,tip:'خلصت المراجعة. جرّب امتحان كامل بدون تصحيح فوري.'}
 return lessonStep(x.i)
}
function place(i){return st.reading?.i===i?st.reading:st.places?.[i]}
// Resume the lesson, never an old scroll position. Explicit links to a
// particular explanation and browser history keep their own destinations.
function lessonStep(i){
 return {title:units[i][0],label:place(i)?'كمّل الدراسة':'ابدأ الدرس',fn:'lesson('+i+')',id:i,
  tip:ideaCount(lengthOf(i))+'، وبعدين '+quizCount(questionsFor(i).length)+' للتدريب.'}
}
function pendingSession(next){
 const resumeStep={...next,session:true}
 if(st.open?.end)return {...resumeStep,title:st.open.model?modelLabel(st.open.model):'امتحانك التجريبي',label:'كمّل الامتحان',caption:'المؤقّت شغّال',tip:'إجاباتك محفوظة. الوقت بضلّه يمشي حتى وإنت بتدرس أو إذا سكّرت الصفحة.',fn:'resume()'}
 if(st.open?.exam)return {...resumeStep,title:st.open.model?modelLabel(st.open.model):st.open.guided?'اختبار مع تصحيح فوري':'امتحانك التجريبي',label:st.open.guided?'كمّل الاختبار':'كمّل الامتحان',tip:'جاوبت على '+st.open.ans.filter(v=>v!==null).length+' من 30. إجاباتك محفوظة.',caption:st.open.guided?'اختبار ما خلّصته':'امتحان ما خلّصته',fn:'resume()'}
 if(st.shortRun)return {...resumeStep,title:st.shortRun.title,label:'كمّل الاختبار القصير',tip:'وصلت للسؤال '+(st.shortRun.pos+1)+' من '+st.shortRun.items.length+'. إجاباتك محفوظة.',caption:'اختبار قصير',fn:'resume(true)'}
}
function recommend(onPlan=false){
 expirePending()
 let next=nextStep(),key=st.latestQuiz
 if(st.expired&&st.history[0]?.uid===st.expired)return {...next,label:'شوف النتيجة',title:'انتهى وقت المحاكاة',caption:'نتيجة جديدة',fn:'review(0)',tip:'كل سؤال تركته بدون جواب أخذ صفر. بتقدر تتدرّب على هالأسئلة لحالها.'}
 const session=pendingSession(next)
 if(session&&(onPlan||st.open?.end))return session
 let t=st.trials[key]
 if(!t||t.done||t.deferred)t=Object.values(st.trials).find(x=>!x.done&&!x.deferred)
 if(t&&!t.done){
  if(t.key===next.id&&!t.retry&&!t.answers.length&&st.reading?.i===t.key)return next
  let d=t.key==='daily',old=legacyKey(t.key)
  return {...next,title:d?'مراجعة اليوم':old?oldLabel(t.key):units[t.key][0],label:t.answers.length===t.items.length?'شوف النتيجة':d?'كمّل المراجعة':'كمّل الاختبار',fn:resumeTrial(t),tip:'جاوبت على '+t.answers.length+' من '+t.items.length+'. إجاباتك محفوظة.',caption:d?'مراجعة قصيرة':old?'من خطّتك السابقة':chapter(t.key),id:d?next.id:old?t.items[t.pos].i:t.key}
 }
 if(onPlan&&!dueToday().length&&place(st.lastLesson)&&!completed(st.lastLesson)){
  return lessonStep(st.lastLesson)
 }
 if(session)return session
 let n=dueToday().length
 if(n)return {...next,title:'مراجعة اليوم',label:'ابدأ المراجعة',tip:'عدد أسئلة اليوم '+n+'. بعد المراجعة بنرجع لمكانك بالخطة.',caption:'مراجعة اليوم',fn:'daily()'}
 return next
}
function beginLessons(){
 st.introDone=true;save()
 let next=nextStep()
 if(next.id===units.length)home()
 else lesson(next.id)
}

function unit(i,current){
 let n=studied(i),errors=needsWork(i),active=i===current
 let label=completed(i)?(errors?'أنهيت الاختبار':'خلصت الدرس'):place(i)?'بدأت الدرس':n?'جاوبت على '+n+' من '+lessonItems[i].length:ideaCount(lengthOf(i))+' — '+quizCount(lessonItems[i].length)
 if(st.trials[i]&&!st.trials[i].done)label='الاختبار محفوظ — جاوبت على '+st.trials[i].answers.length+' من '+st.trials[i].items.length
 if(n&&place(i)&&!completed(i)&&(!st.trials[i]||st.trials[i].done))label+=' — جاوبت على '+n+' من '+lessonItems[i].length
 if(errors)label+=' — أخطاء للمراجعة ('+num(errors)+')'
 return `<button class="unitLine ${active?'here':''}" onclick="lesson(${i})">
 <span class="num ${errors?'repeat':completed(i)?'done':''}">${errors?'↻':completed(i)?'✓':num(i+1)}</span><span>${units[i][0]}<small>${label}</small></span>${active?'<b class="tag">هون وصلت</b>':'←'}</button>`
}
function reminder(){
 let days=Object.values(st.review).map(x=>x.next-day())
 if(!days.length)return ''
 let next=Math.max(st.lastDaily===day()?1:0,Math.min(...days))
 if(next>1)return ''
 return next?'بكرا افتح «خطّتي» لمراجعة قصيرة من اللي درسته.':'عندك مراجعة قصيرة لليوم.'
}
// The saved study location is independent of the full exam and short practice.
function studyChoice(){
 const i=st.lastLesson??st.reading?.i
 const trial=st.trials[st.latestQuiz]
 if(trial&&!trial.done&&!trial.deferred&&trial.key!=='daily')return ['كمّل اختبار الدرس',resumeTrial(trial)]
 if(Number.isInteger(i)&&place(i))return ['كمّل الدراسة','lesson('+i+')']
 const step=nextStep()
 if(step.id<0)return ['ابدأ الدراسة',step.fn]
 if(step.id===units.length)return step.fn.startsWith('revisionStep(')?[step.label,step.fn]:['افتح المراجعة','reviewHub()']
 return ['كمّل الدراسة',step.fn]
}
function suggestMistakes(next){
 const t=st.trials[st.latestQuiz]
 return !next.session&&next.fn!=='mistakes()'&&typeof t?.key==='number'&&t.done&&t.items.filter(x=>st.wrong.includes(x.id)).length>=Math.ceil(t.items.length/2)
}
function homeActions(next){
 const main=btn(next.label+' ←',next.fn,'go')
 if(!next.session){
  const secondary=next.canPractice&&['revisionIndex(true)','refs()'].includes(next.fn)?btn('اختار امتحان بالموقع','practice()','studyLink'):
   suggestMistakes(next)?btn('راجع أخطائي ('+st.wrong.length+')','mistakes()','studyLink'):''
  return secondary?`<div class="resumeActions">${main}${secondary}</div>`:main
 }
 const [label,fn]=studyChoice()
 return `<div class="resumeActions">${main}${btn(label,fn,'studyLink')}</div>`
}
function home(){
 visit('','')
 let next=recommend(true),current=next.id,count=units.filter((_,i)=>completed(i)).length
 let intro=current<0,finished=current===units.length
 let tip=next.tip
 show(0,`<section class="hero"><div class="welcome">
 <small>${next.caption||(intro?'قبل الدرس الأول':finished?'مرحلة التدريب':chapter(current))}</small>
 <h1>${next.title}</h1><p>${tip}</p>${homeActions(next)}</div>${landscape}</section>
 <section class="progressBox"><div class="row"><h2>خطّة الدراسة</h2><b>أنهيت ${num(count)} من ${units.length} درس</b></div>
 ${bar(count,units.length)}
 <small>${mem?'إذا سكّرت الصفحة ممكن يضيع تقدّمك.':'تقدّمك محفوظ بهالمتصفّح على هالجهاز.'} الدرس بكتمل لما تجاوب على أسئلته. بالدرس اللي فيه فكرتين، بتقدر تسجّل إنك قرأته وتكمّل.</small>
 ${reminder()?'<small style="display:block">'+reminder()+'</small>':''}
 ${st.upgraded?'<p class="moved">رتّبنا الدروس حسب الموضوع. إجاباتك محفوظة، وبعضها صار موزّع على دروس مختلفة. أنجزت '+st.done.length+' من '+all.length+' سؤال دراسي.</p>':''}
 <!--downloadbook-->
 ${st.wrong.length&&!suggestMistakes(next)&&next.fn!=='mistakes()'?btn('راجع أخطائي ('+st.wrong.length+') ←','mistakes()','textAction wide'):''}</section>
 <select class="planJump" aria-label="انتقل إلى فصل" onchange="jumpPlan(this)">
 <option value="">انتقل لفصل أو للمراجعة</option>
 ${map(phases,([a,b,t],i)=>`<option value="phase${i}">${i+1} — ${t}</option>`)}
 <option value="lastReview">قبل الامتحان</option>
 </select>
 <div class="plan">
 <button class="unitLine" onclick="intro()"><span class="num ${st.introDone?'done':''}">${st.introDone?'✓':'أ'}</span><span>مقدّمة — كيف تقرأ رسمة الطريق؟ <small>${st.introDone?'خلصت المقدّمة':'قبل الدرس الأول'}</small></span>←</button>
 ${map(phases,([a,b,t],i)=>{
 let n=units.slice(a,b).filter((_,j)=>completed(a+j)).length
 return `<details id="phase${i}" class="phase" open><summary><span>الفصل ${num(i+1)} — ${t}</span><small>${n===b-a?(units.slice(a,b).some((_,j)=>needsWork(a+j))?'بدّه مراجعة':'✓ اكتمل الفصل'):num(n)+' من '+num(b-a)}</small></summary>${map(units.slice(a,b),(_,j)=>unit(a+j,current))}</details>`
 })}
 </div>
 <h2 class="planFinish" id="finishTitle">المراجعة والامتحان</h2>
 <div class="plan" role="group" aria-labelledby="finishTitle">
 <button id="lastReview" class="unitLine" onclick="revisionIndex()"><span class="num">${pendingRevision()<0?'✓':'↻'}</span><span>قبل الامتحان<small>مراجعة الشاخصات والأرقام والتفاصيل — ${st.revised.length} من ${finalSteps.length}</small></span>←</button>
 <button class="unitLine" onclick="practice()"><span class="num">★</span><span>الامتحان التجريبي<small>30 سؤال من مواضيع مختلفة</small></span>←</button></div>${readinessLine()}`)
}
function jumpPlan(select){
 const el=$(select.value)
 if(!el)return
 select.value=''
 if(el.tagName==='DETAILS')el.open=true
 ;(el.querySelector('summary')||el).focus({preventScroll:true})
 el.scrollIntoView({block:'start'})
}
function reviewHub(q=''){
 visit('review'+querySuffix(q),'المراجعة')
 let pending=st.trials.daily&&!st.trials.daily.done||dueToday().length
 show(1,`<div class="focus"><h1>المراجعة</h1>
 <label class="searchLabel" for="reviewQuery">ابحث عن درس، شاخصة أو مصطلح</label><input type="search" id="reviewQuery" aria-label="بحث في المراجعة" placeholder="جرّب «الوقوف والتوقّف»" oninput="reviewSearch(this.value);setFilter(this.value,'review')">
 <div id="reviewMatches"></div>
 <div id="reviewMenu">
 ${flagged().length?btn('↻ أجزاء بدها مراجعة ('+flagged().length+')','revisionIndex(true)','wide flagged'):''}
 ${st.wrong.length?btn('راجع أخطائي ('+num(st.wrong.length)+')','mistakes()','primary wide'):''}
 ${!pending&&due().length?btn('جولة إضافية للمراجعة ('+due().length+')','daily(true)','textAction wide'):''}
 ${pending?btn(st.trials.daily&&!st.trials.daily.done?'كمّل مراجعة اليوم':'مراجعة اليوم','daily()',st.wrong.length?'soft wide':'primary wide'):''}
 <div class="plan">${map([
 ['أفكاري المحفوظة ('+savedIdeas().length+')','البطاقات اللي حفظتها من الدروس، مع الشرح والرسومات','review/ideas'],
 ['أسئلتي المحفوظة ('+savedIds().length+')','كل سؤال حفظته من الدروس والامتحانات','review/saved'],
 ['قبل الامتحان','راجع كل مجموعات الشاخصات والأرقام وتفاصيل المنهاج','review/final'],
 ['مصطلحات متشابهة','الوقوف والتوقّف، التجاوز والعبور، وكلمات ثانية','compare/words'],
 ['شاخصات متشابهة','قارن بين الرسمتين وشوف شو بتغيّر بالمعنى','compare/signs'],
 ['المراجعة بالصور','كل الرسومات والمواقف المتحرّكة حسب الدرس','scenes'],
 ['الشاخصات','شوف الشاخصات حسب الشكل أو المعنى','signs'],
 ['افهم السؤال','كيف «لا يجوز» و«ما عدا» بغيّروا المطلوب؟','compare/questions'],
 ['السرعات والأرقام','قارن المسافات والسرعات بالرسومات','compare/numbers'],
 ['المصطلحات','ابحث عن معنى كلمة','glossary'],
 ['الاستدارة لليسار','4 رسومات لتتبّع المسلك','turns'],
 ['مراجعة إضافية','تفاصيل من المنهاج','extra'],
 ['المراجع','الكتب وامتحانات المدارس وطريقة حساب التكرار','references']
 ],([title,hint,path])=>`<a class="unitLine" href="#/${path}" data-route><span>${title}<small>${hint}</small></span>←</a>`)}</div></div></div>`)
 $('reviewQuery').value=q
 reviewSearch(q)
}
// Try each possible conjunction separately. In «مسافة الوقوف ومسافة الفرملة»
// the first و belongs to وقوف, while the second joins the two terms.
function reviewComparison(q){
 const text=q.replace(/^(?:(?:شو|ما|ايش|ما هو) )?(?:فرق|مقارنه|قارن) (?:بين )?|^بين /u,'')
 const pairs=Array.from(text.matchAll(/ (?:و(?:بين )? *|او |مقابل |vs )/gu),m=>
  [text.slice(0,m.index),lookupKey(text.slice(m.index+m[0].length))])
 // Arabic slash, comma and punctuation have already normalized to spaces.
 // Keep the first و of وقوف intact when there is no conjunction.
 for(const gap of text.matchAll(/ /gu))pairs.push([text.slice(0,gap.index),text.slice(gap.index+1)])
 if(!pairs.length)return ''
 const i=groups.findIndex(([title,parts])=>{
  if(lookupKey(title)===text)return true
  const names=parts.map(([name])=>' '+lookupKey(name)+' ')
  return pairs.some(([a,b])=>a!==b&&names.some((left,j)=>left.includes(' '+a+' ')&&
   names.some((right,k)=>k!==j&&right.includes(' '+b+' '))))
 })
 if(i<0)return ''
 return difference(i)+comparisonLink(i)
}
function comparisonLink(i){
 const card=comparisonPlace[i]
 return card?`<a data-route class="lessonLink" href="#/${lessonPath(card.i,card.j)}">افتح الشرح في الدرس ${card.i+1} — ${units[card.i][0]} ←</a>`:''
}
function reviewSearch(value){
 const q=lookupKey(value)
 const menu=$('reviewMenu'),out=$('reviewMatches')
 menu.hidden=!!q
 if(!q){out.replaceChildren();return}
 const terms=termMatches(q).filter(r=>r.score<3)
 const found=findSigns(-1,q)
 const lessons=outline.map(({i,j,title,group})=>({x:{i,j,q:[null,title]},rank:Math.min(...[title,units[i][0],...group.flatMap(c=>c.q.slice(1,3))].map(s=>searchRank(s,q)))})).filter(o=>o.rank<4).sort((a,b)=>a.rank-b.rank)
 const section=(heading,items,path,render)=>items.length?`<section><div class="row"><h2>${heading}</h2>
  ${items.length>3&&path?`<a data-route href="#/${path}${querySuffix(value)}">كل النتائج (${items.length}) ←</a>`:''}</div>
  <div class="plan">${map(items.slice(0,3),render)}</div>${!path&&items.length>3?'<details class="moreSearch"><summary>كل النتائج ('+items.length+')</summary>'+map(items.slice(3),render)+'</details>':''}</section>`:''
 out.innerHTML=reviewComparison(q)+section('المصطلحات',terms,'glossary',({row})=>`<button class="unitLine" aria-haspopup="dialog" onclick="openTerm(${termList.indexOf(row)},event)"><span>${row[0]}</span>التعريف ←</button>`)+
  section('الدروس',lessons,'',({x})=>`<a class="unitLine" href="#/${lessonPath(x.i,x.j)}" data-route><span>${x.q[1]}<small>الدرس ${x.i+1} — الفكرة ${x.j+1}</small></span>←</a>`)+
  section('الشاخصات',found,'signs',x=>`<button class="unitLine" aria-haspopup="dialog" onclick="signZoom(${x.k})">${img(x.k)}<span>${x.name}</span>←</button>`)
  ||'<p role="status">ما لقينا نتيجة. جرّب كلمة واحدة مثل «وقوف» أو «مفترق».</p>'
}
