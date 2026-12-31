// Read the live lesson renderer, including the corrections in learn.js.
// The public reader omits attempts, scores and controls that need student state.
() => {
  const images = {}, motion = {};
  const descriptions = {
    '102-1':'دعسات القيادة من اليسار لليمين، القابض والفرامل والوقود',
    '108-1':'قياس ضغط الهواء في الإطار بمقياس الضغط',
    '75-1':'وقوف موازٍ للرصيف والمسافة بين العجلات القريبة وحافّة الرصيف حتى 40 سم',
    '115-1':'مستوى زيت المحرّك بين علامتَي الحدّ الأدنى والأعلى على مقياس الزيت',
    '125-1':'مثال على تنزيل الغيارات بالتدريج من الرابع للثالث للثاني عند تعطّل فرامل الرجل',
    '131-1':'صيانة المركبة لتخفيف تلوّث الهواء',
    'B8-1':'خط أبيض متقطّع يفصل المسالك', 'B8-2':'خط أبيض متواصل على الشارع',
    'B8-3':'خطّان أبيضان متواصلان ومتوازيان',
    'T1-1':'الاستدارة لليسار من شارع باتجاهين إلى شارع باتجاه واحد',
    'T2-1':'الاستدارة لليسار من شارع باتجاه واحد إلى شارع باتجاهين',
    '66-1':'مسافة ردّ الفعل من ملاحظة الخطر حتى بدء الفرملة',
    '67-1':'مسافة الفرملة من الضغط على الفرامل حتى توقّف المركبة',
    '68-1':'مسافة الوقوف تجمع مسافة ردّ الفعل ومسافة الفرملة',
    '14-2':'الوقوف بانتظار الراكب', '14-3':'التوقّف لنزول الراكب فورًا',
    '114-1':'مصباح تحذير ضغط زيت المحرّك', '116-1':'مؤشّر حرارة المحرّك على لوحة القيادة',
    '117-1':'مصباح تحذير شحن البطارية', '120-1':'مقارنة توجيه المركبة أثناء الفرملة مع نظام ABS وعند انغلاق العجلات'
  };
  const labelsById = Object.fromEntries(signs.map(s => [s.k, s.name]));
  function sign(k) {
    const key = 'sign-' + k;
    images[key] ??= {src: signSource(+k), alt: labelsById[k]};
    return key;
  }
  signs.forEach(s => sign(s.k));
  const lessons = units.map(([title, ideas], i) => {
    const cards = ideas.map(([label, keys], j) => {
      const wrap = document.createElement('div');
      wrap.innerHTML = readingCard(i, j);
      const el = wrap.firstElementChild;
      const name = el.querySelector('h2 b').textContent.trim();
      el.querySelectorAll('.ideaHead,.tryPanel,.decision,.pause').forEach(n => n.remove());
      el.querySelectorAll('button:not(.motion button),a').forEach(n => n.replaceWith(n.textContent));
      const refs = [];
      for (const img of el.querySelectorAll('img')) {
        const key = sign(img.dataset.sign);
        refs.push(key);
        img.replaceWith('@@' + key + '@@');
      }
      let serial = 0;
      for (const svg of el.querySelectorAll('svg')) {
        const sample = svg.closest('.sample');
        const id = sample?.dataset.id;
        const key = 'idea-' + keys[0] + '-' + ++serial;
        const alt = descriptions[key.slice(5)] || svg.getAttribute('aria-label') || svg.querySelector('title')?.textContent
          || svg.parentElement.querySelector('b,strong')?.textContent || name;
        const {width,height} = svg.viewBox.baseVal;
        images[key] = {alt, svg:svg.outerHTML, width, height};
        refs.push(key);
        const scene = id && lessonScene(+id);
        if (scene?.steps.length && svg.matches(scene.extra?'.roadSample svg':'.stage svg')) {
          motion[id] = {steps:scene.steps,extra:scene.extra};
          const tpl = document.createElement('template');
          tpl.innerHTML = svg.outerHTML;
          svg.after(tpl);
          const player = sample.querySelector('.motion');
          player.hidden = true;
          const ol = document.createElement('ol');
          ol.className = 'steps';
          for (const s of scene.steps) {
            const li = document.createElement('li');
            li.textContent = s.text;
            ol.append(li);
          }
          player.after(ol);
        }
        svg.replaceWith('@@' + key + '@@');
      }
      return {name, label, html:el.innerHTML, refs};
    });
    return {title, intro:opening[i+1],cards};
  });
  return {lessons, shapes, images, motion};
}
