const studied=i=>lessonItems[i].filter(x=>st.done.includes(x.id)).length
const completed=i=>studied(i)===lessonItems[i].length||st.readShort?.includes(i)
const needsWork=i=>lessonItems[i].filter(x=>st.wrong.includes(x.id)&&st.done.includes(x.id)).length
const firstPending=()=>lessonItems.find((_,i)=>!completed(i))?.find(x=>!st.done.includes(x.id))
const resumeTrial=t=>t.key==='daily'?'daily()':legacyKey(t.key)?'renderStudy(st.trials.'+t.key+')':'beginTest('+t.key+')'
function nextStep(){
 let x=firstPending()
 if(!st.introDone&&!st.done.length&&!st.started&&st.lastLesson==null)return {title:'كيف تقرأ رسمة الطريق؟',label:'ابدأ بالمقدّمة',fn:'intro()',id:-1,tip:'تعرّف على أجزاء الطريق من الرسم، وبعدين ابدأ الدرس الأول.'}
 if(!x&&st.wrong.length)return {title:'راجع الأسئلة اللي غلطت فيها',label:'راجع أخطائي ('+st.wrong.length+')',fn:'mistakes()',id:units.length,tip:'خلصت الدروس. كل سؤال بتجاوبه صح بنشيله من قائمة أخطائك.'}
 if(!x&&pendingRevision()>=0){
  let r=pendingRevision()
  return {title:finalSteps[r][0],caption:'قبل الامتحان — '+(r+1)+' من '+finalSteps.length,label:st.revised.length?'كمّل المراجعة':'ابدأ المراجعة',fn:'revisionStep('+r+')',id:units.length,tip:'خلصت الدروس. هسّا راجع الشاخصات والأرقام، وبعدها جرّب امتحان كامل.'}
 }
 if(!x&&flagged().length)return {title:'أجزاء علّمتها للمراجعة',label:'راجع الأجزاء المعلّمة ('+flagged().length+')',fn:'revisionIndex(true)',id:units.length,tip:'راجعت كل الأجزاء. ارجع للي حابب تثبّته أو جرّب امتحان وقت ما بدّك.',canPractice:true}
 if(!x)return {title:'الامتحان التجريبي',label:'اختار امتحان',fn:'practice()',id:units.length,tip:'خلصت المراجعة. جرّب امتحان كامل بدون تصحيح فوري.'}
 return lessonStep(x.i)
}
function place(i){return st.reading?.i===i?st.reading:st.places?.[i]}
// Resume the lesson, never an old scroll position. Explicit links to a
// particular explanation and browser history keep their own destinations.
function lessonStep(i){
 return {title:units[i][0],label:(place(i)?'كمّل الدرس ':'ابدأ الدرس ')+(i+1),fn:'lesson('+i+')',id:i,
  tip:'بعد الشرح، اختبر حالك بـ'+quizCount(questionsFor(i).length)+'.'}
}
function pendingSession(next){
 const resumeStep={...next,session:true}
 if(st.open?.end)return {...resumeStep,title:st.open.model?modelLabel(st.open.model):'امتحانك التجريبي',label:'كمّل الامتحان',caption:'المؤقّت شغّال',tip:'إجاباتك محفوظة. الوقت بضلّه يمشي حتى وإنت بتدرس أو إذا سكّرت الصفحة.',fn:'resume()'}
 if(st.open?.exam)return {...resumeStep,title:st.open.model?modelLabel(st.open.model):st.open.guided?'تدريب مع تصحيح فوري':'امتحانك التجريبي',label:st.open.guided?'كمّل التدريب':'كمّل الامتحان',tip:'جاوبت على '+st.open.ans.filter(v=>v!==null).length+' من 30. إجاباتك محفوظة.',caption:st.open.guided?'تدريب ما خلّصته':'امتحان ما خلّصته',fn:'resume()'}
 if(st.shortRun)return {...resumeStep,title:st.shortRun.title,label:'كمّل التدريب القصير',tip:'وصلت للسؤال '+(st.shortRun.pos+1)+' من '+st.shortRun.items.length+'. إجاباتك محفوظة.',caption:'تدريب قصير',fn:'resume(true)'}
}
function recommend(onPlan=false){
 expirePending()
 let next=nextStep(),key=st.latestQuiz
 if(st.expired&&st.history[0]?.uid===st.expired)return {...next,label:'شوف النتيجة',title:'انتهى وقت الامتحان',caption:'نتيجة جديدة',fn:'review(0)',tip:'كل سؤال تركته بدون جواب أخذ صفر. بتقدر تتدرّب على هالأسئلة لحالها.'}
 const session=pendingSession(next)
 if(session&&(onPlan||st.open?.end))return session
 let t=st.trials[key]
 if(!t||t.done||t.deferred)t=Object.values(st.trials).find(x=>!x.done&&!x.deferred)
 if(t&&!t.done){
  if(t.key===next.id&&!t.retry&&!t.answers.length&&st.reading?.i===t.key)return next
  let d=t.key==='daily',old=legacyKey(t.key)
  const action=d?'كمّل المراجعة':old?'كمّل الاختبار':'كمّل اختبار الدرس '+(t.key+1)
  return {...next,title:d?'مراجعة اليوم':old?oldLabel(t.key):units[t.key][0],label:t.answers.length===t.items.length?'شوف النتيجة':action,fn:resumeTrial(t),tip:t.answers.length?'جاوبت على '+t.answers.length+' من '+t.items.length+'. إجاباتك محفوظة.':'جاهز تحلّ '+quizCount(t.items.length)+'؟',caption:d?'مراجعة قصيرة':old?'من خطّتك السابقة':lessonLocation(t.key),id:d?next.id:old?t.items[t.pos].i:t.key}
 }
 if(onPlan&&!dueToday().length&&place(st.lastLesson)&&!completed(st.lastLesson)){
  return lessonStep(st.lastLesson)
 }
 if(session)return session
 let n=dueToday().length
 if(n)return {...next,title:'مراجعة اليوم',label:'ابدأ المراجعة',tip:'عدد أسئلة اليوم '+n+'. بعد المراجعة بتقدر تكمّل الدروس.',caption:'مراجعة اليوم',fn:'daily()'}
 return next
}
function lessonAfterIntro(){
 const i=st.lastLesson
 if(Number.isInteger(i)&&units[i]&&place(i)&&!completed(i))return i
 return firstPending()?.i
}
function beginLessons(){
 st.introDone=true;save()
 const i=lessonAfterIntro()
 if(i==null)home()
 else lesson(i)
}

