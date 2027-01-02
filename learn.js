// Keep reading progress separate from quiz results. Opening a shared URL alone
// must never move another learner's saved place or mark material complete.
st.trials??={}
let reader=null,activeTest=null
const junctionTerms=()=>[4,0,5].map(i=>gloss[0][1][i])
function intro(){
 const nextLesson=lessonAfterIntro()
 visit('intro','مقدّمة — كيف تقرأ رسمة الطريق؟')
 show(0,`<div class="focus learn">
 ${backButton('الدروس','home()')}<h1>مقدّمة — كيف تقرأ رسمة الطريق؟</h1>
 <p>تخيّل إنّك بتسوق. أول إشي حدّد وين سيارتك على الطريق. ولما توصل لمفترق، شوف مين إله يمرّ بالأوّل.</p>
 <div class="card"><h2>شو الفرق بين الطريق والشارع والمسلك؟</h2>${guide()}
 <div class="difference tryPanel">${tryHeading('سؤال سريع')}<p>الرصيف المخصّص للمشاة جزء من شو؟</p>
 <div class="tabs">${map(words,(w,i)=>btn(w,'checkDiff(this,0,'+i+')'))}</div><div class="feedback" role="status"></div></div></div>
 <h2>وصلت لمفترق، مين بمرّ بالأوّل؟</h2><p>تخيّل إنّك وصلت لمفترق وعندك شاخصة «أعطِ حق الأولوية». إذا في سيارة بتقطع طريقك وإلها الأولوية، بتخلّيها تمرّ قبلك.</p><div class="card">${terms(junctionTerms())}</div>
 <div class="introGo">${btn(nextLesson==null?'ارجع للدروس':lessonStep(nextLesson).label+' ←','beginLessons()','primary wide')}</div></div>`)
}
// Internal artwork keys do not correspond to the printed sign numbers.
const signCitations={
 9:[117,6],37:[326,17],69:[205,12],92:[614,28],63:[401,20],64:[402,20],
 11:[110,5],26:[122,7],27:[132,8],24:[131,8],29:[120,7],
 36:[302,15],55:[329,18],56:[330,18],39:[406,20],93:[407,20],94:[609,27],
 70:[207,12],73:[211,13],110:[804,35],109:[802,34],117:[813,36],118:[816,37],
 125:[702,31],127:[704,31],126:[703,31],130:[705,32],22:[142,10],133:[710,33]
}
function signCitation(k){
 // #5 is the reverse of the example in the book.
 let ref=signCitations[k]
 let caption=ref?'منهاج الشاخصات، ص '+ref[1]+'، رقم '+ref[0]:
  +k===5?'رسم تدريبي بعكس اتجاه المثال 103 في منهاج الشاخصات، ص 4':''
 return caption?'<small class="signCitation">'+caption+'</small>':''
}
const coolantNotice='<p class="sourceHint"><b>خطر حروق. ما تفتح غطاء المبرّد وهو سخن.</b> منهاج الخصوصي ص 45 بذكر فتح الغطاء بحذر عند إضافة الماء. السائل الساخن تحت ضغط وممكن يندفع عليك. للأمان، استنّى لحدّ ما يبرد المحرّك تمامًا واتّبع دليل المركبة.</p>'
const tableAt={'16.4':0,'20.3':3,'21.4':2,'24.6':1,'26.5':5,'30.3':4,'20.2':'night'}
const breathe={
 '16.4':'غطّي الأرقام وحاول تتذكّر السرعة القصوى لكل نوع طريق. بعدين شوف كيف الشاخصة بتغيّر القرار.',
 '20.3':'شو الفرق بين المسافة اللي بتنيرها المصابيح والمسافة اللي غيرك بشوفها منها؟ بعدين منجرّب القيادة بالضباب.',
 '22.5':'راجِع خطوات التجاوز لحدّ الرجوع للمسلك. هسّا تخيّل حالك مكان السائق اللي غيره بتجاوزه.'
}
const opening={
 1:'بالرسومات، إنت سائق السيارة الخضراء إلا إذا كتبنا غير هيك. شوف شكل الشاخصة أولًا، بعدين لونها والرمز اللي جوّاها. اسأل حالك شو المطلوب من السائق.',
 5:'شوف إذا في فراغات بالخطّ، وبعدين عدّ الخطوط. إذا في خطّين مختلفين، ركّز عالخطّ الأقرب لمسلكك.',
 8:'تخيّل حالك واقف عند الإشارة. رح نتابع الألوان بالترتيب، وبعدين نشوف شو بيتغيّر لما الضوء يصير متقطّع.',
 11:'الطريق المعبّدة يعني طريق مجهّزة للسير، زيّ الطريق المزفّتة. حدّد يمينك من مقعد السائق، وشوف إذا في حدا أو إشارة بتنظّم المرور. بعدين قرّر مين بمرّ أول.',
 17:'تخيّل إنك شفت خطر. في مسافة بتقطعها قبل ما تدعس الفرامل، ومسافة بعدها لحدّ ما توقف. خلّينا نحسب كل وحدة.',
 20:'خلّينا نميّز بين نوعين من نور المركبة، وبعدين نشوف متى بنستعمل كل واحد.',
 22:'تخيّل إنّك بدّك تسبق مركبة ماشية باتجاهك. رح نمشي من قرار التجاوز لحدّ ما ترجع لمسلكك، وبعدين نبدّل الأدوار.',
 24:'بعد ما عرفت الفرق بين الوقوف والتوقّف، ركّز على مكان الوقوف. تخيّل اتجاه سيرك قبل ما تحدّد وين «قبل» ووين «بعد».',
 32:'العدّاد بفرجيك قراءة، والمصباح بيلفت انتباهك لحالة معيّنة. ابدأ بالعدّادات، وبعدين شوف معنى كل ضوّ.',

 2:'تخيّل إنك بتسوق المركبة الخضراء. وجهك باتجاه السهم الأخضر، لفوق بالرسم. وين إيدك اليمين؟',
 6:'خطّ التوقّف هو الخطّ الأبيض العريض بعرض المسلك. لما يلزم توقّف وفي خطّ، وقّف قبل الخطّ.',
 14:'ابدأ من أسفل الرسم. بكل شارع مسلكين وما في أسهم خاصة بتحدّد مسار الاستدارة. السهم الأبيض بيوضّح اتجاه المسلك الثاني. إذا في أسهم بتحدّد المسار، اتّبعها.',
 16:'السرعة القصوى هي أعلى سرعة مسموحة. أولًا قارن بين أنواع الطرق الأربعة. الأرقام للخصوصي بالحالة العادية، إذا ما في شاخصة أو قيد خاص.',
 21:'في فرق بين إنك تتوقّف للسلامة عند السكّة وإنك تصفّ السيارة لتنتظر حدا.',
 23:'تخيّل سائق نزّل راكب فورًا بمكان مسموح، وسائق ثاني صفّ يستنّى الراكب. الأول توقّف، والثاني في حالة وقوف.',
 27:'تفاصيل الرخصة حسب نسخة منهاج الخصوصي 2015. قبل أيّ معاملة تأكّد من الإجراءات الحالية من دائرة الترخيص.',
 35:'هون بنحكي عن مصباح التحذير قدّام السائق. ضوء الفرامل الخلفي بشوفه اللي وراك لما تفرمل.'
}
const combinedText={
 69:'مسافة الأمان هي الفراغ بين مركبتك والمركبة اللي قدّامك. لازم تكفي عشان تلحق تتوقّف بأمان إذا فرملت فجأة.',
 27:all[27].q[2]+' رح نتعلّم قواعد الأولوية بالدرس 11.',
 26:'إذا الإشارة خضراء بس ما بتقدر تخرج من المفترق بكامل مركبتك، استنّى قبل خطّ التوقّف. لو الأخضر صار يضوي ويطفي، استعدّ للتوقّف بدون ما تزيد سرعتك.',
 35:'حتى لو إلك حق الأولوية، استنّى قبل المفترق لما يكون المخرج مسكّر.',
 106:'إذا حطّيت الغيار عالفاضي، يعني بالوضع المحايد N، بتخسر مساعدة المحرّك بالتخفيف.',
 65:'قبل النزلة الطويلة خفّف السرعة وزيد المسافة. اختار غيار منخفض، يعني غيار رقمه أصغر وبناسب سرعتك. هيك المحرّك بساعدك تهدّي وبتخفّف الحمل عن الفرامل.',
 78:'بالأوتوماتيك وقّف تمامًا وخلّي رجلك على الفرامل. فعّل فرامل الوقوف، واختار وضع الوقوف P. طفّي المحرّك وخذ المفتاح. ما تختار P والسيارة بتتحرّك.'
}
function lineGuide(){
 const rows=[['متقطّع','<path d="M6 15H114" stroke-dasharray="12 12"/>'],['متواصل','<path d="M6 15H114"/>'],['متواصل مزدوج','<path d="M6 12H114M6 18H114"/>']]
 return '<div class="lineGuide">'+map(rows,([name,path])=>`<div><svg aria-hidden="true" viewBox="0 0 120 30"><rect width="120" height="30" rx="4" fill="#475c65"/><g stroke="white" stroke-width="2.5">${path}</g></svg><strong>${name}</strong></div>`)+'</div>'
}
const wheelSteps=[
 'ثبّت المركبة بفرامل الوقوف وبوسائل التأمين حسب دليلها. اختار أرض صلبة ومستوية بمكان آمن، ونزّل الركّاب بأمان قبل الرفع.',
 'رخّي براغي العجلة شوي وهي عالأرض.',
 'ارفع المركبة بالرافعة من نقطة الرفع المحدّدة بالدليل.',
 'بدّل العجلة. فكّ البراغي بالكامل وركّب العجلة الاحتياطية.',
 'شدّ البراغي شدّ مبدئي.',
 'نزّل المركبة على الأرض.',
 'كمّل شدّ البراغي حسب تعليمات المصنّع.'
]
function wheelList(printing=false){
 return '<ol class="wheelSteps">'+map(wheelSteps,t=>'<li>'+(printing?t:highlight(t))+'</li>')+'</ol><b>ممنوع تدخل تحت المركبة وهي مسنودة بالرافعة وحدها.</b><small>منهاج الخصوصي، ص 49</small>'
}
function sourceNote(key){
 const k=+key.slice(1),isExtra=key[0]==='E'
 const [title,text,ref]=isExtra?extraRules.flatMap(x=>x[1])[k]:bonus[k]
 if(key==='B7')return wheelList()
 const diagram=noteScene(key)
 const images={B3:[64,65,66]}
 return `<div class="sourceBlock">${diagram?'<div class="stage">'+diagram+'</div>':''}${key==='B8'?lineGuide():''}${images[key]?'<div class="sourcePics">'+map(images[key],img)+'</div>':''}<p>${highlight(text)}</p><small>${isExtra?'منهاج الخصوصي، ص ':''}${ref}</small></div>`
}
function directionSummary(){
 return `<div class="directionSummary">
 <div><b>من وين جاية؟</b><span>من يمينك</span></div>
 <div><b>لوين رايحة؟</b><span>لليسار</span></div>
 <p>«من أيّ جهة تقترب؟» يعني بدّك تحدّد جهة القدوم. شوف وين الزرقاء بالنسبة إلك. السهم بفرجيك اتجاه سيرها.</p>
 </div>`
}
function readingSample(x,second){
 let {q,id}=x,k=q[0],diagram=cardArt(x)
 diagram=diagram.replace(/(id="|href="#|url\(#)(sky|olive|house)/g,'$1r'+id+'-$2')
 let text=combinedText[id]||q[2]
 return `<div class="sample" data-id="${id}">
 ${id===69?'<p class="leadIn">'+highlight(text)+'</p><div class="lessonTable">'+lessonNumbers('gap',false)+'</div><h3>عدّ الثواني عند عمود ثابت</h3>':''}
 ${second?'<h3>'+q[1]+'</h3>':''}
 <div class="illustrated ${id<30?'signRule':''}">
 <div class="stage">${diagram}</div>
 ${lessonScene(id).extra?'':drivePanel(id)}
 <div class="readingText">${id===113?'':id===69?highlight('بلّش العدّ لما تمرّ مؤخّرة المركبة اللي قدّامك عن العمود. إذا مقدّمة سيارتك وصلت لنفس العمود قبل ما تكمّل ثانيتين، خفّف تدريجيًا لحدّ ما يزيد الفاصل.'):id===36?directionSummary():id<30?'<div class="breakdown">'+explain(cues[id])+'</div>':highlight(text)}</div></div>
 ${id<30?'<div class="explainMore"><b>بكلمات بسيطة</b>'+highlight(text)+signCitation(k)+'</div>':''}
 ${lessonScene(id).extra?drivePanel(id):''}
 ${id===72?'<p class="sourceHint"><b>انتبه لكلمة «قبل».</b> المادة 216 ومنهاج الخصوصي ص 27 بمنعوا الوقوف داخل المفترق وضمن 12 م قبله. ملخّص الأهلية ص 11 بذكر 12 م قبله وبعده. إذا تجاوزت المفترق، تأكّد إنّه ما في سبب ثاني يمنع الوقوف.</p>':''}
 ${k==='heat'?coolantNotice:''}
 </div>`
}
// Teach a term at its first use. Keep the detailed treatment in its own lesson.
const ideaLead={
 '3.3':'مسافة الأمان هي الفراغ اللي بتتركه بين مركبتك والمركبة اللي قدّامك عشان تلحق توقّف إذا فرملت.',
 '8.6':'بالدرس الخامس شفت الأسهم المرسومة على الشارع. هون انتبه لمكان السهم ولونه كمان.',
 '13.3':'الاستدارة على شكل حذوة حصان يعني تلفّ وترجع بعكس الاتجاه اللي كنت ماشي فيه.',
 '16.5':'الرقم داخل دائرة بإطار أحمر بحدّد السرعة القصوى. إذا شفت هالشاخصة، انتبه لوين بضلّ التحديد ساري.',
 '19.2':'المساحة الفاصلة هي جزيرة أو مساحة مرسومة أو مبنيّة بتقسم الطريق بالطول.',
 '21.4':'هون السؤال عن صفّ المركبة للانتظار، بعد ما عرفنا وين لازم تتوقّف للسلامة.',
 '28.5':'القطر يعني مركبة تجرّ مركبة ثانية.',
 '33.3':'هسّا اربط اللي تعلّمته عن الإطارات والبطارية بالعلامات اللي ممكن تشوفها وقت الفحص.'
}
function readingCard(i,j,onShelf=false){
 const [name,keys]=units[i][1][j],first=keys.find(k=>/^\d+$/.test(k)),slot=(i+1)+'.'+(j+1)
 const pieces=map(keys,key=>{
  let n=+key.slice(1)
  if(key[0]==='T')return (first?'':'<div class="turnPic">'+bend(n>>1,n%2)+'</div><p>'+highlight(turnCases[n][3])+'</p>')+(n===3?'<p class="sourceHint">إذا في أكثر من مسلك باتجاهك، ابدأ من أقصى اليسار ضمن مسالكك. وإذا الشارع الجديد فيه أكثر من مسلك باتجاهك، ادخل المسلك الأيسر من مسالكك، إلا إذا الأسهم بتوجّهك غير هيك.</p>':'')
  if(key[0]==='C')return difference(n)
  if(key==='E9')return '<small>منهاج الخصوصي، ص 28</small>'
  if(key[0]==='E'||key[0]==='B')return sourceNote(key)
  if(key==='105')return ''
  if(key==='106'&&first==='65')return '<p>'+highlight(combinedText[106])+'</p>'
  return readingSample(all[+key],key!==first)
 })
 const table=tableAt[slot],pause=breathe[slot]
 return `<article class="card concept" id="${onShelf?'savedIdea-'+keys[0]:'concept'+j}" data-card="${j}" data-id="${first??''}" tabindex="-1">
 <div class="ideaHead"><h2><span>${j+1}</span><b>${highlight(first!=null&&+first<30?(i===0?name+' — ':'')+all[+first].q[1]:name)}</b></h2>${ideaButton(keys[0],onShelf)}</div>
 ${ideaLead[slot]?'<p class="leadIn">'+highlight(ideaLead[slot])+'</p>':''}${pieces}
 ${table!=null?'<div class="lessonTable">'+(typeof table==='number'?'<h3>قارن الأرقام</h3>':'')+(table===1?'<p>المسافات الأولى بتحدّد وين ممنوع تصفّ. آخر سطر عن بُعد العجلات عن الرصيف لما يكون الوقوف مسموح. رح نطبّقه بالدرس 26.</p>':'')+lessonNumbers(table)+'</div>':''}
 ${applyCheck(keys)}${changeExample(slot)}
 ${pause?'<p class="pause"><b>وقفة قصيرة</b><br>'+pause+'</p>':''}</article>`
}
function finishReading(i){
 if(lengthOf(i)>2)return
 if(st.trials[i]&&!st.trials[i].done)st.trials[i].deferred=true
 st.readShort??=[]
 if(!st.readShort.includes(i))st.readShort.push(i)
 if(st.reading?.i===i)delete st.reading
 delete st.places?.[i]
 if(st.lastLesson===i)delete st.lastLesson
 save()
 const next=firstPending()
 if(next)return lesson(next.i)
 home()
}
function stopReading(){
 if(!reader)return
 reader.abort()
 reader=null
}
function lesson(i,j=0,offset=0){
 const [title,items]=units[i],total=items.length
 const numQuestions=questionsFor(i).length
 let inProgress=st.trials[i]&&!st.trials[i].done
 let reading=firstPending()?.i===i
 visit(lessonPath(i,j),title,false,{reading,offset,manualRead:true})
 // A reference opened from search or a shared URL must not replace the
 // active lesson until the student deliberately moves through the new one.
 let tracking=!restoring||!!history.state?.manualRead
 function ownPlace(){
  if(!tracking){
   tracking=true
   history.replaceState({...history.state,reading,offset,manualRead:true},'')
  }
  st.lastLesson=i
  if(reading){
   st.started=true
   st.reading={i,j,offset}
  }else{
   st.places??={}
   st.places[i]={i,j,offset}
  }
 }
 if(tracking){ownPlace();save()}
 show(0,`<div class="focus learn readingLesson">
 <div id="ideaNotice" role="status"></div>
 <header class="lessonHead"><small>${lessonLocation(i)}</small><h1>${title}</h1>
 ${opening[i+1]?'<p>'+opening[i+1]+'</p>':''}</header>
 <div class="readBar"><div class="row">${history.state?.backToScore?backButton('النتيجة','history.back()','backPlan'):history.state?.backToSearch?backButton('نتائج البحث','history.back()','backPlan'):history.state?.backToCompare?backButton('المقارنة','history.back()','backPlan'):backButton('الدروس','home()','backPlan')}<label class="topicJump"><span>عناوين الدرس <span id="readCount">${j+1} من ${total}</span></span><select id="ideaJump" aria-label="عناوين الدرس">${map(items,(x,k)=>`<option value="${k}">${k+1} — ${x[0]}</option>`)}</select></label>
 ${btn(inProgress?'كمّل الاختبار':'اختبار الدرس','beginTest('+i+')','quizJump')}</div>
 <div class="readingTrack"><i id="readProgress"></i></div></div>
 ${map(items,(_,index)=>readingCard(i,index))}
 <div class="card startTest"><h2>${inProgress?'كمّل اختبار الدرس':'اختبار الدرس'}</h2>
 <p>${inProgress?'إجاباتك محفوظة. كمّل من آخر سؤال.':total===2?'الاختبار اختياري. بتقدر تسجّل إنّك قرأت الدرس وتكمّل.':'جاوب على كل الأسئلة عشان تخلّص الدرس. بعد كل جواب بتشوف التصحيح والسبب.'}</p>
 ${btn(inProgress?'كمّل اختبار الدرس ←':'ابدأ الاختبار — '+quizCount(numQuestions),'beginTest('+i+')','primary wide')}
 ${total===2?btn('قرأت الدرس، كمّل','finishReading('+i+')','textAction wide'):''}</div></div>`)
 diagramSizes(document.querySelector('.learn'))
 syncIdeaButtons()
 let cards=[...document.querySelectorAll('.concept')],barEl=document.querySelector('.readBar')
 reader=new AbortController()
 let signal=reader.signal,tracked=j,debounce
 for(const type of ['wheel','touchmove','keydown','pointerdown']){
  window.addEventListener(type,event=>{
   if(tracking||!event.target.closest?.('.readingLesson'))return
   if(type==='pointerdown'&&!event.target.closest('#ideaJump,.quizJump,.startTest'))return
   if(type==='keydown'&&!['ArrowDown','ArrowUp','PageDown','PageUp',' '].includes(event.key))return
   ownPlace();track()
  },{signal,passive:true})
 }
 $('ideaJump').onchange=event=>{
  if(!tracking)ownPlace()
  const card=cards[+event.target.value]
  scrollTo(0,card.getBoundingClientRect().top+scrollY-barEl.offsetHeight-12)
  card.focus({preventScroll:true})
  track()
 }
 function bookmark(){
  clearTimeout(debounce)
  if(place(i)&&history.state?.manualRead&&renderedHash===location.hash){
   history.replaceState({...history.state,offset:place(i).offset},'')
  }
  save()
 }
 signal.addEventListener('abort',()=>{clearTimeout(debounce);save()})
 window.addEventListener('pagehide',bookmark,{signal})
 function track(){
  if(signal.aborted||!location.hash.startsWith('#/study/'+(i+1)+'/'))return
  let y=barEl.offsetHeight+12
  let idx=cards.reduce((n,c,k)=>c.getBoundingClientRect().top<=y+36?k:n,0)
  if(scrollY>0 && document.documentElement.scrollHeight-scrollY-innerHeight<=2)idx=total-1
  if(idx!==tracked){
   tracked=idx
   history.replaceState(history.state,'','#/'+lessonPath(i,idx))
   renderedHash=location.hash
  }
  barEl.querySelector('.quizJump').classList.toggle('quiet',!inProgress&&idx<total-1)
  $('ideaJump').value=String(idx)
  $('readCount').textContent=(idx+1)+' من '+total
  $('readProgress').style.width=((idx+1)/total*100)+'%'
  if(!reading&&history.state?.manualRead){
   st.places??={}
   st.places[i]={i,j:idx,offset:scrollY===0?0:Math.round(y-cards[idx].getBoundingClientRect().top)}
   clearTimeout(debounce);debounce=setTimeout(bookmark,150)
  }
  if(reading&&history.state?.reading&&st.reading?.i===i){
   let off=scrollY===0?0:Math.round(y-cards[idx].getBoundingClientRect().top)
   if(st.reading.j!==idx||st.reading.offset!==off){
    st.reading={i,j:idx,offset:off}
    clearTimeout(debounce);debounce=setTimeout(bookmark,150)
   }
  }
 }
 function align(){
  if(signal.aborted)return
  if(j||offset)scrollTo(0,cards[j].getBoundingClientRect().top+scrollY-barEl.offsetHeight-12+offset)
  track()
 }
 align()
 if(document.fonts.status==='loading'&&history.state?.y==null)document.fonts.ready.then(align)
 window.addEventListener('scroll',track,{passive:true,signal})
 window.addEventListener('resize',track,{signal})
}
function dueToday(){
 if(st.lastDaily===day())return []
 return due()
}
function daily(extra=false){
 if(st.trials.daily&&!st.trials.daily.done)return renderStudy(st.trials.daily)
 let ids=extra?due():dueToday()
 if(!ids.length)return home()
 createTest('daily',ids)
}
function createTest(key,ids,retry=false){
 let items=ids.map(fromId)
 let trial={key,items,orders:items.map(()=>shuffle([0,1,2,3])),answers:[],pos:0,retry,uid:Date.now().toString(36)}
 st.trials[key]=trial
 st.latestQuiz=key
 save()
 renderStudy(trial)
}
function questionsFor(i){
 const items=lessonItems[i],left=items.filter(x=>!st.done.includes(x.id))
 return left.length?left:items
}
function beginTest(i){
 let existing=st.trials[i]
 if(existing&&!existing.done){delete existing.deferred;return renderStudy(existing)}
 let ids=questionsFor(i).map(x=>x.id)
 createTest(i,existing?.done?shuffle(ids):ids)
}
function testPath(t){
 return legacyKey(t.key)?'lessons/'+(Number(t.key.slice(3))+1)+'/'+(t.items[t.pos].id%6+1)+'/quiz':t.key==='daily'?'review/today':lessonPath(t.key,t.items[t.pos].j)+'/quiz'
}
function showTestRoute(key,j=0){
 let t=st.trials[key]
 if(!t){
  if(key==='daily'){redirect('review');return reviewHub()}
  redirect(lessonPath(key,j));return lesson(key,j)
 }
 if(t.done){redirect(summaryPath(t));return studyResult(t)}
 redirect(testPath(t),{test:t.uid})
 renderStudy(t)
}
function renderStudy(t){
 activeTest=t
 st.latestQuiz=t.key
 save()
 let x=t.items[t.pos],q=x.q,a=t.answers[t.pos],checked=a!==undefined,n=t.items.length
 let title=t.key==='daily'?'مراجعة اليوم':legacyKey(t.key)?'اختبار محفوظ من خطّتك السابقة':'اختبار الدرس '+(t.key+1)
 let heading=t.retry?'مراجعة الأخطاء':title
 visit(testPath(t),heading,history.state?.test===t.uid,{test:t.uid})
 show(t.key==='daily'?1:0,`<div class="focus studyTest"><div class="row"><b>${heading}</b><span>سؤال ${t.pos+1} من ${n}</span></div>
 ${bar(t.answers.length,n)}
 ${typeof t.key==='number'?`<div class="studyHelp">
 <a class="switchModel" data-route href="#/${lessonPath(x.i,x.j)}">اشرحلي هالسؤال</a>
 ${btn('ارجع لبداية الدرس','lesson('+t.key+')','backToRead')}</div>`:''}
 ${!checked&&t.pos===0?'<small>اختار جواب واحد. اختيارك بثبت فورًا، وبتشوف التصحيح والسبب.</small>':''}
 <div class="card"><div class="saveLine">${bookmarkButton(x.id)}<small id="saveNotice" role="status"></small></div>${questionArt(x)}<h2 tabindex="-1">${q[3]}</h2>
 ${options(x,t.orders[t.pos],'answerStudy',a,checked)}
 ${checked?`<div id="explanation" tabindex="-1" class="${a?'note':'good'}">${answerExplanation(x,a)}</div>
 ${btn(t.pos===n-1?'شوف النتيجة ←':'السؤال التالي ←','advanceStudy()','primary wide')}`:''}</div></div>`)
 if(checked)$('explanation').focus({preventScroll:true})
 else document.querySelector('.studyTest h2').focus({preventScroll:true})
}
function answerStudy(a){
 let t=activeTest
 if(!t||t.done||t.answers.length!==t.pos)return
 let x=t.items[t.pos]
 t.answers.push(a)
 if(t.key!=='daily'&&!st.done.includes(x.id))st.done.push(x.id)
 update(x.id,a!==0)
 if(t.key!=='daily')st.pos=firstPending()?.id??0
 save()
 renderStudy(t)
 document.querySelector('.studyTest .primary').scrollIntoView({block:'nearest'})
}
function summaryPath(t){return legacyKey(t.key)?'lessons/'+(Number(t.key.slice(3))+1)+'/done':t.key==='daily'?'review/today/done':'study/'+(t.key+1)+'/done'}
function advanceStudy(){
 let t=activeTest
 if(!t||t.done||t.answers.length<=t.pos)return
 if(t.pos+1<t.items.length){t.pos++;return renderStudy(t)}
 t.done=true
 if(t.key==='daily')st.lastDaily=day()
 else {
  if(st.lastLesson===t.key)delete st.lastLesson
  if(st.reading?.i===t.key)delete st.reading
  if(st.places)delete st.places[t.key]
 }
 save();studyResult(t)
}
function retryStudy(){
 let t=activeTest,missed=t.items.filter((x,i)=>t.answers[i]!==0&&st.wrong.includes(x.id))
 if(missed.length)createTest(t.key,missed.map(x=>x.id),true)
}
function studyResult(t){
 activeTest=t
 let i=t.key,miss=t.answers.filter(Boolean).length,n=t.items.length,next=recommend(i==='daily')
 visit(summaryPath(t),'نتيجة التدريب',history.state?.test===t.uid)
 let remaining=t.items.filter((x,k)=>t.answers[k]!==0&&st.wrong.includes(x.id)).length
 let again=remaining&&!t.retry,readAgain=typeof i==='number'&&remaining>=3
 show(i==='daily'?1:0,`<div class="focus card resultPanel"><small>${t.retry?'مراجعة الأخطاء':i==='daily'?'مراجعة اليوم':legacyKey(i)?oldLabel(i):units[i][0]}</small>
 <div class="stat">${n-miss} من ${n}</div>
 <h2>${!miss?'أحسنت، كلّها صح!':!remaining?'صحّحت أخطاءك بالمراجعة!':readAgain?'خلّينا نراجع الشرح مع الرسومات':again?'جرّب الأسئلة اللي غلطت فيها مرّة ثانية':'حفظنا الأخطاء للمراجعة'}</h2>
 <p>${again?'بتعيد بس الأسئلة اللي لسه ما صحّحتها. لما تجاوب صح، السؤال بنشال من قائمة أخطائك.':remaining?'بعد استراحة، افتح «المراجعة» واختار «راجع أخطائي».':'خطوتك التالية — '+next.title}</p>
 ${readAgain?btn('ارجع لشرح الدرس ←','lesson('+i+')','primary wide'):''}
 ${readAgain&&!again?'':again?btn('راجع أخطاءك ('+remaining+') ←','retryStudy()',readAgain?'soft wide':'primary wide'):btn(next.label+' ←',next.fn,'primary wide')}
 ${i==='daily'&&!remaining&&due().length?btn('جولة إضافية اختيارية ('+due().length+')','daily(true)','textAction wide'):''}
 ${again?btn('كمّل وراجع بعدين',next.fn,'wide'):backButton('الدروس','home()','wide')}</div>`)
}
function lessonLocation(i){
 const [, ,name]=phases.find(([a,b])=>i>=a&&i<b)
 return name+' — الدرس '+(i+1)+' من '+units.length
}
// Keep the numbered chapters in the printed book and its index.
function chapter(i){
 let c=phases.findIndex(([a,b])=>i>=a&&i<b)
 let [a,b,name]=phases[c]
 return 'الفصل '+(c+1)+' — '+name+'، الدرس '+(i+1)+' من '+units.length
}
function science(){
 return `<details class="card links" open><summary>ليش الدروس والاختبارات مرتّبة هيك؟</summary>
 <p>شوف الرسم واقرأ الشرح. قبل ما تكشف الحل، جرّب تجاوب من ذاكرتك. بعدها اقرأ ليش الجواب صح. ارجع للأسئلة بعد فترة، خصوصًا اللي غلطت فيها.</p>
 <p>بمراجعة اليوم، بنختار لحدّ 5 أسئلة حان موعدها. إذا غلطت، السؤال بصير متاح للمراجعة بكرا. إذا استمرّيت تجاوب صح بموعد المراجعة، بتزيد الفترة بالتدريج من يوم إلى 3 أيام، ثم 7، ثم 14. اخترنا هالمواعيد للتدريب.</p>
 <a href="https://ies.ed.gov/ncee/wwc/PracticeGuide/1" target="_blank" rel="noopener">معهد علوم التربية الأميركي — الجمع بين الصور والشرح والمراجعة والاختبار</a>
 <a href="https://doi.org/10.3758/MC.36.3.604" target="_blank" rel="noopener">باتلر ورودِيغر (2008) — فائدة التصحيح الفوري والمؤجّل في أسئلة الاختيار من متعدد</a>
 <a href="https://doi.org/10.1037/bul0000309" target="_blank" rel="noopener">يانغ وزملاؤه (2021) — تحليل 222 دراسة عن أثر الاختبارات القصيرة على التعلّم</a>
 <a href="https://doi.org/10.1037/0033-2909.132.3.354" target="_blank" rel="noopener">سيبيدا وزملاؤه (2006) — توزيع المراجعة على فترات</a>
 <a href="https://www.w3.org/TR/coga-usable/" target="_blank" rel="noopener">إرشادات W3C — وضوح الخطوات وتقليل المشتّتات</a></details>`
}
