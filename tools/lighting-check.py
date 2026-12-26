"""Check the actual walkthrough frames. Compare the same camera and surface."""
import json
from pathlib import Path
from PIL import Image
import numpy as np
root=Path('views/lighting')
old,new=root/'9.1.1',root/'9.1.2'
poses=json.loads((new/'poses.json').read_text())
assert poses==json.loads((old/'poses.json').read_text())
assert poses['closed']==poses['open']
def frame(folder,name):
 return np.asarray(Image.open(folder/(name+'.png')).convert('RGB'),dtype=np.float32)
rows={}
for name in poses:
 a,b=frame(old,name),frame(new,name)
 assert a.shape==b.shape==(700,1120,3)
 x,y=a[100:595,55:-55],b[100:595,55:-55]
 empty=(y.max(axis=2)<6).mean()
 assert empty<max(.04,(x.max(axis=2)<6).mean()+.006),(name,empty)
 delta=np.abs(x-y).mean()
 rows[name]={'meanAbsoluteDifference':float(delta),'darkPixels':float(empty)}
 print(name,round(float(delta),3),round(float(empty),4))
# Same deck strip at the cargo side of the door. Exclude its moving face.
# The large change in the opening itself is deliberately outside this mask.
def threshold(folder):
 def region(name):return frame(folder,name)[541:551,423:697].mean(axis=(0,1))
 return region('open')-region('closed')
print('Threshold RGB change',threshold(old),threshold(new))
assert threshold(new).min()>8 and threshold(new)[0]>threshold(new)[2]
assert rows['pad']['meanAbsoluteDifference']>3
Path('benchmarks/lighting-9.1.2.json').write_text(json.dumps(rows,indent=2)+'\n')
