// A bookmark belongs to a bank question, not an attempt. Keep only IDs,
// plus the three sign distractors when choices were generated on demand.
function savedIds(){return st.bookmarks||[]}
function isSaved(id){return savedIds().includes(id)}
function savedItem(id){
 const x=fromId(id),choices=st.signOptions?.[id]
 if(x.i===-1&&choices?.length===3&&choices.every(k=>signs[k-1]?.c===signs[x.q[0]-1].c)){
  const names=choices.map(k=>signs[k-1].name)
  if(new Set([x.q[4],...names]).size===4)x.q.splice(5,3,...names)
 }
 return x
}
const bookmarkIcon='<svg width="18" height="20" viewBox="0 0 18 22" aria-hidden="true"><path d="M2 2H16V20L9 15 2 20Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
function bookmarkButton(id){
 const active=isSaved(id)
 return `<button type="button" class="saveQuestion" aria-pressed="${active}" data-bookmark="${id}" onclick="toggleBookmark(this)">${bookmarkIcon}<span>${active?'إلغاء الحفظ':'احفظ السؤال'}</span></button>`
}
function toggleBookmark(el){
 const id=Number(el.dataset.bookmark),adding=!isSaved(id)
 if(adding){
  st.bookmarks=[id,...savedIds()]
  const sign=run?.items.find(x=>x.id===id&&x.i===-1)
  if(sign){
   st.signOptions??={}
   st.signOptions[id]=sign.q.slice(5).map(name=>signs.find(s=>s.c===signs[sign.q[0]-1].c&&s.name===name)?.k)
  }
 }else{
  st.bookmarks=savedIds().filter(n=>n!==id)
  if(st.signOptions)delete st.signOptions[id]
 }
 save()
 for(const control of document.querySelectorAll('[data-bookmark="'+id+'"]')){
  control.setAttribute('aria-pressed',String(adding))
  control.querySelector('span').textContent=adding?'إلغاء الحفظ':'احفظ السؤال'
 }
 if($('savedAccess'))$('savedAccess').innerHTML=savedAccess()
 if($('savedTotal'))$('savedTotal').textContent=savedIds().length
 if($('saveNotice'))$('saveNotice').textContent=adding?'انحفظ في «المراجعة» ← «أسئلتي المحفوظة».':'انشال من أسئلتي المحفوظة.'
 if($('savedActions'))$('savedActions').innerHTML=savedActions()
 const card=el.closest('.savedList .storedItem')
 if(card){
  card.classList.toggle('removed',!adding)
  card.querySelector('small').textContent=adding?'سؤال محفوظ':'انشال من القائمة'
  el.querySelector('span').textContent=adding?'إلغاء الحفظ':'تراجع عن الإزالة'
 }
}
function savedAccess(){
 return savedIds().length?`<a href="#/review/saved" data-route>أسئلتي المحفوظة (${savedIds().length}) ←</a>`:''
}
function savedActions(){
 const n=savedIds().length
 if(!n)return '<p>وقت تحلّ سؤال وبدّك ترجعله، اضغط «احفظ السؤال». بتلاقيه هون حتى لو جاوبته صح.</p>'+btn('ارجع للمراجعة','reviewHub()','textAction')
 return btn('حلّ أسئلتي المحفوظة ('+Math.min(n,5)+') ←','savedDrill()','primary wide')+
 (n>5?'<small>كل جولة فيها 5 أسئلة. وبتقدر تختار أي سؤال من القائمة.</small>':'')
}
function savedBatch(){
 const ids=savedIds(),i=ids.indexOf(st.lastSavedId)+1
 return ids.slice(i).concat(ids.slice(0,i)).slice(0,5).map(savedItem)
}
function savedDrill(id){
 const items=id!=null?[savedItem(id)]:savedBatch()
 if(items.length)start(items,'أسئلتي المحفوظة')
}
function saveRow(x,i,inResult=false){
 return `<article class="card storedItem"><div class="row"><small>السؤال ${i+1}</small>${bookmarkButton(x.id)}</div>
 ${questionArt(x)}<b>${x.q[3]}</b>
 ${inResult?'':btn('حلّ هالسؤال ←','savedDrill('+x.id+')','textAction')}
 </article>`
}
function savedPage(){
 visit('review/saved','أسئلتي المحفوظة')
 show(1,`<div class="focus"><h1>أسئلتي المحفوظة (<span id="savedTotal">${savedIds().length}</span>)</h1>
 <p>بتضلّ محفوظة بهالمتصفّح حتى لو جاوبت صح. اضغط «إزالة» لما تخلص منها.</p>
 <div id="savedActions">${savedActions()}</div>
 <div id="saveNotice" role="status"></div>
 <div class="savedList">${map(savedIds(),(id,i)=>saveRow(savedItem(id),i))}</div></div>`)
}
function listAttempt(button){
 const view=$('attemptItems')
 view.hidden=!view.hidden
 button.setAttribute('aria-expanded',String(!view.hidden))
 button.textContent=view.hidden?'اعرض كل أسئلة المحاولة':'إخفاء أسئلة المحاولة'
 if(!view.hidden&&!view.children.length)view.innerHTML=map(run.items,(x,i)=>saveRow(x,i,true))
}

