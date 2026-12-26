import {readGeometry} from '../src/geometry.js'
import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const root=process.argv[2]||'public'
const meta=JSON.parse(readFileSync(root+'/manifest.json'))
const raw=gunzipSync(readFileSync(root+'/hull.bin'))
const hull=readGeometry(meta,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))
 .map(([layer,g])=>{
  g.computeBoundingBox()
  return Object.assign(new T.Mesh(g),{deckLayer:layer})
 })
function hits(layer,origin,dir,length){
 const ray=new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...dir),0,length)
 return ray.intersectObjects(hull.filter(o=>o.deckLayer===layer||layer===13&&o.deckLayer===28),false).map(h=>h.distance)
}
const failures=[]
function check(ok,msg){
 if(!ok)failures.push(msg)
}
// Each ray meets one exterior face. Never choose a random depth winner.
for(const layer of [0,13]){
 const y=layer?3.2:0
 for(const x of [-.47,.31])for(const z of [-3.23,-3.65]){
  const h=hits(layer,[x,y+.1,z],[0,-1,0],.13)
  check(Math.abs(h[0]-.1)<1e-5&&(layer?h.length===1:h.length===2&&Math.abs(h[1]-.112)<1e-5),'plate '+[layer,x,z,h])
 }
}
for(let i=-2;i<=2;i++){
 for(const [y,n] of [[1.083,1],[1.098,1],[1.113,0],[1.13,1]]){
  const h=hits(13,[-4.27,3.2+y,-.573-i*.54+.162],[-1,0,0],.13)
  check(h.length===n,'cabinet '+[i,y,h])
 }
}
const side=1.306*.936-.263
for(const [layer,x,z,len] of [[0,3.117,-2.852,4.05],[1,-3.117,-.427,5.46],[1,3.117,1.738,2.078],
 [1,-2.083,-6.583,1.234],[1,1.25-side,4.453,1.694],[1,1.25+side,4.453,1.694]]){
 for(let j=0;j<7;j++)for(const s of [-1,1]){
  const origin=[x+.009,.899+j*.154-(layer?3.2:0),z+s*(len/2+.011)]
  const h=hits(layer,origin,[0,0,-s],.034)
  check(Math.abs(h[0]-.011)<1e-5&&h[1]>.024&&h.some(t=>Math.abs(t-.026)<1e-5),'pipe '+[...origin,h])
 }
}
assert.equal(failures.length,0,failures.length+' overlapping or misplaced surfaces\n'+failures.slice(0,8).join('\n'))
console.log('8 deck samples, 5 cabinet columns and 84 pipe ends clear.')
// Check the two tightest gaps in each open rack. Trace through the raised
// edge of the clamp, perpendicular to the pipe, 1 mm off the larger ring.
const sleeves=meta.decals.filter(([,id])=>/^line[0-6]$/.test(id))
assert.equal(sleeves.length,35)
for(const [layer,id,,,matrix] of sleeves){
 if(id!=='line3')continue
 const m=new T.Matrix4().fromArray(matrix)
 const z=matrix[14]
 const span=layer===0?4.05:z>3?1.694:z< -5.4?1.234:5.46
 const dir=new T.Vector3(0,0,-1).transformDirection(m).toArray()
 for(const sign of [-1,1]){
  const path=dy=>new T.Vector3(-.304*span+.035,sign*dy,.012).applyMatrix4(m).toArray()
  assert.equal(hits(layer,path(.094),dir,.14).length,0,'Collar gap blocked at '+z)
  for(const dy of [.092,.096])assert(hits(layer,path(dy),dir,.14).length,'Missing adjacent collar at '+z)
 }
}
console.log('35 numbered lines, 10 narrow collar gaps clear.')
// Look through every inter-pipe gap at both former post locations. A
// crossbar passing through a pipe might be invisible on a centreline ray.
for(const [layer,s,posts] of [[1,-1,[-1.32,0]],[0,1,[-4.05,-1.32]]]){
 for(const z of posts)for(let i=0;i<6;i++){
  const y=.891+.154*i-3.2*layer+(i===2?.06:i===3?.094:.077)
  const h=hits(layer,[s*3.04,y,z],[s,0,0],.115)
  assert.equal(h.length,0,'Post crosses inspection bay '+[layer,z,i])
 }
}
// Probe the two straight runs and the upper ferrule of each harness.
// Positive controls at the centre, negative controls on each side.
for(const layer of [0,1]){
 const probe=(x,y)=>hits(layer,[1.65-x,y-3.2*layer,(layer?-4.247:-4.3085)-.144],[0,0,1],.079)
 for(let i=0;i<4;i++){
  const x=.192+.044*i
  for(const [u,y] of [[-.267+.18*i,1.535],[x,1.799],[x,1.9]]){
   assert(probe(u,y).length,'Missing wire '+[layer,i,u,y])
   for(const sign of [-1,1])assert.equal(probe(u+sign*.021,y).length,0,'Merged wires '+[layer,i,u,y])
  }
 }
}
console.log('24 clear sight lines between pipes, both hatch wiring looms separated.')
// Sweep the full rectangular cover through its 945 mm vertical travel.
// Grow the slab by 2 mm on every side before testing the fixed triangles.
for(const layer of [0,1]){
 const z=layer?-4.247:-4.3085,y=-3.2*layer
 const cover=new T.Box3(new T.Vector3(1.275,y+.1645,z-.179),new T.Vector3(2.025,y+2.0005,z-.145)).expandByScalar(.002)
 const tri=new T.Triangle()
 for(const mesh of hull.filter(m=>m.deckLayer===layer&&cover.intersectsBox(m.geometry.boundingBox))){
  const {index,attributes:{position:p}}=mesh.geometry
  for(let i=0;i<(index?.count??p.count);i+=3){
   tri.a.fromBufferAttribute(p,index?index.getX(i):i)
   tri.b.fromBufferAttribute(p,index?index.getX(i+1):i+1)
   tri.c.fromBufferAttribute(p,index?index.getX(i+2):i+2)
   if(cover.intersectsTriangle(tri))assert.fail('Obstruction in cover travel '+JSON.stringify(tri))
  }
 }
}
console.log('03-A and 04-A cover sweeps clear including 2 mm margin.')
// Sweep actual vertices of every handle, seal and panel through its full
// translation. A conservative envelope catches obstructions between frames.
const {doors}=await import('../src/privacy.js')
for(const d of doors){
 for(const sign of d.side?[d.side]:[-1,1]){
  const layer=d.layer+Number(sign>0)
  const bounds=new T.Box3()
  for(const m of hull.filter(m=>m.deckLayer===layer))bounds.union(m.geometry.boundingBox)
  assert(!bounds.isEmpty())
  const path=bounds.clone().translate(new T.Vector3(d.dx*sign*d.travel,0,d.dz*sign*d.travel)).union(bounds).expandByScalar(.001)
  for(const m of hull.filter(m=>m.deckLayer===(d.deck===2?13:0)&&path.intersectsBox(m.geometry.boundingBox))){
   const {index,attributes:{position:p}}=m.geometry
   const t=new T.Triangle()
   for(let j=0;j<(index?.count??p.count);j+=3){
    t.a.fromBufferAttribute(p,index?index.getX(j):j)
    t.b.fromBufferAttribute(p,index?index.getX(j+1):j+1)
    t.c.fromBufferAttribute(p,index?index.getX(j+2):j+2)
    if(path.intersectsTriangle(t))assert.fail('Door pocket '+d.name+' '+JSON.stringify(t))
   }
  }
 }
}
console.log('Eight door leaves including grips have 1 mm clearance throughout.')

// A triangle must not interpolate between a planar UV and an arc-length UV.
let wrapped=0
for(const {geometry:g} of hull){
 const ids=g.index,uv=g.attributes.boundary
 for(let i=0;i<ids.count;i+=3){
  const first=uv.getW(ids.getX(i))<0
  assert.equal(uv.getW(ids.getX(i+1))<0,first)
  assert.equal(uv.getW(ids.getX(i+2))<0,first)
  if(first)wrapped++
 }
}
// Four steel runs per bay, with 16 sides and two triangles per quad.
const spans=[4.05,5.46,2.078,1.694,1.694,1.234].reduce((n,len)=>n+Math.ceil((len-.03)/.205),0)
assert.equal(wrapped,spans*4*16*2)
console.log(wrapped,'conduit triangles have continuous material coordinates.')
