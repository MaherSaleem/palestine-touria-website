// Fragment URLs work on static hosting and in the single offline HTML file.
const siteTitle=document.title, tabRoutes=['','signs','review','exam']
const sections=['numbers','words','signs','questions']
const lessonPath=(i,j)=>'study/'+(i+1)+'/'+(j+1)
const querySuffix=s=>s?'?q='+encodeURIComponent(s):''
let restoring=false,replaceNext=false,renderedHash=null
function visit(path,title,replace=false,state={}){
 document.title=title?title+' — '+siteTitle:siteTitle
 if(restoring)return
 let hash=path?'#/'+path:'',url=hash||location.href.split('#')[0]
 replace=replace||replaceNext
 replaceNext=false
 if(hash!==location.hash||replace){
  try{
   if(!replace)history.replaceState({...history.state,y:scrollY},'')
   history[replace?'replaceState':'pushState'](state,'',url)
  }catch{location.hash=hash}
 }
 renderedHash=location.hash
}
function setFilter(s,path=location.hash.split('?')[0].slice(2)){
 visit(path+querySuffix(s),document.title.split(' — ')[0],true,{...history.state,y:0})
}
function parseRoute(hash){
 let [path,q]=hash.slice(2).split('?')
 return [path,new URLSearchParams(q).get('q')||'']
}
function startAtlas(path,q){
 if(path==='signs')return atlas(-1,q)
 let g=shapes.find(x=>'signs/'+x.slug===path)
 if(g)return atlas(g.slug,q)
 let m=path.match(/^signs\/category\/([1-7])$/)
 if(m)return atlas(+m[1]-1,q)
 return atlas()
}
function dispatch(path,q,h){
 let routes=new Map([
  ['',home],['review',()=>reviewHub(q)],['review/quick',quickPracticeHub],['scenes',()=>pictureIndex(q)],['review/saved',savedPage],['review/ideas',ideasPage],['review/final',revisionIndex],['review/final/again',()=>revisionIndex(true)],['intro',intro],['glossary',()=>dictionary(!!h.from,q)],['signs/compare',compareSigns],
  ['exam',practice],['exam/models',modelList],['exam/history',examHistory],
  ['exam/setup/guided',()=>examSetup(true,h.examDraft)],['exam/setup/mock',()=>examSetup(false,h.examDraft)],['references',refs],['references/frequency',()=>refs(true)],['turns',turns],
  ['numbers',digits],['extra',detailsPage],['compare',comparePage],['exam/mistakes',()=>{if(st.wrong.length||st.shortRun?.reviewing){redirect('review');return reviewHub()}mistakes()}]
 ])
 if(routes.has(path))return routes.get(path)()
 const model=path.match(/^exam\/models\/([1-9]\d?)$/)
 if(model&&modelBank[+model[1]-1])return practice(+model[1])
 if(path.startsWith('exam/models/')){redirect('exam/models');return modelList()}
 let part=path.match(/^review\/final\/([1-9]\d?)(\/again)?$/)
 if(part&&finalSteps[+part[1]-1])return revisionStep(+part[1]-1,!!part[2])
 let group=path.match(/^glossary\/([1-9]|10)$/)
 if(group)return dictionary(!!h.from,q,+group[1])
 let m=path.match(/^(lessons|study)\/([1-9]\d?)(?:\/([1-9]\d?|done)(\/quiz)?)?$/)
 if(m){
  const old=m[1]==='lessons',k=+m[2]-1,slot=(+m[3]||1)-1
  if(old&&(m[3]==='done'||m[4])&&st.trials['old'+k])return showTestRoute('old'+k)
  let x=old&&slot<6?itemOf(k,slot):null
  const i=old?x?.i:k,j=old?x?.j:slot
  if(units[i]?.[1][j]){
   if(old)redirect(lessonPath(i,j))
   if(!old&&(m[3]==='done'||m[4]))return showTestRoute(i,j)
   return lesson(i,j,old?0:h.offset||0)
  }
 }
 if(path==='review/today'||path==='review/today/done'){
  let t=st.trials.daily
  if(t?.done){redirect('review/today/done');return studyResult(t)}
  return showTestRoute('daily')
 }
 if(path.startsWith('compare/')&&sections.includes(path.slice(8))){
  return comparePage(sections.indexOf(path.slice(8)))
 }
 if(path==='signs'||path.startsWith('signs/')){
  m=path.match(/^signs\/([1-9]\d{0,2})$/)
  if(m&&signs[m[1]-1]){
   let k=+m[1],parent=h.parent||'#/signs/'+shapeFor(k).slug
   if(/^#\/review\/final\/[1-9]\d?(?:\/again)?$/.test(parent))dispatch(...parseRoute(parent),{})
   else if(parseRoute(parent)[0]==='review')reviewHub(parseRoute(parent)[1])
   else startAtlas(...parseRoute(parent))
   return signZoom(k)
  }
  if(path==='signs'||shapes.some(g=>'signs/'+g.slug===path)||/^signs\/category\/[1-7]$/.test(path))return startAtlas(path,q)
 }
 // Answers stay on this device. Never generate a new attempt on navigation.
 m=path.match(/^exam\/(session|result)(?:\/([1-9]\d{0,2}))?$/)
 if(m){
  let id=h.attempt
  let active=[st.open,st.shortRun].find(x=>x&&(!id||x.uid===id))
  if(m[1]==='session'&&active){
   run=active
   if(run.end&&Date.now()>=run.end){redirect('exam/result',{attempt:run.uid});return finish()}
   return page(run.items[m[2]-1]?m[2]-1:run.pos)
  }
  let done=[st.lastResult,...st.history].find(x=>x&&id&&x.uid===id)
  if(done){if(m[1]!=='result')redirect('exam/result',h);return result(done)}
  redirect('exam');return practice()
 }
 redirect('');home()
}
function redirect(path,state={}){
 history.replaceState(state,'',path?'#/'+path:location.href.split('#')[0])
}
// A Back gesture dismisses one definition or picture, even when opened inside another.
function trackDialog(d,event,item){
 if(!event?.isTrusted&&!event?.historyLayer)return
 const level=event.historyLayer||((history.state?.layer||0)+1)
 d.dataset.layer=level
 if(!event.historyLayer){
  history.replaceState({...history.state,y:scrollY},'')
  history.pushState({...history.state,layer:level,panels:[...(history.state?.panels||[]),item]},'')
 }
 // Pop before dismissing so the next filter or jump edits the parent entry.
 const dismiss=e=>{
  if(history.state?.layer!==level)return
  e.preventDefault()
  e.stopPropagation()
  history.back()
 }
 d.addEventListener('cancel',dismiss)
 d.addEventListener('click',e=>{
  if(e.target.closest('button[onclick*=".close()"]'))dismiss(e)
 },true)
}
function restorePanels(){
 const panels=history.state?.panels||[]
 panels.forEach(({term,picture,reviewSign},i)=>{
  if(document.querySelector('dialog[open][data-layer="'+(i+1)+'"]'))return
  const event={historyLayer:i+1}
  if(termList[term])openTerm(term,event)
  else if(all[picture])largePicture(picture,event)
  else if(signs[reviewSign-1])signDetail(reviewSign,event)
 })
}
function readRoute(){
 if(renderedHash===location.hash){
  const level=history.state?.layer||0
  for(const d of [...document.querySelectorAll('dialog[open][data-layer]')].reverse()){
   if(+d.dataset.layer>level){
    d.dataset.routing='1'
    d.close()
   }
  }
  restorePanels()
  return
 }
 const requested=location.hash
 document.querySelectorAll('dialog').forEach(d=>{d.dataset.routing='1';d.remove()})
 let h=history.state||{},[path,q]=parseRoute(location.hash)
 restoring=true
 try{dispatch(path,q,h)}finally{restoring=false;renderedHash=location.hash}
 if(location.hash===requested){
  if(h.y!=null)scrollTo(0,h.y)
  restorePanels()
  if(h.focusSign)[...document.querySelectorAll(`button:has([data-sign="${Number(h.focusSign)}"])`)].find(b=>b.getClientRects().length)?.focus({preventScroll:true})
 }
}
if('scrollRestoration' in history)history.scrollRestoration='manual'
addEventListener('popstate',readRoute)
addEventListener('hashchange',readRoute)
document.addEventListener('click',e=>{
 let a=e.target.closest('a[data-route]')
 if(!a||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button!==0)return
 e.preventDefault()
 if(a.closest('.reviewNav')&&(history.state?.backToSearch||history.state?.backToReview)&&a.hash==='#/review'){
  history.back()
  return
 }
 if(a.hash===location.hash){
  if(a.closest('.shapeGrid'))atlas(a.hash.split('/').pop())
  else window.scrollTo(0,0)
  return
 }
 if(a.closest('dialog[data-layer]'))history.replaceState({},'',a.href)
 else {
  history.replaceState({...history.state,y:scrollY},'')
  history.pushState({fromExam:!!a.closest('.examExtras'),backToReview:!!a.closest('#reviewMenu'),backToSearch:!!a.closest('#reviewMatches'),backToScore:!!a.closest('.examResult'),backToCompare:!!a.closest('#compareContent,#reviewMatches')},'',a.href)
 }
 readRoute()
})
readRoute()

function reviewNavigation(){
 const [path]=parseRoute(location.hash)
 if(!/^(?:glossary|compare|numbers|signs|turns|scenes|extra|references|review\/(?:final|saved|ideas|quick))(?:\/|$)/.test(path))return
 const words=path==='compare/words'
 const target=words?'#wordList .difference':'#jump0 .compare'
 const what=words?'مقارنة':'جدول'
 const jump=path==='review/ideas'?ideaJumpMenu():words||path==='compare/numbers'||path==='compare'?`<select aria-label="انتقل إلى ${what}" onchange="if(this.value){document.querySelectorAll('${target}')[+this.value-1].scrollIntoView();this.value=''}">
 <option value="">اختار ${what}</option>${map(words?pairOrder.map(id=>groups[id]):clusters,([name],i)=>`<option value="${i+1}">${i+1} — ${name}</option>`)}</select>`:''
 const fromExam=path==='review/quick'&&history.state?.fromExam
 const parent=path.match(/^review\/final\/\d+/)?`<a data-route href="#/review/final${path.endsWith('/again')?'/again':''}">${path.endsWith('/again')?'المعلّمة':'كل الأجزاء'}</a>`:''
 $('main').insertAdjacentHTML('afterbegin',`<div class="reviewNav">
 <a data-route href="#/${fromExam?'exam':'review'}" aria-label="${fromExam?'رجوع للامتحانات':'رجوع للمراجعة'}">${backIcon} ${fromExam?'الامتحانات':'المراجعة'}</a>${parent}${jump}<button class="up" onclick="window.scrollTo(0,0)" aria-label="أعلى الصفحة">↑</button></div>`)
}
