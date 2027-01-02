// Published sequences use permanent question IDs. Keep existing rows unchanged
// when adding questions so a shared model and its scores remain comparable.
const modelBank=__MODELS__
const modelLabel=n=>'نموذج '+n
function fixedItems(n){
 return modelBank[n-1].map(id=>{
  if(id<all.length)return all[id]
  // Keep distractors identical between attempts. Only the option positions
  // are shuffled by start(), exactly as for a regular exam.
  const k=id-all.length+1
  return signItem(k,group=>group.sort((a,b)=>((a.k*53+k*13)%149)-((b.k*53+k*13)%149)))
 })
}
// Route history holds setup choices only. A real attempt starts solely on launch.
function examShortcut(path,label,icon){
 return `<a data-route href="#/${path}"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${icon}"/></svg>${label}</a>`
}
function modelList(){practice(0,true)}
function practice(model=0,fixed=!!model){
 expirePending()
 const path=model?'exam/models/'+model:fixed?'exam/models':'exam'
 // On Back, keep the chosen questions when switching between guided and mock.
 const setup=document.querySelector('.examSetup')
 if(restoring&&setup?.originPath===path)history.replaceState({...history.state,examDraft:setup.draft},'')
 visit(path,model?modelLabel(model):'الامتحانات')
 const x=st.open,expired=st.expired&&st.history[0]?.uid===st.expired
 const resumeBlock=x&&!x.end?`<div class="note"><b>${x.model?modelLabel(x.model):'أسئلة عشوائية'}</b>
  <small>جاوبت على ${x.ans.filter(a=>a!==null).length} من 30</small>
  ${btn(x.guided?'كمّل التدريب':'كمّل الامتحان','resume()','primary wide')}</div>`:''
 show(3,`<div class="focus practiceMenu examStart" data-model="${model}" data-fixed="${fixed}">
 ${expired?'<div class="note">انتهى الوقت. '+btn('شوف النتيجة','review(0)','primary wide')+'</div>':''}
 ${resumeBlock}
 <div class="card examPanel"><small>1 من 2 · 30 سؤال${model?' · '+modelLabel(model):fixed?' · نموذج ثابت':''}</small>
 <h1>${x?'كيف بدّك تحلّ المحاولة الجديدة؟':'كيف بدّك تحلّ؟'}</h1>
 <button class="examChoice" id="instant" onclick="chooseExam(true)"><b>تدريب</b><small>بعد كل سؤال بتشوف الجواب والشرح. ما بتقدر تغيّر إجابتك.</small></button>
 <button class="examChoice" id="mock" onclick="chooseExam(false)"><b>امتحان تجريبي</b><small>بتقدر تغيّر إجاباتك، والتصحيح بعد التسليم.</small></button></div>
 <div class="examExtras">
 ${examShortcut('review/quick','تدريب قصير','M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4')}
 ${st.history.length?examShortcut('exam/history','نتائج الامتحانات','M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2'):''}</div></div>`)
}
function chooseExam(guided){
 const {model,fixed}=document.querySelector('.examStart').dataset
 examSetup(guided,history.state?.examDraft||{model:+model,source:fixed==='true'?'fixed':''},parseRoute(location.hash)[0])
}
function examSetup(guided,draft={},originPath=''){
 expirePending()
 const model=modelBank[draft.model-1]?Number(draft.model):0
 const path='exam/setup/'+(guided?'guided':'mock')
 visit(path,'اختيار الأسئلة',false,{originPath,examDraft:draft})
 show(3,`<div class="focus practiceMenu">
 ${backButton('تغيير طريقة الحلّ','backToExamMode()')}
 <div class="card examPanel examSetup" data-guided="${guided}">
 <small>2 من 2 · ${guided?'تدريب':'امتحان تجريبي'}</small>
 <h1 tabindex="-1">أي أسئلة بدّك؟</h1>
 <fieldset><legend class="examLabel">مصدر الأسئلة</legend>
 <label><input id="random" type="radio" name="source" onchange="updateExamSetup()" ${draft.source==='random'?'checked':''}><span>اختارلي أسئلة عشوائية<small>30 سؤال من مواضيع مختلفة.</small></span></label>
 <label><input id="fixed" type="radio" name="source" onchange="updateExamSetup()" aria-controls="modelPicker" ${draft.source==='fixed'?'checked':''}><span>بدي أختار نموذج<small>لكل نموذج نفس الأسئلة كل مرّة.</small></span></label></fieldset>
 <div id="modelPicker" hidden><h2 id="numberTitle">اختار رقم النموذج</h2>
 <div class="modelPickerGrid" role="group" aria-labelledby="numberTitle">
 ${map(modelBank,(_,i)=>`<button aria-label="نموذج ${i+1}" aria-pressed="${model===i+1}" onclick="pickModel(this)" value="${i+1}">${i+1}</button>`)}
 </div><div id="previousModel"></div></div>
 ${guided?'':`<div class="row" id="timeBox"><label for="limit">الوقت</label><select id="limit" onchange="updateExamSetup()"><option value="0">بدون مؤقّت</option><option value="30" ${draft.time===30?'selected':''}>30 دقيقة</option><option value="40" ${draft.time===40?'selected':''}>40 دقيقة</option></select></div>
 <small id="timerHint" hidden>المؤقّت بضلّه شغّال حتى لو طلعت. بنسلّم تلقائيًا لما يخلص الوقت، وكل سؤال فاضي علامته صفر وما بنضيفه لأخطائك.</small>`}
 <div id="examSummary" role="status"></div>
 <button id="launch" class="primary wide" disabled onclick="launchExam()"></button>
 </div></div>`)
 document.querySelector('.examSetup').originPath=history.state?.originPath
 updateExamSetup()
 document.querySelector('.examSetup h1').focus({preventScroll:true})
}
function pickModel(button){
 for(const item of button.parentElement.children)item.setAttribute('aria-pressed',String(item===button))
 updateExamSetup()
}
function updateExamSetup(){
 const guided=document.querySelector('.examSetup').dataset.guided==='true'
 const fixed=$('fixed').checked,source=fixed?'fixed':$('random').checked?'random':''
 const model=Number(document.querySelector('#modelPicker [aria-pressed="true"]')?.value||0)
 const time=Number($('limit')?.value??history.state?.examDraft?.time??0),valid=source==='random'||fixed&&model>0
 const previous=st.modelStats?.[model]?.[guided?'guided':'mock']
 $('modelPicker').hidden=!fixed
 $('previousModel').innerHTML=previous?`<small>آخر علامة ${previous.last} من 30 · أفضل علامة ${previous.best} من 30</small>`:''
 if(!guided)$('timerHint').hidden=!time
 $('examSummary').textContent=valid?(fixed?modelLabel(model):'أسئلة عشوائية')+' · 30 سؤال · '+(guided?'تصحيح بعد كل سؤال':'تصحيح بعد التسليم · '+(time?time+' دقيقة':'بدون مؤقّت')):''
 $('launch').disabled=!valid
 $('launch').textContent=(guided?'ابدأ التدريب':'ابدأ الامتحان')+(fixed&&model?' بنموذج '+model:'')
 const examDraft={source,model,time}
 document.querySelector('.examSetup').draft=examDraft
 history.replaceState({...history.state,examDraft},'')
}
function backToExamMode(){
 if(history.state?.originPath)return history.back()
 visit('exam','الامتحانات',true,{examDraft:history.state?.examDraft})
 practice()
}
function launchExam(){
 const {source,time,model}=history.state.examDraft
 if(source!=='random'&&!(source==='fixed'&&modelBank[model-1]))return
 const guided=document.querySelector('.examSetup').dataset.guided==='true'
 exam(guided?0:time,guided,source==='fixed'?model:0)
}
function submissionInfo(x){
 const how=x.expired?'انتهى الوقت':x.ans.includes(null)?'تسليم مبكّر':''
 return [x.date,x.time&&'<bdi dir="ltr">'+x.time+'</bdi>',how].filter(Boolean).join(' — ')
}
function examHistory(){
 expirePending()
 visit('exam/history','نتائج الامتحانات')
 show(3,`<div class="focus practiceMenu">${backButton('رجوع للامتحانات','practice()')}
 <h1>نتائج الامتحانات</h1>
 ${st.history.length?`<p>آخر ${st.history.length===1?'امتحان تجريبي':'امتحانات تجريبية'}. اختار النتيجة عشان تراجع إجاباتك.</p>
 <div class="examLog">${map(st.history,(x,i)=>`<button class="modelReview" onclick="review(${i})"><span>${x.model?modelLabel(x.model):'أسئلة عشوائية'}<small>${submissionInfo(x)}</small></span><b>${x.n} من 30</b></button>`)}</div>`:'<p>أوّل ما تسلّم امتحان تجريبي، بتلاقي نتيجتك هون.</p>'}</div>`)
}
function modelResultLink(x){
 return x.model?`<div class="modelResult"><a data-route href="#/exam/models/${x.model}">أعِد نموذج ${x.model}</a></div>`:''
}
// Carry forward just the last five distinct successes. The six detailed
// history entries can rotate out without losing older progress or bookmarks.
function readyIds(){
 const recent=st.history[0]?.readyIds
 if(recent)return recent
 const prior=[]
 for(const h of st.history){
  if(h.n<28)break
  prior.push('old'+prior.length)
 }
 return prior.slice(0,5)
}
function recordModel(x){
 if(x.model){
  st.modelStats??={}
  const data=st.modelStats[x.model]??={},mode=x.guided?'guided':'mock'
  data[mode]={last:x.n,best:Math.max(x.n,data[mode]?.best??0)}
 }
 if(x.guided)return
 const prior=readyIds(),key=x.model?'model'+x.model:x.uid
 x.repeated=x.n>=28&&prior.includes(key)
 x.readyIds=x.n<28?[]:x.repeated?prior:[key,...prior].slice(0,5)
}
function correctionTarget(y){
 const shape=y.i<0?shapeFor(+y.q[0]):null
 return shape?{path:'signs/'+shape.slug,title:shape.name}:{path:lessonPath(y.i,y.j),title:units[y.i][1][y.j][0]}
}
function correctionLink(y){
 const {path,title}=correctionTarget(y)
 return `<a data-route class="switchModel" href="#/${path}">راجع ${y.i<0?'مجموعة الشاخصات':'الشرح'} — ${title} ←</a>`
}
function specificReview(errors){
 if(!errors.length)return ''
 const groups=new Map()
 for(const y of errors){
  const {path,title}=correctionTarget(y)
  if(!groups.has(path))groups.set(path,{path,title,n:0})
  groups.get(path).n++
 }
 const rows=[...groups.values()].sort((a,b)=>b.n-a.n)
 return `<div class="fixLinks"><h3>من وين تبدأ المراجعة؟</h3>${map(rows.slice(0,3),r=>`<a data-route href="#/${r.path}">${r.title}${r.n>1?' ('+r.n+')':''} ←</a>`)} </div>`
}
