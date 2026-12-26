"""Plan checking in centimetres, before importing any 05 geometry."""
import json, math
from pathlib import Path
import numpy as np
from scipy.ndimage import distance_transform_edt,label
room=json.loads(Path('src/plan.json').read_text())
grid=json.loads(Path('public/manifest.json').read_text())['passages']
r=grid['radius']
def top(x,z):
 col=round(x*100)+540
 row=grid['levels'][1][round(z*100)+950]
 return any(a<=col<b for a,b in zip(row[::2],row[1::2]))
x,z=room['landing']
hx,hz=room['hatch']
assert abs(hx-1.035)<.001 and abs(hz+6.705)<.001
assert abs(room['floor']+6.4)<.001
assert room['width']>=.90
assert all(top(x+i*.01,z) for i in range(17 if len(grid["levels"])==4 else 101))
assert room['face']-hx>=.40
assert hx-room['width']/2-.48>x
# Reserve a second strip for lid translation. It remains at floor level on 04.
u,v=np.meshgrid(np.arange(-240,241)/100,np.arange(-930,-169)/100)
def rectangle(a,b,c,d):
 return (a<=u)&(u<=c)&(b<=v)&(v<=d)
area=rectangle(-2.20,-9.04,2.20,-1.96)
area&=~rectangle(hx-.525,hz-.55,hx+.525,hz+.55)
for _,_,a,b,c,d,*rest in room['stations']:
 area&=~rectangle(a,b,c,d)
clearance=distance_transform_edt(area)/100
def where(x,z):return round(z*100)+930,round(x*100)+240
def validate(radius):
 ids,k=label(clearance>radius)
 group=ids[where(x,z)]
 assert group
 for key,title,*bounds,xx,zz in room['stations']:
  assert ids[where(xx,zz)]==group,key
 print(f'Diameter {2*radius:.3f} · connected centres {(ids==group).sum()/10000:.3f} m² · 6 stations')
validate(r)
validate(.375)
