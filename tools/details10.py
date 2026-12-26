from pathlib import Path
import numpy as np
from PIL import Image
import json
stats=[]
for group in ('lighting','machinery'):
 root=Path('views')/group
 a,b=[json.loads((root/v/'poses.json').read_text()) for v in ['9.3','10.0']]
 for key in a:
  assert a[key]==b[key],key
  if key=='map':continue
  old,new=[np.asarray(Image.open(root/v/(key+'.png')).convert('RGB'),dtype=np.float32)[103:510,30:-30] for v in ('9.3','10.0')]
  black=np.logical_and(new.max(axis=2)<6,old.max(axis=2)>28)
  stats.append([group,key,int(black.sum()),round(float(abs(old-new).mean()),4)])
print('Largest darkness changes',sorted(stats,key=lambda k:-k[2])[:5])
print('Same pose pairs',len(stats))
Path('benchmarks/details-10.0.json').write_text(json.dumps(stats,indent=2))
