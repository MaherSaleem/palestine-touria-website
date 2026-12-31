"""The legacy bank order is a permanent ID space, including saved sign IDs 138+."""
from pathlib import Path
import re
def compile_course():
 lessons, phases, placements = [], [], {}
 for line in Path("course.txt").read_text().splitlines():
  if line.startswith('# '):
   phases.append([len(lessons),len(lessons),line[2:]])
   continue
  title,*items=line.split('|')
  ideas=[]
  for entry in items:
   label,tokens=re.fullmatch(r'(.+?)((?: [BECT]?\d+)+)',entry).groups()
   keys=tokens.split()
   for key in keys:
    assert key not in placements,key
    placements[key]=(len(lessons),len(ideas))
   ideas.append([label,keys])
  assert ideas and any(k.isdigit() for _,keys in ideas for k in keys),title
  lessons.append([title,ideas])
  phases[-1][1]+=1
 assert set(placements)=={p+str(k) for p,m in [('',138),('B',9),('E',18),('C',32),('T',4)] for k in range(m)}
 deps=Path('draw.js').read_text().split('const comparisonNeeds={')[1].split('}')[0]
 for key,req in re.findall(r'(\d+):\[([\d,]+)\]',deps):
  assert all(placements[x]<=placements['C'+key] for x in req.split(',')),key
 return [lessons,phases]
