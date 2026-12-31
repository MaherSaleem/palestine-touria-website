function feedbackTitle(a,answer){
 return a?'<div class="feedback"><b class="missed">إجابتك غير صحيحة</b><b class="solution">الجواب الصحيح — '+answer+'</b></div>':'<b>صح!</b><br>'
}
function answerExplanation(x,a){
 const pair=signContrast(x,a)
 return pair?'<b class="missed">إجابتك غير صحيحة</b>'+pair:
  x.i===-1&&!a?'<b>صح!</b> '+signClues[+x.q[0]]+' — '+highlight(x.q[4]):
  feedbackTitle(a,x.q[4])+highlight(x.q[2])
}
function pickFeedback(x,a){
 return `<div id="pickFeedback" tabindex="-1" class="${a?'note':'good'}">${answerExplanation(x,a)}</div>`
}
function questionNumbers(current){
 const {ans,guided,checked={},exam}=run
 return map(ans,(answer,i)=>{
  const active=i===current
  let state=answer===null?'':exam?'answered':'soft'
  let label=answer===null?'لم تُجب بعد':'تمّت الإجابة',mark=''
  if(guided&&checked[i]&&answer!==null){
   const right=answer===0
   state=right?'numberRight':'numberWrong'
   label=right?'إجابة صحيحة':'إجابة خاطئة'
   mark=`<svg aria-hidden="true" viewBox="0 0 16 16"><path d="${right?'M2 8l4 4 8-9':'M3 3l10 10M13 3L3 13'}"/></svg>`
  }
  if(active&&!guided)state=exam?'here':'primary'
  if(active&&guided)state+=' here'
  return `<button class="${state}" onclick="page(${i})" aria-label="السؤال ${i+1}، ${label}"${active?' aria-current="step"':''}>${num(i+1)}${mark}</button>`
 })
}
function timeLeft(end){
 const s=Math.max(0,Math.ceil((end-Date.now())/1000))
 return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
}
// Keep the exam clock running when the learner opens another part of the course.
let awayTimer
function renderTimerNotice(){
 clearInterval(awayTimer)
 $('timerNotice')?.remove()
 const pending=st.open
 if(!pending?.end||document.querySelector('.classic'))return
 const homeLabel=document.querySelector('.welcome > small')
 const notice=document.createElement(homeLabel?'span':'div')
 notice.id='timerNotice'
 const counter='ضلّ <bdi dir="ltr" id="awayClock" role="timer"></bdi> لحدّ التسليم التلقائي. إذا جبت أقلّ من 28 بترجع سلسلة الجاهزية للصفر.'
 if(homeLabel){
  notice.innerHTML=' — '+counter
  homeLabel.append(notice)
 }else{
  notice.className='timerNotice note'
  notice.innerHTML='<strong>المؤقّت شغّال حتى لو طلعت.</strong> '+(pending.model?modelLabel(pending.model)+' — ':'')+' '+counter+' '+btn('ارجع للامتحان','resume()',document.querySelector('.examSetup')?'primary':'textAction')
  $('main').before(notice)
 }
 function refresh(){
  if(st.open?.uid!==pending.uid)return renderTimerNotice()
  if(!expirePending()){
   $('awayClock').textContent=timeLeft(st.open.end)
   return
  }
  clearInterval(awayTimer)
  const y=scrollY
  if(homeLabel)home()
  else if(document.querySelector('.modelPage'))modelList()
  else if(document.querySelector('.examSetup')){
   const guided=$('instant').checked,limit=$('limit').value
   practice(+document.querySelector('.examSetup').dataset.model)
   $('limit').value=limit
   document.querySelector('input[name="mode"][value="'+(guided?'guided':'exam')+'"]').checked=true
   setupMode(guided)
  }else{
   notice.innerHTML='انتهى وقت المحاكاة. '+btn('شوف النتيجة','review(0)','soft')
   const button=document.querySelector('#reviewMenu button[onclick="resume()"]')
   if(button)button.outerHTML=btn('انتهى الوقت — شوف النتيجة','review(0)','primary wide')
  }
  scrollTo(0,y)
 }
 awayTimer=setInterval(refresh,500)
 refresh()
}
function submitEarly(){
 if(!run?.exam||run.guided||run.n!==undefined)return
 if(run.end&&run.end<=Date.now())return finish()
 const blank=run.ans.filter(v=>v===null).length
 const accepted=confirm('ضلّ '+blank+' من 30 بدون إجابة. كل سؤال فاضي علامته صفر وما بنضيفه لأخطائك. النتيجة بتنحسب للجاهزية، وإذا كانت أقل من 28 بترجع السلسلة للصفر. بدك تسلّم هلّأ؟')
 if(accepted||run.end&&run.end<=Date.now())finish()
}
function classic(p){
let {items,ans,orders,guided,checked={}}=run,x=items[p],a=ans[p],filled=ans.filter(k=>k!==null).length,locked=checked[p]
show(3,`<div class="row examHead"><b>${run.model?modelLabel(run.model)+(guided?' — تدريب':''):(guided?'اختبار مع تصحيح فوري':'محاكاة الخصوصي')} — ${num(p+1)} من 30</b><span id="clock" dir="ltr" role="timer" aria-label="الوقت المتبقّي"></span><button class="gridJump soft" onclick="jumpQuestions()" aria-controls="questionGrid">الأسئلة ↓</button></div>
${run.end?'<small class="timeRule">المؤقّت مستمرّ لو طلعت. بانتهاء الوقت بنسلّم تلقائيًا، وأقلّ من 28 برجع سلسلة الجاهزية للصفر.</small>':''}
<div class="classic"><div><div class="saveLine">${bookmarkButton(x.id)}<small id="saveNotice" role="status">بتلاقيه بالمراجعة حتى لو جاوبت صح.</small></div><div class="sheet">${questionArt(x)}<h3 class="read">${x.q[3]}</h3>
${map(orders[p],(k,h)=>`<button class="option read ${locked&&!k?'yes':a===k?locked?'bad':'chosen':''}" aria-pressed="${a===k}" ${locked?'disabled':''} onclick="selectAnswer(${k})"><b>${locked&&!k?'✓':locked&&a===k?'✕':'أبجد'[h]}</b>${x.q[4+k]}</button>`)}</div>
${locked?pickFeedback(x,a):guided?'<small>اختار جواب واحد. بتشوف التصحيح فورًا وما بتقدر تغيّره.</small>':'<small>اختيارك بالأزرق. بتقدر تغيّره قبل التسليم.</small>'}
<div class="strip">${p?btn('السابق','page('+(p-1)+')'):'<button disabled>السابق</button>'}
${filled===30?btn('سلّم الإجابات','finish()','primary wide'):p<29?btn('التالي','page('+(p+1)+')','primary'):btn('سؤال متروك ('+(30-filled)+')','page('+ans.indexOf(null)+')','primary')}</div></div>
<aside><div class="row"><small>أجبت ${num(filled)} من 30</small><b>${num(Math.round(filled/30*100))}%</b></div>${bar(filled,30)}
${guided?'<small>هذا التدريب خارج سلسلة الجاهزية.</small>':`<label><input type="checkbox" ${run.auto?'checked':''} onchange="run.auto=this.checked;save()"> انتقال تلقائي</label>`}
<div id="questionGrid" class="numbers${guided?' instantNumbers':''}" role="group" aria-label="اختَر رقم السؤال" dir="ltr">${questionNumbers(p)}</div>
${!guided&&filled<30?btn('سلّم الآن — بدون جواب ('+(30-filled)+')','submitEarly()','earlySubmit soft wide'):''}</aside></div>`)
if(run.end){timer=setInterval(tick,500);tick()}}
function jumpQuestions(){
 const current=document.querySelector('.numbers .here')
 current.focus({preventScroll:true})
 document.querySelector('.classic aside').scrollIntoView({block:'start'})
}
const focusCounts=__TOPICS__
function frequency(id){
let v=focusCounts[id];if(!v)return ''
let [name,a,j]=v,n=a+j
return `<details open><summary>${name} — ${n>=10?'متكرّرة كثير':n>=5?'متكرّرة':'وردت بالنماذج'} — ${num(n)} من 40</summary>لقينا كلمات الفكرة في ${num(a)} من 23 نموذج بالأهلية و${num(j)} من 17 بالجوهري. بنعدّ كل نموذج مرّة وحدة حتى لو الفكرة تكرّرت فيه. ممكن ما تنحسب إذا ظهرت بصورة أو بكلمات مختلفة. هاد العدد للتدريب وما بضمن شو رح ييجي بالفحص.</details>`}
