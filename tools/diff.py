"""Lossless screenshot comparison before and after the renderer optimization."""
from pathlib import Path
import numpy as np
from PIL import Image
import sys,json
versions=sys.argv[1:] or ['8.4','8.5']
left,right=(Path('views/9')/v for v in versions)
def read(p):return json.loads((p/'poses.json').read_text())
assert read(left)==read(right)
report={}
for key in read(left):
 a,b=(np.asarray(Image.open(p/(key+'.png')).convert('RGB'),dtype=np.int16) for p in (left,right))
 diff=np.abs(a-b)
 report[key]=dict(meanAbsolute=float(diff.mean()),maximum=int(diff.max()),changed=int((diff.max(2)>0).sum()))
 print(key,report[key])
Path('benchmarks/frames-'+'-'.join(versions)+'.json').write_text(json.dumps(report,indent=2)+'\n')
assert all(v['meanAbsolute']<.01 and v['changed']<100 for v in report.values())
