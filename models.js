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
function examModes(selected){
 return `<div class="examModes">
 <a data-route href="#/exam" ${!selected?'aria-current="page"':''}>امتحان عشوائي</a>
 <a data-route href="#/exam/models" ${selected?'aria-current="page"':''}>نماذج مرقّمة (${modelBank.length})</a></div>`
}
function modelInfo(n){
 const data=st.modelStats?.[n]
 if(!data)return '<small>ما حلّيته بعد</small>'
 return map(['mock','guided'],mode=>{
  const r=data[mode]
  return r?`<small>${mode==='mock'?'محاكاة':'تصحيح فوري'} — آخر علامة <b>${r.last}</b>، أفضل علامة <b>${r.best}</b> من 30</small>`:''
 })
}
function submissionInfo(x){
 const how=x.expired?'انتهى الوقت':x.ans.includes(null)?'تسليم مبكّر':''
 return [x.date,x.time&&'<bdi dir="ltr">'+x.time+'</bdi>',how].filter(Boolean).join(' — ')
}
function modelList(){
 expirePending()
 visit('exam/models','النماذج المرقّمة')
 const count=modelBank.filter((_,i)=>st.modelStats?.[i+1]?.mock).length
 show(3,`<div class="focus modelPage"><h1>الامتحانات</h1>${examModes(true)}
 <p>ابدأ بنموذج 1 أو اختار أي رقم. كل نموذج فيه 30 سؤال ثابت، وترتيب الخيارات بتغيّر بكل محاولة.</p>
 <small>هاي نماذج تدريبية من بنك الموقع. بتقدر ترجع لأي نموذج بنفس رقمه.</small>
 ${st.expired&&st.history[0]?.uid===st.expired?'<div class="note">انتهى الوقت. '+btn('شوف النتيجة','review(0)','primary')+'</div>':''}
 ${st.open&&!st.open.end?btn('كمّل '+(st.open.model?modelLabel(st.open.model):'الامتحان العشوائي')+' ←','resume()','primary wide'):''}
 <div class="modelCount"><b>نماذج جرّبتها بالمحاكاة</b><b>${count} من ${modelBank.length}</b></div>${bar(count,modelBank.length)}
 <div class="modelRows">${map(modelBank,(_,index)=>{
  const n=index+1,score=st.modelStats?.[n]?.mock?.last,current=st.open?.model===n
  const status=current?'كمّل ←':score==null?'اختار ←':score>=25?'✓ نجحت':'أعِد النموذج'
  const body=`<span><b>${modelLabel(n)}</b>${modelInfo(n)}</span><span class="modelStatus ${current||score==null?'':score>=25?'pass':'again'}">${status}</span>`
  const recent=st.history.findIndex(h=>h.model===n)
  const historyLink=recent>=0?btn('راجع آخر محاكاة','review('+recent+')','modelReview'):''
  const row=current?`<button class="modelRow activeModel" onclick="resume()">${body}</button>`:`<a class="modelRow" data-route href="#/exam/models/${n}">${body}</a>`
  return '<div>'+row+historyLink+'</div>'
 })}</div>
 <a data-route class="soft wide" href="#/exam">اختار امتحان عشوائي ←</a></div>`)
}
function modelResultLink(x){
 if(!x.exam)return ''
 const ready=!x.guided&&streak()===5
 const next=x.model&&modelBank.map((_,i)=>(x.model+i)%modelBank.length+1).find(n=>n!==x.model&&!st.modelStats?.[n]?.mock)
 const fresh=ready?'<a class="newForm" href="https://al-shawa.ps/Quiz/PrivateTest" target="_blank" rel="noopener">جرّب امتحان من مدرسة الشوّا ↗</a>':
  x.model&&!x.guided&&x.n>=28?next?`<a class="newForm" data-route href="#/exam/models/${next}">جرّب نموذج ${next} ←</a>`:'<a class="newForm" data-route href="#/exam">اختار امتحان عشوائي ←</a>':''
 if(!fresh&&!x.model)return ''
 return `<div class="modelResult">
 ${ready?'<small>وصلت لهدف الجاهزية. جرّب أسئلة بصياغة مختلفة وشوف إذا بتقدر تشرح السبب.</small>':x.repeated?'<small>الإعادة بتفيدك تثبّت اللي تعلّمته. هالنموذج محسوب بالسلسلة، وبتزيدها بنموذج مختلف.</small>':''}
 ${fresh}${x.model?`<a data-route href="#/exam/models/${x.model}">أعِد نموذج ${x.model}</a>`:''}</div>`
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
 return `<a data-route class="switchModel" href="#/${path}">راجع ${y.i<0?'مجموعة الشاخصات':'الفكرة'} — ${title} ←</a>`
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
