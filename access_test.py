"""Run against Theory.html. Optional --report writes details. SVG labels are advisory:
center samples cannot certify photographs, gradients, text outlines or exact anti-aliasing.
"""
import argparse
from collections import Counter
import json
from pathlib import Path
from browser_support import CHROMIUM, ARTIFACTS
from playwright.sync_api import sync_playwright

audit = r"""() => {
  const faults=[], counts={}, cache = new Map();
  const add=k=>counts[k]=(counts[k]||0)+1;
  const css=el=>{if (!cache.has(el)) cache.set(el,getComputedStyle(el));return cache.get(el)};
  const visible=el=>el.getClientRects().length && css(el).visibility==='visible' && el.getBoundingClientRect().width>0 && el.getBoundingClientRect().height>0;
  const key=el=>el.localName+(el.id?'#'+el.id:el.classList.length?'.'+[...el.classList].join('.'):'');
  const describe=el=>[el.parentElement?.parentElement,el.parentElement,el].filter(Boolean).map(key).join(' ');
  const fault=(kind,el,detail,txt='')=>faults.push([kind,describe(el),detail,(txt||el.innerText||el.textContent||el.ariaLabel||'').trim().slice(0,42)]);
  const over=(a,b,t=1)=>{let k=(a[3]??1)*t;return a.slice(0,3).map((n,i)=>n*k+(1-k)*b[i])};
  const rgb=s=>(s.match(/[\d.]+/g)||[]).map(Number);
  function bg(el){
    let colors=[];
    for(let n=el;n;n=n.parentElement){
      let c=rgb(css(n).backgroundColor);
      colors.push(c);
      if((c[3]??1)===1)break;
    }
    return colors.reverse().reduce((b,f)=>over(f,b),[255,255,255]);
  }
  function lum(c){
    let [r,g,b]=c.map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
    return .2126*r+.7152*g+.0722*b;
  }
  function contrast(el,ink,paper,text,svg=false){
    if(ink.length<3)return;
    const fg=over(ink,paper,Number(css(el).opacity)),l=lum(fg),d=lum(paper);
    const ratio=(Math.max(l,d)+.05)/(Math.min(l,d)+.05);
    add(svg?'svg labels':'HTML text');
    const hex=a=>'#'+a.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('');
    if(ratio<4.5)fault(svg?'svg':'contrast',el,ratio.toFixed(2)+' '+hex(fg)+' on '+hex(paper),text);
  }
  const scope=document.querySelector('dialog[open]')||document.body;
  if(scope.localName==='dialog' && scope.scrollWidth>scope.clientWidth+1)fault('overflow',scope,'dialog '+scope.scrollWidth+'px');
  if(document.documentElement.scrollWidth>innerWidth+1)fault('overflow',scope,document.documentElement.scrollWidth+'px');
  for(const el of scope.querySelectorAll('button,summary,a[href],input,select,textarea,[role="button"],[onclick]')){
    if(!visible(el)){add('hidden controls');continue}
    if(el.disabled){add('disabled controls');continue}
    add(el.localName==='a'?'links':'controls');
    if(el.closest('svg'))continue;
    // The enclosing label of a radio, or its select's transparent input, is actionable too.
    let target=el.closest('label')||el;
    let {width:w,height:h}=target.getBoundingClientRect();
    if(w<43.99||h<43.99)fault(el.localName==='a'?'link':'target',el,w.toFixed(1)+'x'+h.toFixed(1));
  }
  for(const el of [scope,...scope.querySelectorAll('*')]){
    if(el.closest('svg')||!visible(el)||Number(css(el).opacity)===0)continue;
    const text=[...el.childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent.trim()).join('').trim();
    if(text)contrast(el,rgb(css(el).color),bg(el),text);
    else if(el.localName==='select'&&el.selectedOptions.length)contrast(el,rgb(css(el).color),bg(el),el.selectedOptions[0].text);
    else if(el.matches('input[type="search"]')&&el.value)contrast(el,rgb(css(el).color),bg(el),el.value);
    if(el.matches('input[placeholder]')&&!el.value)contrast(el,rgb(getComputedStyle(el,'::placeholder').color),bg(el),el.placeholder);
  }
  for(const t of scope.querySelectorAll('svg text')){
    if(!visible(t)){add('hidden SVG');continue}
    let svg=t.ownerSVGElement, paper=bg(svg);
    let box=t.getBoundingClientRect(), point=new DOMPoint(box.x+box.width/2,box.y+box.height/2);
    for(const shape of svg.querySelectorAll('rect,path,circle,polygon,ellipse')){
      if(!(shape.compareDocumentPosition(t)&Node.DOCUMENT_POSITION_FOLLOWING))continue;
      let c=css(shape);
      if(c.fill==='none'||shape.closest('defs,clipPath')||c.visibility!=='visible')continue;
      let matrix=shape.getScreenCTM();
      if(matrix && shape.isPointInFill(point.matrixTransform(matrix.inverse())))paper=over(rgb(c.fill),paper,Number(c.fillOpacity)*Number(c.opacity));
    }
    contrast(t,rgb(css(t).fill),paper,t.textContent,true);
  }
  return {faults,counts};
}"""
routes=['','intro','review','review/saved','glossary','compare','compare/words','compare/signs','compare/questions','numbers','scenes','signs','signs/compare','references','references/frequency','turns','extra','review/final','exam','exam/models','exam/models/1']
routes += ['review/final/'+str(i) for i in range(1,19)]
routes += ['study/%d/1'%i for i in range(1,37)]
cases=[(name or 'home',f'dispatch({json.dumps(name)},"",{{}})') for name in routes]
cases += [
 ('quiz','beginTest(12)'),('quiz feedback','answerStudy(1)'),
 ('home quiz','home()'),('review search',"reviewHub('الفرق بين الوقوف والتوقف')"),
 ('short','quick()'),('short feedback','selectAnswer(1)'),
 ('guided','exam(false,true);selectAnswer(1);page(1);selectAnswer(0)'),
 ('home guided','home()'),('guided result','resume();finish()'),
 ('timed','exam(30);selectAnswer(0);page(1);selectAnswer(1)'),
 ('home timed','home()'),('away','lesson(12)'),
 ('result','resume();finish()'),('pass','exam(false);run.ans.fill(0);finish()'),
 ('term dialog','dictionary();openTerm(1)'),
 ('overtaking dialog',"openTerm(termList.findIndex(x=>x[2]==='passLeft'))"),
 ('parking dialog',"openTerm(termList.findIndex(x=>x[2]==='parkWait'))"),
 ('picture dialog','pictureIndex();largePicture(54)'),
 ('sign dialog','atlas();signZoom(64)'),
]
def run():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--report',type=Path)
    parser.add_argument('--html',type=Path,default=Path(__file__).with_name('Theory.html'))
    args=parser.parse_args()
    findings=[]; errors=[]
    data=args.html.read_bytes()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox'])
        for w in (360,1280):
            p=browser.new_page(viewport={'width':w,'height':820},is_mobile=w==360,has_touch=w==360,reduced_motion='reduce')
            p.on('pageerror',lambda exc:errors.append(str(exc)))
            p.route('http://localhost/**',lambda r:r.fulfill(body=data,content_type='text/html'))
            # Keep the question samples stable across repeat runs on the same build.
            p.add_init_script('let seed=13; Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)')
            p.goto('http://localhost/')
            counts=Counter()
            for route,script in cases:
                p.evaluate("document.querySelector('dialog[open]')?.close()")
                p.evaluate(script)
                p.evaluate('document.fonts.ready')
                if route in ['scenes','glossary']:
                    p.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(1))))')
                report=p.evaluate(audit)
                counts.update(report['counts'])
                findings.extend([w,route,*x] for x in report['faults'])
            print(w,len(cases),'screens',dict(counts),flush=True)
            p.close()
        browser.close()
    if args.report:
        args.report.write_text(json.dumps(findings,ensure_ascii=False,indent=1))
    for k in ['overflow','target','link','contrast','svg']:
        subset=[x for x in findings if x[2]==k]
        print(k,len(subset),'by width',dict(Counter(f[0] for f in subset)))
        for name,n in Counter(x[3] for x in subset).most_common(12):
            sample=next(x for x in subset if x[3]==name)
            print(' ',n,*sample[:2],name,*sample[4:])
    if errors:print('page errors',errors[:5])
    if errors or any(f[2]!='svg' for f in findings):raise SystemExit(1)

if __name__=='__main__':run()
