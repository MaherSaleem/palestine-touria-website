// Shape is a learning aid. Keep the source classification separately on each sign.
const seq=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i)
const shapes=[
 ['triangles','المثلّثات',9,[...seq(1,19),...seq(24,31),33,34,63],
 'رأس المثلّث لفوق وإطار أحمر=تحذير من خطر قدّامك|الرسم جوّا المثلّث=نوع الخطر. مثلًا، العامل اللي بحفر يعني أشغال على الطريق|رأس المثلّث لتحت ووسطه فاضي=أعطِ حق الأولوية وتوقّف إذا لزم'],
 ['red','دوائر بإطار أحمر',37,[...seq(35,40),42,...seq(44,51),53,55,56,57,60,82,83,84,88,90],
 'دائرة بإطار أحمر=غالبًا منع أو تحديد|رقم السرعة=مثلًا، 50 كم/ساعة هي أقصى سرعة مسموحة|سهم أحمر لفوق وأسود لتحت=أعطِ حق الأولوية للمركبة المقابلة|رسم بيت=بداية طريق بلدية'],
 ['blue','دوائر زرقاء',69,[...seq(67,76),85,86,87,89],
 'دائرة زرقاء=بتحدّد شو لازم تعمل أو مين مسموح له يستخدم الطريق|سهم أبيض=اتّبع اتجاهه|درّاجة بيضا لحالها=سبيل للدرّاجات الهوائية|رقم أبيض=مركبتك لازم تقدر تسير بهالسرعة على الأقل، ويكون مسموح إلها تسير فيها. خفّف إذا الطريق مش آمنة'],
 ['boards','مربّعات ومستطيلات',94,[32,62,77,78,79,80,81,...seq(91,104),143,144],
 'اللوحة المربّعة أو المستطيلة=غالبًا بتعطيك معلومة أو بتدلّك على الطريق|حرف P=موقف مركبات|سهم أبيض واحد لفوق على مربّع أزرق=شارع باتجاه واحد|لوحة المسافة=الرقم لحاله بحكيلك كم ضايل للمكان، وبين سهمين بحدّد طول المقطع'],
 ['end','دوائر نهاية القيد',41,[41,43,52,54,58,59,61],
 'خطّ أسود مائل=نهاية القيد اللي بتدلّ عليه الدائرة|الرمز تحت الخطّ=ببيّن شو اللي انتهى. مثلًا، سيارتين مع خطّ أسود يعني نهاية منع التجاوز|بعد انتهاء المنع=تأكّد من باقي الشاخصات ومن الأمان قبل ما تتصرّف'],
 ['priority','قف والأولوية',64,[64,65,66,141,142],
 'ثمانية أضلاع وكفّ=قف تمامًا وأعطِ حق الأولوية|شاخصة متنقّلة=الكفّ يعني توقّف، وكلمة «سِر» تعني تقدّم بحذر|مُعيّن أصفر=إلك حق الأولوية. الخط الأسود عليه يعني نهايتها'],
 ['rail','علامات السكّة',20,[20,21,22,23],
 'عدّ الخطوط الحمرا على اللوحة=كلّ ما قلّ عددها بتكون أقرب للسكّة|3 ثم 2 ثم 1=300 ثم 200 ثم 100 متر، ما لم يُكتب غير ذلك|علامة التقاطع المزدوجة=أكثر من خطّ سكّة حديد'],
 ['road','دهان الشارع والرصيف',114,seq(105,123),
 'على سطح الشارع=شوف الخطّ اللي من جهتك، وانتبه للأسهم وممرّ المشاة|على حافّة الرصيف=اقرأ اللونين مع بعض|أحمر وأبيض=ممنوع الوقوف والتوقّف'],
 ['lights','الإشارات الضوئية',124,seq(124,133),
 'شوف لمين الإشارة=إذا فيها رسم شخص واقف أو ماشي فهي للمشاة|أحمر مع أصفر=استعدّ وضلّ واقف|أخضر للمركبات=تأكّد إنّ الطريق سالكة وراعِ حق الأولوية قبل ما تتقدّم'],
 ['markers','حواجز وعلامات مساعدة',140,seq(134,140),
 'حاجز السكّة=استنّى حتى يفتح بالكامل وتزول إشارات المنع وتتأكّد من الأمان|أسهم عند منعطف=خفّف واتّبع اتجاهها|علامات الحافّة=بتساعدك تعرف حدود الطريق']
].map(([slug,name,pic,ids,rule])=>({slug,name,pic,ids,rule}))
const shapeFor=k=>shapes.find(g=>g.ids.includes(k))
const categoryPath=c=>typeof c==='string'?'signs/'+c:c<0?'signs':'signs/category/'+(c+1)
const groupSigns=c=>typeof c==='string'?shapes.find(g=>g.slug===c).ids.map(k=>signs[k-1]):signs.filter(x=>c<0||x.c===c)
let currentCategory=-1
function atlas(c=-1,query=''){
 const official=typeof c==='number'&&c>=0
 const buckets=official?names.map((name,i)=>({slug:i,name})):shapes
 currentCategory=c
 visit(categoryPath(c)+querySuffix(query),'الشاخصات')
 const reuse=$('signBook')?.dataset.kind===String(official)&&$('findSign').value===query
 if(!reuse){
  show(2,`<div class="row"><h1>الشاخصات</h1></div>
  <label class="searchLabel" for="findSign">ابحث في الشاخصات</label><input type="search" id="findSign" placeholder="ابحث بكل الشاخصات، مثل «وقوف»" oninput="filterSigns(-1,this.value);setFilter(this.value,$('signBook').dataset.kind==='true'?categoryPath(currentCategory):'signs')" aria-label="بحث في الشاخصات"><small id="signCount" role="status"></small>
  <div id="signGroups">
  <h2>حسب الشكل</h2><p>اختار مجموعة عشان تنزل إلها، أو كمّل لتحت وشوفها كلّها بالترتيب.</p>
  <div class="shapeGrid">${map(shapes,s=>`<a href="#/signs/${s.slug}" data-route>${img(s.pic)}<span>${s.name}<small>${s.ids.length} رسمة</small></span></a>`)}</div>
  <h2>حسب نوع الشاخصة بالمنهاج</h2>${typeLinks(c)}
  <div class="tools">${btn('اختبرني بكل الشاخصات','testSigns(-1)','primary')}</div>
  <small>منهاج الشاخصات (ملف 2022) وأمثلة من المدارس. اضغط على أيّ رسمة من الـ144 لتكبّرها.</small>
  <div id="signBook" data-kind="${official}">${map(buckets,({slug,name,rule,pic})=>{
   const cards=groupSigns(slug)
   const list=slug==='triangles'?'<h3 class="galleryHead">رأس لفوق — تحذير</h3>'+signButtons(cards.filter(x=>x.k!==63))+'<h3 class="galleryHead">رأس لتحت — أعطِ حق الأولوية</h3>'+signButtons(cards.filter(x=>x.k===63)):signButtons(cards)
   return `<section class="signSection" id="group-${slug}"><h2 tabindex="-1">${name}</h2>${rule?'<div class="shapeRule card"><div>'+img(pic)+'</div><div class="read">'+explain(rule)+'</div></div>':''}
    <div class="atlas">${list}</div><button class="soft wide" onclick="testSigns(${typeof slug==='string'?"'"+slug+"'":slug})">اختبرني بهالمجموعة</button></section>`
  })}</div></div><div class="atlas" id="gallery" hidden></div>`)
  $('findSign').value=query
  filterSigns(-1,query)
  document.querySelector('.reviewNav .up').insertAdjacentHTML('beforebegin',`<select id="signJump" aria-label="انتقل إلى مجموعة شاخصات" onchange="if(this.value)atlas(JSON.parse(this.value))"><option value="">اختر مجموعة</option>${map(buckets,({slug,name})=>`<option value='${JSON.stringify(slug)}'>${name}</option>`)}</select>`)
  $('signJump').hidden=!!query
 }
 if($('signJump'))$('signJump').value=c===-1?'':JSON.stringify(c)
 if(official)document.querySelectorAll('#signGroups .tabs button').forEach((b,i)=>b.className=i===c?'primary':'soft')
 if(query||c===-1){scrollTo(0,0);return}
 const section=$('group-'+c)
 if(!section)return
 section.querySelector('h2').focus({preventScroll:true})
 section.scrollIntoView()
}
function signButtons(xs){return map(xs,x=>`<button class="sign" aria-haspopup="dialog" onclick="signZoom(${x.k})">${img(x.k)}${ruleWords(x.name)}</button>`)}
function filterSigns(c,s){
 const q=lookupKey(s)
 $('signGroups').hidden=!!q
 if($('signJump'))$('signJump').hidden=!!q
 $('gallery').hidden=!q
 if(!q){$('signCount').textContent='';$('gallery').replaceChildren();return}
 const xs=findSigns(-1,q)
 $('signCount').textContent='عدد الشاخصات المطابقة '+xs.length
 $('gallery').innerHTML=signButtons(xs)||'ما لقينا شاخصة مطابقة. جرّب كلمة أقصر'
}