function unit(i,current){
 const n=studied(i),errors=needsWork(i),active=i===current,trial=st.trials[i]
 let label=''
 if(completed(i))label='✓ خلصت الدرس'
 else if(place(i))label='بدأت الدرس'
 if(trial&&!trial.done&&!trial.deferred&&trial.answers.length){
  label=(trial.retry?'مراجعة الأخطاء':'اختبار الدرس')+' — جاوبت على '+trial.answers.length+' من '+trial.items.length
 }else if(n&&!completed(i))label='جاوبت على '+n+' من '+lessonItems[i].length
 if(errors)label+=' — للمراجعة '+quizCount(errors)
 if(active&&!label)label='الدرس التالي'
 return `<button class="unitLine ${active?'here':''}" ${active?'aria-current="step"':''} onclick="lesson(${i})">
 <span class="num ${errors?'repeat':completed(i)?'done':''}">${num(i+1)}</span><span>${units[i][0]}${label?'<small>'+label+'</small>':''}</span></button>`
}
function reminder(){
 let days=Object.values(st.review).map(x=>x.next-day())
 if(!days.length)return ''
 let next=Math.max(st.lastDaily===day()?1:0,Math.min(...days))
 if(next>1)return ''
 return next?'بكرا عندك مراجعة قصيرة من اللي درسته.':'عندك مراجعة قصيرة لليوم.'
}
// The saved study location is independent of the full exam and short practice.
function studyChoice(){
 const i=st.lastLesson??st.reading?.i
 const trial=st.trials[st.latestQuiz]
 if(trial&&!trial.done&&!trial.deferred&&trial.key!=='daily')return ['كمّل اختبار الدرس',resumeTrial(trial)]
 if(Number.isInteger(i)&&place(i)&&!completed(i))return ['كمّل الدرس '+(i+1),'lesson('+i+')']
 const step=nextStep()
 if(step.id<0)return [step.label,step.fn]
 if(step.id===units.length)return step.fn.startsWith('revisionStep(')?[step.label,step.fn]:['افتح المراجعة','reviewHub()']
 return [step.label,step.fn]
}
function suggestMistakes(next){
 const t=st.trials[st.latestQuiz]
 return !next.session&&next.fn!=='mistakes()'&&typeof t?.key==='number'&&t.done&&t.items.filter(x=>st.wrong.includes(x.id)).length>=Math.ceil(t.items.length/2)
}
function homeActions(next){
 const main=btn(next.label+' ←',next.fn,'go')
 if(!next.session){
  const secondary=next.canPractice&&next.fn==='revisionIndex(true)'?btn('افتح الامتحانات','practice()','studyLink'):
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
 const dailyNotice=reminder()
 show(0,`<section class="hero"><div class="welcome">
 <small>${next.caption||(intro?'قبل الدرس الأول':finished?'بعد الدروس':lessonLocation(current))}</small>
 <h1>${next.title}</h1><p>${next.tip}</p>${homeActions(next)}</div>${landscape}</section>
 <section class="progressBox">
 <div class="row"><h2>كل الدروس</h2>
 <select class="planJump" aria-label="انتقل لموضوع" onchange="jumpPlan(this)">
 <option value="">انتقل لموضوع</option>
 ${map(phases,([a,b,t],i)=>`<option value="phase${i}">${t}</option>`)}
 <option value="lastReview">قبل الامتحان</option>
 </select></div>
 <b>خلصت ${num(count)} من ${units.length} درس</b>
 ${bar(count,units.length)}
 <small>${mem?'إذا سكّرت الصفحة ممكن يضيع تقدّمك.':'تقدّمك محفوظ على هالمتصفّح.'} ${dailyNotice}</small>
 ${st.upgraded?'<p class="moved">رتّبنا الدروس حسب الموضوع. إجاباتك محفوظة، وبعضها صار موزّع على دروس مختلفة. أنجزت '+st.done.length+' من '+all.length+' سؤال دراسي.</p>':''}
 </section>
 ${next.fn==='intro()'?'':`<button class="courseIntro" onclick="intro()">
 <span>${st.introDone?'✓ ':''}كيف تقرأ رسمة الطريق؟</span><b>افتح المقدّمة ${backIcon}</b></button>`}
 ${map(phases,([a,b,t],i)=>{
 const n=units.slice(a,b).filter((_,j)=>completed(a+j)).length
 return `<section class="phase" aria-labelledby="phase${i}">
 <h2 class="topicHeading" id="phase${i}" tabindex="-1"><span>${t}</span><small>${n===b-a?'✓ ':''}${n} من ${b-a}</small></h2>
 <div class="plan">${map(units.slice(a,b),(_,j)=>unit(a+j,current))}</div></section>`
 })}
 <h2 class="planFinish" id="finishTitle">المراجعة والامتحان</h2>
 <div class="plan" role="group" aria-labelledby="finishTitle">
 <button id="lastReview" class="unitLine" onclick="revisionIndex()"><span>ملخّص قبل الامتحان<small>راجع الشاخصات والأرقام والتفاصيل — ${st.revised.length} من ${finalSteps.length}</small></span></button>
 <button class="unitLine" onclick="practice()"><span>الامتحانات<small>تدريب أو امتحان تجريبي من 30 سؤال</small></span></button></div>
 <!--downloadbook-->`)
}
function jumpPlan(select){
 const el=$(select.value)
 if(!el)return
 select.value=''
 el.focus({preventScroll:true})
 el.scrollIntoView({block:'start'})
}
// Group review destinations by the learner's task. Only show activities that
// actually have questions due, keeping empty bookmark shelves easy to find.
function reviewLinks(links){
 return '<div class="plan reviewLinks">'+map(links,([label,path,hint,count])=>
  `<a class="unitLine" data-route href="#/${path}"><span>${label}${hint?'<small>'+hint+'</small>':''}</span>${count?'<b class="reviewCount">'+count+'</b>':''}</a>`)+'</div>'
}
function reviewHub(q=''){
 visit('review'+querySuffix(q),'المراجعة')
 const dailyOpen=st.trials.daily&&!st.trials.daily.done
 const pending=dailyOpen||dueToday().length
 const again=flagged().length
 const summary=st.revised.length?'راجعت '+st.revised.length+' من '+finalSteps.length:'الشاخصات والأرقام والمواقف في مكان واحد'
 const today=st.wrong.length?btn('راجع أخطائي ('+st.wrong.length+')','mistakes()','primary wide'):''
 const drill=pending?btn(dailyOpen?'كمّل مراجعة اليوم':'مراجعة اليوم ('+dueToday().length+')','daily()',today?'soft wide':'primary wide'):
   due().length?btn('راجع أسئلة إضافية ('+due().length+')','daily(true)','soft wide'):''
 show(1,`<div class="focus reviewHub"><h1>المراجعة</h1>
 <label class="searchLabel" for="reviewQuery">ابحث عن درس، شاخصة أو مصطلح</label>
 <input type="search" id="reviewQuery" aria-label="بحث في المراجعة" placeholder="مثلاً، الفرق بين الوقوف والتوقّف" oninput="reviewSearch(this.value);setFilter(this.value,'review')">
 <div id="reviewMatches"></div>
 <div id="reviewMenu">
 ${today||drill?'<div class="reviewTasks">'+today+drill+'</div>':''}
 <section><h2>محفوظاتي</h2>${reviewLinks([
  ['أسئلتي المحفوظة','review/saved','',savedIds().length],
  ['الشروحات المحفوظة','review/ideas','',savedIdeas().length]
 ])}</section>
 <section><h2>استعدّ للامتحان</h2>
 ${reviewLinks([
  ['ملخّص قبل الامتحان','review/final',summary],
  ['تدريب قصير','review/quick','أسئلة متنوّعة، شاخصات أو مفترقات'],
  ['افهم السؤال','compare/questions','كيف بتغيّر «لا يجوز» و«ما عدا» معنى السؤال؟']
 ])}
 ${again?btn('الأجزاء اللي علّمتها للمراجعة ('+again+')','revisionIndex(true)','wide flagged'):''}</section>
 <section><h2>مقارنات</h2>${reviewLinks([
  ['مصطلحات متشابهة','compare/words','الوقوف والتوقّف، التجاوز والعبور'],
  ['شاخصات متشابهة','compare/signs','شو الفرق بين الرسمتين؟'],
  ['السرعات والأرقام','compare/numbers','جداول المسافات والسرعات مع الرسومات'],
  ['الاستدارة لليسار','turns','4 رسومات بتوضّح من أيّ مسلك لأيّ مسلك']
 ])}</section>
 <section><h2>تصفّح حسب الموضوع</h2>${reviewLinks([
  ['المراجعة بالصور','scenes','رسومات الدروس والمواقف المتحرّكة'],
  ['المصطلحات','glossary'],
  ['الشاخصات','signs'],
  ['مراجعة إضافية','extra','مواقف من المنهاج'],
  ['المراجع','references','الكتب وامتحانات المدارس']
 ])}</section>
 </div></div>`)
 $('reviewQuery').value=q
 reviewSearch(q)
}
// Inline onclick resolves "all" to document.all before our question bank.
function junctionPractice(){
 start(all.slice(36,42),'رسومات المفترقات')
}
function quickPracticeHub(){
 visit('review/quick','تدريب قصير')
 const current=st.shortRun
 show(history.state?.fromExam?3:1,`<div class="focus shortPractice"><h1>تدريب قصير</h1>
 ${current?`<div class="card"><h2>${current.title}</h2><p>وصلت للسؤال ${current.pos+1} من ${current.items.length}</p>${btn('كمّل التدريب القصير','resume(true)','primary wide')}</div><h2>تدريب جديد</h2>`:''}
 <p>اختار موضوع لتبدأ. بعد كل سؤال بتشوف الجواب والسبب.</p>
 <div class="plan reviewLinks">
 ${btn('5 أسئلة متنوّعة','quick()','unitLine')}
 ${btn('10 أسئلة عن الشاخصات','testSigns(-1)','unitLine')}
 ${btn('6 أسئلة عن المفترقات','junctionPractice()','unitLine')}
 </div></div>`)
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
  section('الدروس',lessons,'',({x})=>`<a class="unitLine" href="#/${lessonPath(x.i,x.j)}" data-route><span>${x.q[1]}<small>الدرس ${x.i+1} — الشرح ${x.j+1}</small></span>←</a>`)+
  section('الشاخصات',found,'signs',x=>`<button class="unitLine" aria-haspopup="dialog" onclick="signZoom(${x.k})">${img(x.k)}<span>${x.name}</span>←</button>`)
  ||'<p role="status">ما لقينا نتيجة. جرّب كلمة واحدة مثل «وقوف» أو «مفترق».</p>'
}
