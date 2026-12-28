import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import * as T from 'three'
import {readGeometry} from '../src/geometry.js'
import {travel} from '../src/freight.js'

const meta=JSON.parse(readFileSync('public/manifest.json','utf8'))
const raw=gunzipSync(readFileSync('public/hull.bin'))
const chunks=readGeometry(meta,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))
const headroom=JSON.parse(readFileSync('src/headroom.json','utf8'))

// 1. Deck 05 typical ceiling height must match planned 2.80 m (0.40 m slab to deck 04).
assert.equal(headroom[3].mode,2800,`Expected deck 05 headroom mode 2800 mm, got ${headroom[3].mode}`)
console.log(`Deck 05 ceiling mode: ${headroom[3].mode} mm (2,80 м, gap 0,40 м)`)

// 2. Deck 03 galley rib at z = 2.70 must not pierce upper cabinet doors or backsplash.
const ribHits=[]
for(const [k,g] of chunks){
 if(k!==0)continue
 const p=g.attributes.position,f=g.attributes.finish,idx=g.index
 const n=idx?idx.count:p.count
 for(let i=0;i<n;i+=3){
  const ia=idx?idx.getX(i):i,ib=idx?idx.getX(i+1):i+1,ic=idx?idx.getX(i+2):i+2
  const xs=[p.getX(ia),p.getX(ib),p.getX(ic)]
  const ys=[p.getY(ia),p.getY(ib),p.getY(ic)]
  const zs=[p.getZ(ia),p.getZ(ib),p.getZ(ic)]
  if(Math.max(...zs)<2.52||Math.min(...zs)>2.88)continue
  const col=[f.getX(ia),f.getY(ia),f.getZ(ia)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')
  const minAbsX=Math.min(...xs.map(Math.abs))
  const maxAbsX=Math.max(...xs.map(Math.abs))
  const minZ=Math.min(...zs),maxZ=Math.max(...zs),minY=Math.min(...ys),maxY=Math.max(...ys)
  const inUpperBrace=maxY>=1.85&&minY<=2.45&&minAbsX<2.72&&maxAbsX>2.4
  const inBacksplashPost=minZ>=2.585&&maxZ<=2.815&&minY>=1.05&&maxY<=1.72&&minAbsX<3.105&&maxAbsX>3.105&&(col==='080c11'||col==='212930')
  const inRedCollar=(col==='b95127'||col==='7c1505')&&minAbsX<2.72&&maxY>=1.74&&minY<=2.55&&maxAbsX>2.45
  if(inUpperBrace||inBacksplashPost||inRedCollar){
   ribHits.push({col,x:xs.map(v=>+v.toFixed(3)),y:ys.map(v=>+v.toFixed(3)),z:zs.map(v=>+v.toFixed(3))})
  }
 }
}
assert.equal(ribHits.length,0,`Galley z=2.70 rib/collar protrudes: ${JSON.stringify(ribHits.slice(0,5))}`)
console.log('Galley z=2.70 rib clearance (port & starboard): 0 protruding triangles')

// 3. Verify decals: four valve0..3 plaques on layer 29, two pantry3 (CUPS) and two food (RATIONS) on layer 0.
const valves=meta.decals.filter(([k,id])=>k===29&&/^valve[0-3]$/.test(id)).map(([,id])=>id).sort()
assert.deepEqual(valves,['valve0','valve1','valve2','valve3'])
const pantry3=meta.decals.filter(([k,id,,,m])=>k===0&&id==='pantry3'&&m[13]>1.8&&m[14]>0)
assert.equal(pantry3.length,2,`Expected 2 CUPS (pantry3) labels on galley upper cabinets, got ${pantry3.length}`)
assert(pantry3.some(([, , , , m])=>m[12]<0)&&pantry3.some(([, , , , m])=>m[12]>0),'Expected pantry3 on both port and starboard')
const foods=meta.decals.filter(([k,id,,,m])=>k===0&&id==='food'&&m[13]>1.8&&m[14]>0)
assert.equal(foods.length,2,`Expected 2 RATIONS (food) labels on galley upper cabinets, got ${foods.length}`)
console.log('Decals OK: valve0..3 on deck 05, 2× CUPS (pantry3) and 2× RATIONS (food) in galley')

// 4. Exact triangle-triangle interior penetration check across moving assemblies.
const e1=new T.Vector3(),e2=new T.Vector3(),h=new T.Vector3(),s=new T.Vector3(),q=new T.Vector3(),dir=new T.Vector3()
function segHitsTri(p0,p1,a,b,c,eps=5e-4){
 dir.subVectors(p1,p0)
 e1.subVectors(b,a)
 e2.subVectors(c,a)
 h.crossVectors(dir,e2)
 const det=e1.dot(h)
 if(Math.abs(det)<1e-9)return false
 const inv=1/det
 s.subVectors(p0,a)
 const u=inv*s.dot(h)
 if(u<eps||u>1-eps)return false
 q.crossVectors(s,e1)
 const v=inv*dir.dot(q)
 if(v<eps||u+v>1-eps)return false
 const t=inv*e2.dot(q)
 return t>eps&&t<1-eps
}
function trisIntersect(t1,t2){
 for(const [p,r] of [[t1.a,t1.b],[t1.b,t1.c],[t1.c,t1.a]])if(segHitsTri(p,r,t2.a,t2.b,t2.c))return true
 for(const [p,r] of [[t2.a,t2.b],[t2.b,t2.c],[t2.c,t2.a]])if(segHitsTri(p,r,t1.a,t1.b,t1.c))return true
 return false
}
function extractTris(layers,offset=new T.Vector3()){
 const list=[]
 for(const [k,g] of chunks){
  if(!layers.includes(k))continue
  const p=g.attributes.position,idx=g.index
  const n=idx?idx.count:p.count
  for(let i=0;i<n;i+=3){
   const a=new T.Vector3().fromBufferAttribute(p,idx?idx.getX(i):i).add(offset)
   const b=new T.Vector3().fromBufferAttribute(p,idx?idx.getX(i+1):i+1).add(offset)
   const c=new T.Vector3().fromBufferAttribute(p,idx?idx.getX(i+2):i+2).add(offset)
   list.push({a,b,c,box:new T.Box3().setFromPoints([a,b,c])})
  }
 }
 return list
}
function checkSweep(name,movingLayers,staticLayers,delta,steps=[0,.25,.5,.75,1]){
 const stat=extractTris(staticLayers)
 for(const t of steps){
  const mov=extractTris(movingLayers,delta.clone().multiplyScalar(t))
  const bounds=new T.Box3()
  for(const m of mov)bounds.union(m.box)
  const near=stat.filter(st=>st.box.intersectsBox(bounds))
  let hits=0
  for(const m of mov)for(const st of near)if(m.box.intersectsBox(st.box)&&trisIntersect(m,st))hits++
  assert.equal(hits,0,`${name} @ t=${t}: ${hits} triangle intersections`)
 }
 console.log(`${name}: 0 intersections (${steps.length} poses)`)
}

checkSweep('03-A cover (11 vs 0,3)',[11],[0,3],new T.Vector3(0,-.945,0))
checkSweep('04-A cover (12 vs 1,3)',[12],[1,3],new T.Vector3(0,-.945,0))
checkSweep('04-B cover (5 vs 1)',[5],[1],new T.Vector3(0,0,-.678))
checkSweep('05-PLANT hatch (30 vs 1,31,29)',[30],[1,31,29],new T.Vector3(0,0,-1.047))
checkSweep('M-02 drawer (28 vs 13)',[28],[13],new T.Vector3(travel,0,0),[0,1])
console.log('fit114 OK')