function typeLinks(c=-1){return '<div class="tabs">'+map(names,(n,i)=>btn(n,'atlas('+i+')',i===c?'primary':'soft'))+'</div>'}
function findSigns(c,q){
 return groupSigns(c).map(x=>({x,rank:searchRank(x.name+(x.k===26?' تزحلق يزحلق':''),q)}))
  .filter(r=>r.rank<4).sort((a,b)=>a.rank-b.rank||Number(lookupKey(b.x.name).startsWith(q+' '))-Number(lookupKey(a.x.name).startsWith(q+' '))).map(r=>r.x)
}
function signZoom(k){
 let parent=location.hash
 if(!restoring)history.replaceState({...history.state,focusSign:k},'')
 visit('signs/'+k,signs[k-1].name,false,{parent})
 let d=zoom(k)
 d.setAttribute('aria-label',signs[k-1].name)
 d.querySelector('img').alt=signs[k-1].name
 d.querySelector('.stage').insertAdjacentHTML('afterend','<div class="breakdown">'+unpack(k)+'</div>')
 d.onclose=()=>{
  d.remove()
  if(!d.dataset.routing&&location.hash==='#/signs/'+k){
   if(history.state?.parent)history.back()
   else {replaceNext=true;atlas(shapeFor(k).slug)}
  }
 }
}
