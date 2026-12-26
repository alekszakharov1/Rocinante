"""Lossless vertex indexing for WebGL. Group the static hull by spatial cell."""
from pathlib import Path
import numpy as np
import gzip,json
root=Path(__file__).resolve().parents[1]/'public'
file=root/'hull.bin'
manifest=root/'manifest.json'
meta=json.loads(manifest.read_text())
if len(meta['counts'][0])==3: raise SystemExit('Mesh already indexed')
raw=gzip.decompress(file.read_bytes())
flat=np.frombuffer(raw,'<f4').reshape(-1,16)
groups={}
start=0
for layer,count in meta['counts']:
    v=flat[start:start+count].reshape(-1,3,16)
    groups.setdefault(layer,[]).append(v)
    start+=count
assert start==len(flat)
out=bytearray()
counts=[]
for layer,batches in groups.items():
    faces=np.concatenate(batches)
    if layer in (0,1,13):
        # A long wall should not enlarge the bounding box of all the small
        # fittings in its cell. Classify them separately and retain every face.
        p=faces[:,:,:3]
        x,y,z=p.mean(1).T
        level={0:0,1:-3.2,13:3.2}[layer]
        xcell=np.floor(x/1.82).astype(int)
        zcell=np.searchsorted([-7.35,-5.4,-3.84,-2.14,0,1.9,3.8,5.4],z)
        if layer==13:zcell=np.searchsorted([-7,-4.6,-2.14,1,4],z)
        large=(np.ptp(p,axis=1).max(axis=1)>1.65)
        key=np.where(large,1000+zcell,(xcell+12)*32+zcell*2+(y>level+1.48))
        order=np.argsort(key,kind='stable')
        batches=np.split(faces[order],np.flatnonzero(np.diff(key[order]))+1)
    for batch in batches:
        a=batch.reshape(-1,16)
        # Equality is on all 64 bytes, including lightmap coordinates, bevels
        # and material. Keep vertices in order of first use for cache locality.
        _,first,inverse=np.unique(a.view('V64').ravel(),return_index=True,return_inverse=True)
        perm=first.argsort()
        vertices=a[first[perm]]
        index=perm.argsort()[inverse].astype('<u2')
        assert len(vertices)<65536
        assert vertices[index].tobytes()==a.tobytes()
        counts.append([layer,len(a),len(vertices)])
        out.extend(vertices.tobytes())
        out.extend(index.tobytes())
        if len(out)%4:out.extend(b'\0\0')
print('Vertex/index buffers',len(raw),'->',len(out),'bytes;',len(counts),'batches')
meta['counts']=counts
file.write_bytes(gzip.compress(out,compresslevel=5,mtime=0))
manifest.write_text(json.dumps(meta,separators=(',',':')))
