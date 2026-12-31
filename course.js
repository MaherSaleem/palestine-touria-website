const [units,phases]=__COURSE__
const all=questionBank.flatMap(([name,bank],source)=>bank.map(q=>({source,q})))
all.forEach((x,id)=>x.id=id)
const comparisonPlace=[],outline=[]
const lessonItems=units.map(([name,ideas],i)=>{
 const items=[]
 ideas.forEach(([title,keys],j)=>{
  const group=[]
  for(const key of keys){
   if(key.startsWith('C'))comparisonPlace[+key.slice(1)]={i,j}
   if(!/^\d+$/.test(key))continue
   const x=all[+key]
   Object.assign(x,{i,j})
   group.push(x);items.push(x)
  }
  outline.push({i,j,title,group,key:keys[0]})
 })
 return items
})
// Every material key occurs once, including comparisons without a graded question.
const ideaByKey=new Map(outline.map(x=>[x.key,x]))
// Browse in course order without renumbering the answer keys.
const pairOrder=comparisonPlace.map((_,id)=>id).sort((a,b)=>
 comparisonPlace[a].i-comparisonPlace[b].i||comparisonPlace[a].j-comparisonPlace[b].j)
const lengthOf=i=>units[i][1].length
const ideaCount=n=>n===2?'فكرتين':n+' أفكار'
const quizCount=n=>n===1?'سؤال واحد':n===2?'سؤالين':n+' أسئلة'
const legacyKey=k=>typeof k==='string'&&/^old\d+$/.test(k)
const itemOf=(i,j)=>all[Number(i)*6+Number(j)]
const oldLabel=k=>'اختبار محفوظ — '+questionBank[Number(k.slice(3))][0]
// Preserve the original answer IDs, order and cursors even for a quiz whose
// remaining questions now span several different lessons.
function adaptProgress(data){
 // Bookmarks and quizzes use stable source keys. Only v2's old reading
 // coordinates need translating, once, before the next local save.
 if(data.courseVersion===2){
  if(!data.reorderedNotes){
   const slots={4:[2,1,3],19:[1,0]}
   for(const p of new Set([data.reading,...Object.values(data.places||{})])){
    const next=slots[p?.i]?.[p?.j]
    if(next!=null && p.j!==next){p.j=next;p.offset=0}
   }
   data.reorderedNotes=true
  }
  return
 }
 const positions=[...Object.values(data.places||{}),data.reading].filter(Boolean)
 const places={}
 const prev=data.lastLesson??data.reading?.i
 data.originalBookmarks=positions
 for(const p of positions.sort((a,b)=>Number(a.i===prev)-Number(b.i===prev))){
  const x=itemOf(p.i,p.j)
  if(!x)continue
  places[x.i]={i:x.i,j:x.j,offset:0}
  if(p.i===prev)data.lastLesson=x.i
 }
 data.places=places
 delete data.reading
 const keys=k=>/^\d+$/.test(String(k))?'old'+k:k
 data.trials=Object.fromEntries(Object.entries(data.trials||{}).map(([k,t])=>[keys(k),{...t,key:keys(k)}]))
 if(data.latestQuiz!=null)data.latestQuiz=keys(data.latestQuiz)
 if(data.done.length||positions.length||data.history.length||data.open||Object.keys(data.trials).length)
  data.upgraded=true
 data.courseVersion=2
 data.reorderedNotes=true
}
function refreshSavedItems(data){
 for(const attempt of [data.open,data.shortRun,data.lastResult,...data.history,...Object.values(data.trials||{})]){
  if(attempt?.items)attempt.items=attempt.items.map(x=>x.i>=0&&all[x.id]?all[x.id]:x)
 }
}
