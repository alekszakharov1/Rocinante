"""Audit material tags, image pairs and mesh compatibility with a prior export."""
from pathlib import Path
import numpy as np
from PIL import Image
import gzip,json,sys
def raw(root,name):
    return gzip.decompress((root/name).read_bytes())
root=Path('public')
layers=np.frombuffer(raw(root,'finishes.bin'),np.uint8).reshape((8,384,384,4))
assert all(layer[:,:,2].std()>5 for layer in layers)
def chunks(base):
    data=raw(base,'hull.bin')
    offset=0
    for layer,count,unique in json.loads((base/'manifest.json').read_text())['counts']:
        v=np.frombuffer(data,'<f4',count=unique*16,offset=offset).reshape((-1,16))
        offset+=unique*64
        ix=np.frombuffer(data,'<u2',count=count,offset=offset)
        offset+=(count+count%2)*2
        yield v,ix
    assert offset==len(data)
if len(sys.argv)>1:
    old=Path(sys.argv[1])
    for name in ('manifest.json','light.png','probes.png'):
        assert (root/name).read_bytes()==(old/name).read_bytes()
    tags={}
    for (a,ix),(b,jx) in zip(chunks(old),chunks(root),strict=True):
        assert np.array_equal(ix,jx)
        assert np.array_equal(a[:,:11],b[:,:11]) and np.array_equal(a[:,12:],b[:,12:])
        for u,w in zip(a[:,11],b[:,11]):
            if u!=w:
                assert (u,w) in ((0,9),(10,19),(2,8),(7,8)),(u,w)
                tags[int(u),int(w)]=tags.get((int(u),int(w)),0)+1
    print('Identical lighting, meshes, UVs and masks. Changed vertex tags:',tags)
old,new=[Path('views/materials',v) for v in ['10.0.1','10.1']]
poses=json.loads((old/'poses.json').read_text())
assert len(poses)==12 and poses==json.loads((new/'poses.json').read_text())
for name in poses:
    pair=[np.asarray(Image.open(d/(name+'.png')).convert('RGB'),dtype=np.float32) for d in [old,new]]
    assert all(im.shape==(600,1100,3) for im in pair)
    a,b=pair
    lost=np.sum((a.max(2)>32)&(b.max(2)<6))
    delta=np.abs(b-a).mean()
    print(name,'mean absolute channel difference',round(float(delta),2),'black dropouts',lost)
    assert lost==0 and .05<delta<20 and abs(b.mean()-a.mean())<7
