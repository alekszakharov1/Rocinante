"""Generate compact walkable rows from the same world-space triangles sent to Three.js."""
import json, gzip
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt,label

root=Path(__file__).resolve().parents[1]/'public'
scale=100
origin=(540,950)
radius=.236

def projection(root,deck):
    raw=gzip.decompress((root/'hull.bin').read_bytes())
    pieces=[]
    offset=0
    for layer,count,*index in json.loads((root/'manifest.json').read_text())['counts']:
        n=index[0] if index else count
        p=np.frombuffer(raw,dtype='<f4',count=n*16,offset=offset).reshape(-1,16)[:,:3]
        offset+=n*64
        if index:
            p=p[np.frombuffer(raw,dtype='<u2',count=count,offset=offset)]
            offset+=(count+count%2)*2
        if 18<=layer<28:continue  # Runtime handles sliding privacy doors.
        if layer==2:
            p=p.copy()
            p[:,0]-=data['airlockTravel']
        pieces.append(p)
    assert offset==len(raw)
    vertices=np.concatenate(pieces)
    tri=vertices.reshape(-1,3,3)
    tri[:,:,1]+=(0,3.2,-3.2,6.4)[deck]
    # Ignore shallow floor trim, include fixtures in the head/shoulder envelope.
    tri=tri[(tri[:,:,1].max(1)>.06)&(tri[:,:,1].min(1)<1.86)]
    field=Image.new('L',(1081,1721),255)
    pen=ImageDraw.Draw(field)
    for coords in np.rint(tri[:,:,[0,2]]*scale+origin).astype(np.int32).reshape(-1,6).tolist():
        pen.polygon(coords,fill=0)
    # Reserve the hatch opening and the sweep of the horizontal service handle.
    if deck==1: pen.rectangle((815,1055,825,1180),fill=0)
    elif deck!=3: pen.rectangle((626,550,784,688),fill=0)
    if deck in (1,3):pen.rectangle((591,225,695,333),fill=0)
    return np.asarray(field)

def reachable(field,deck):
    # Keep only space connected to the landing, excluding hull cavities and exterior.
    groups,_=label(distance_transform_edt(field)>=radius*scale)
    group=groups[280,544] if deck==3 else groups[744,705]
    assert group and not np.any(groups[0]==group)
    return groups==group

def rows(mask):
    return [np.flatnonzero(np.diff(row,prepend=False,append=False)).tolist() for row in mask]

if __name__=='__main__':
    manifest=root/'manifest.json'
    data=json.loads(manifest.read_text())
    levels=[]
    for deck in (0,1,2,3):
        field=projection(root,deck)
        mask=reachable(field,deck)
        print('Walkable centres 0%d: %.2f m²'%((3,4,2,5)[deck],mask.sum()/scale**2))
        levels.append(rows(mask))
    data['passages']=dict(scale=scale,origin=origin,radius=radius,levels=levels)
    manifest.write_text(json.dumps(data,separators=(',',':')))
