"""Measure movement of surface detail independent of illumination gradients."""
import numpy as np
from PIL import Image,ImageFilter
from pathlib import Path
def detail(name):
    with Image.open(root/(name+'.png')) as im:
        g=im.convert('L')
        return np.asarray(g,float)-np.asarray(g.filter(ImageFilter.GaussianBlur(2)),float)
def track(a,b,region,axis,limits):
    start,end=detail(a),detail(b)
    x,y,w,h=region
    patch=start[y:y+h,x:x+w].flatten()
    def score(i):
        u,v=(x+i,y) if axis=='x' else (x,y+i)
        other=end[v:v+h,u:u+w].flatten()
        return np.corrcoef(patch,other)[0,1]
    shift=max(range(*limits),key=score)
    print(root.name,a,'stationary',round(score(0),3),'travel',shift,'px','correlation',round(score(shift),3))
    return shift,score(shift)
for version in ['10.1','10.1.1']:
    root=Path('views/corner')/version
    if not (root/'slide.png').exists():continue
    shift,r=track('panel','moving',(390,318,320,77),'y',(-3,151))
    dx,rx=track('door','slide',(508,482,105,47),'x',(-3,231))
    if version=='10.1.1':
        assert 119<shift<136 and r>.6
        assert 175<dx<222 and rx>.5
