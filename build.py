from course import compile_course
from pathlib import Path as P
import base64,json,glob
def enc(path):return base64.b64encode(P(path).read_bytes()).decode()
def units(file):
 out=[]
 for l in P(file+'.txt').read_text().splitlines():
  if l.startswith('#'):out.append([l[1:],[]])
  elif l:
   q=l.split('|');assert len(q)==8 and len(set(q[4:]))==4,l
   out[-1][1].append(q)
 return out
s,r,e,m=map(units,['signs','road','extra','mech'])
u=s+r[:1]+e[:1]+r[1:]+e[1:2]+m+e[2:]
assert all(len(i[1])==6 for i in u)
labels=[a.split('|') for a in P('labels.txt').read_text().splitlines()]
assert list(map(len,labels))==[34,56,14,19,10,7,4]
flow_css='\n'.join(P(f).read_text() for f in ('courseFlow.css','examFlow.css','reviewFlow.css','navigation.css'))
html=P('base.html').read_text().replace('</style>',P('routing.css').read_text()+P('readable.css').read_text()+P('player.css').read_text()+flow_css+'</style>').replace('/*JS*/',P('signVectors.js').read_text()+'\n'+P('pictures.js').read_text()+'\n'+P('draw.js').read_text()+'\n'+P('driving.js').read_text()+'\n'+P('numbersArt.js').read_text()+'\n'+P('signExamples.js').read_text()+'\n'+P('ruleExamples.js').read_text()+'\n'+P('trafficArt.js').read_text()+'\n'+P('safetyArt.js').read_text()+'\n'+P('mechArt.js').read_text()+'\n'+P('models.js').read_text().replace('__MODELS__',P('models.json').read_text())+'\n'+P('bookmarks.js').read_text()+'\n'+P('skills.js').read_text()+'\n'+P('signReview.js').read_text()+'\n'+P('classic.js').read_text()+'\n'+P('course.js').read_text()+'\n'+P('app.js').read_text()+'\n'+P('atlas.js').read_text()+'\n'+P('plan.js').read_text()+'\n'+P('learn.js').read_text()+'\n'+P('revision.js').read_text()+'\n'+P('router.js').read_text()).replace('/*license*/','/*'+P('license').read_text()+'*/')
gl=[]
for l in P('glossary.txt').read_text().splitlines():
 if l.startswith('#'):gl.append([l[1:],[]])
 elif l:gl[-1][1].append(l.split('|'))
for k,v in [('TOPICS',json.load(open('topics.json'))),('CUES',P('cues.txt').read_text().splitlines()),('GLOSS',gl),('SCORES',json.load(open('scores.json'))),('COURSE',compile_course()),('UNITS',u),('LABELS',labels),('PICS',['']+[enc(('assets/%d.png' if i in [20,21,22,143,144] else 'assets/%d.jpg')%i)for i in range(1,145)])]:html=html.replace('__'+k+'__',json.dumps(v,ensure_ascii=False))
for i in [400,700]:html=html.replace('__%d__'%i,enc('assets/%d.ttf'%i))
P('Theory.html').write_text(html)