// Lesson ideas live independently of saved questions, scores and review dates.
function savedIdeas(){
 return [...new Set(st.ideaKeys||[])].map(k=>ideaByKey.get(k)).filter(Boolean)
}
function ideaButton(key,onShelf){
 const active=st.ideaKeys?.includes(key)||false
 const text=onShelf?'إزالة':active?'محفوظة':'احفظ الفكرة'
 return `<button type="button" class="saveIdea" data-idea="${key}" aria-pressed="${active}" onclick="toggleIdea(this)">${bookmarkIcon}<span>${text}</span></button>`
}
function syncIdeaButtons(){
 for(const b of document.querySelectorAll('.saveIdea')){
  const key=b.dataset.idea,active=st.ideaKeys?.includes(key)||false
  const row=b.closest('.ideaEntry')
  const action=active?'إزالة من المحفوظات':'احفظ الفكرة'
  b.setAttribute('aria-pressed',String(active))
  b.setAttribute('aria-label',action+' — '+ideaByKey.get(key).title)
  b.title=action
  b.querySelector('span').textContent=row?'إزالة':active?'محفوظة':'احفظ الفكرة'
 }
}
let ideaMessageTimer
function toggleIdea(b){
 const key=b.dataset.idea,keys=st.ideaKeys||[]
 const row=b.closest('.ideaEntry'),adding=!keys.includes(key)
 if(row){
  // Preserve visual order when undoing multiple removals.
  row.classList.toggle('removedIdea',!adding)
  st.ideaKeys=[...row.parentElement.querySelectorAll('.ideaEntry:not(.removedIdea) .saveIdea')].map(el=>el.dataset.idea)
 }else st.ideaKeys=adding?[key,...keys]:keys.filter(k=>k!==key)
 save()
 syncIdeaButtons()
 if(row){
  if(!adding&&row.contains(playing?.card||null))haltDrive()
  row.querySelector(adding?'.saveIdea':'.undoIdea').focus({preventScroll:true})
  const count=st.ideaKeys.length
  $('ideaCount').textContent=count
  $('emptyIdeas').hidden=count>0
  $('ideaMenu').innerHTML=ideaOptions()
  $('ideaMenu').hidden=count<2
  return
 }
 const message=$('ideaNotice')
 if(!message)return
 clearTimeout(ideaMessageTimer)
 message.textContent=adding?(mem?'انحفظت مؤقّتًا لحدّ ما تسكّر الصفحة.':'انحفظت في «المراجعة» ← «أفكاري المحفوظة»'):'انشالت من أفكاري المحفوظة'
 ideaMessageTimer=setTimeout(()=>message.textContent='',3000)
}
function ideaOptions(){
 return '<option value="">اختار فكرة</option>'+map(savedIdeas(),x=>`<option value="${x.key}">درس ${x.i+1} — ${x.title}</option>`)
}
function ideaJumpMenu(){
 return `<select id="ideaMenu" ${savedIdeas().length<2?'hidden':''} aria-label="انتقل لفكرة محفوظة" onchange="if(this.value){$('entry-'+this.value).scrollIntoView();this.value=''}">${ideaOptions()}</select>`
}
function ideasPage(){
 visit('review/ideas','أفكاري المحفوظة')
 const ideas=savedIdeas()
 show(1,`<div class="focus learn readingLesson ideaShelf">
 <h1>أفكاري المحفوظة (<span id="ideaCount">${ideas.length}</span>)</h1>
 <div id="emptyIdeas" ${ideas.length?'hidden':''}><p>لسّه ما حفظت أيّ فكرة. اضغط «احفظ الفكرة» جنب عنوانها بالدرس، وبتلاقيها هون مع الرسم والشرح.</p>
 <a data-route href="#/" class="lessonLink">افتح خطّة الدراسة ←</a></div>
 <div class="ideaEntries">${map(ideas,({i,j,title,key})=>`<section class="ideaEntry" id="entry-${key}">
 <div class="undoBar"><span>انشالت «${title}»</span><button type="button" class="undoIdea soft" data-idea="${key}" onclick="toggleIdea(this)">تراجع</button></div>
 <a class="ideaLesson" href="#/${lessonPath(i,0)}" data-route>الدرس ${i+1} — ${units[i][0]} ←</a>
 ${readingCard(i,j,true)}</section>`)}</div></div>`)
 diagramSizes(document.querySelector('.ideaShelf'))
 syncIdeaButtons()
}
