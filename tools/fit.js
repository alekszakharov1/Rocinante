import {readGeometry,marking} from '../src/geometry.js'
import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const meta=JSON.parse(readFileSync('public/manifest.json'))
const raw=gunzipSync(readFileSync('public/hull.bin'))
const meshes=readGeometry(meta,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length)).map(([layer,geometry])=>{
 const g=geometry.index?geometry.toNonIndexed():geometry
 const mesh=new T.Mesh(g)
 mesh.userData.layer=layer
 return mesh
})
// Printed markings must have a backing surface across the patch, including its edges.
let checked=0
for(const [k,id,w,h,m] of meta.decals){
 if(!/^(voltsDial|ampsDial|line[0-6]|valve[0-3]|montana|belt|sealLog|marsMap|seal[012]|pilotCard|shiftCard|brew|galSector|pantry[0-3]|hygiene|wash|washer|used|vac|enamel|ladder|to03|trace|scan|pump|parts|orbit|amos|alex|pharmacy|triage|bedA|bedB|reserve|medbay|lift02|landing2|linen|linenA|linenB|drive03|drive04|driveLabel|lift03|lift04|landing3|landing4|head|owners|cabin|suits|plant|loops|up04|flowA|flowB|buses|plantView|filter|spares05|isolate|workshop|return|loop|scope|panel|service|cargo|lock|airlock|equalize|pressure|outer|stripe|stores|photo|note|wear|freight|lockSerial|lid[123]|case[123])$/.test(id))continue
 const matrix=new T.Matrix4().fromArray(m),n=new T.Vector3(0,0,-1).transformDirection(matrix)
 const observations=[]
 for(const x of [-.47,0,.47])for(const y of [-.46,0,.46]){
  if(id.endsWith("Dial")&&Math.hypot(x,y)>.5)continue
  const start=new T.Vector3(w*x,h*y,0).applyMatrix4(matrix).addScaledVector(n,-.00001)
  const ray=new T.Raycaster(start,n,0,.001)
  const hits=ray.intersectObjects(meshes.filter(mesh=>mesh.userData.layer===k),false)
  observations.push(hits.length?(hits[0].distance-.00001)*1000:1e4)
 }
 const max=Math.max(...observations)
 assert(max<.95, id+' is unsupported at '+m.slice(12,15).join(', '))
 checked++
}
assert(checked>20)
const counters=meta.walls.filter(([level,x,z])=>!level&&Math.abs(x)>2.8&&z>2)
const lockers=meta.walls.filter(([level,x,z])=>!level&&z>5)
assert.equal(counters.length,2)
assert.equal(lockers.length,5)
for(const [,x,z,w,d] of counters)for(const [,cx,cz,cw,cd] of lockers){
 assert(Math.abs(x-cx)-(w+cw)/2>.1 && Math.abs(z-cz)-(d+cd)/2>.1,'Cabinet corner clearance')
}
console.log(checked,'markings supported. Both galley corners clear.')

// Conservative clearance check for the straight vertical portion of each transfer.
// Measure to triangle bounding boxes. The hatch is retracted, the moving car is
// excluded from the fixed shaft, and the landing doors are shut during travel.
function clearShaft(x,z,name,base=0){
 let nearest=Infinity
 for(const mesh of meshes){
  const k=mesh.userData.layer
  if(k===6)continue
  const p=mesh.geometry.attributes.position
  const dx=k===(base?14:4)?-1.62:0,dz=k===30?-1.047:0
  for(let i=0;i<p.count;i+=3){
   if(Math.min(p.getY(i),p.getY(i+1),p.getY(i+2))>base+1.91||
      Math.max(p.getY(i),p.getY(i+1),p.getY(i+2))<base-3.12)continue
   const gap=(u,a,b,c)=>Math.max(0,Math.min(a,b,c)-u,u-Math.max(a,b,c))
   const a=gap(x-dx,p.getX(i),p.getX(i+1),p.getX(i+2))
   const b=gap(z-dz,p.getZ(i),p.getZ(i+1),p.getZ(i+2))
   nearest=Math.min(nearest,a*a+b*b)
  }
 }
 assert.ok(nearest>=(base===-3.2?.29:.45)**2,name+' clearance '+Math.sqrt(nearest))
 console.log(name,'fixed radial clearance',Math.sqrt(nearest).toFixed(3),'m')
}
clearShaft(1.65,-3.175,'Ladder')
clearShaft(-.98,-1.11,'Lift')

clearShaft(1.65,-3.175,'Upper ladder',3.2)
clearShaft(-.98,-1.11,'Upper lift',3.2)
clearShaft(1.035,-6.705,'Machinery ladder',-3.2)

// Crate collision boxes include the projecting hardware.
const cargo=meta.walls.filter(([k,x,z])=>k===1&&[-3.38,.55,1.59,-.52].includes(z))
assert.equal(cargo.length,8)
for(const [,x,z,w,d] of cargo){
 assert(w<=1.2 && d<=.90,'Module exceeds planned footprint')
 assert(Math.abs(x+.96)>(1.6+w)/2||Math.abs(z+1.11)>(1.64+d)/2,'Crate intersects lift')
}
console.log(cargo.length,'crates within 1.20 × 0.90 m, clear of shaft')

// Both former dead ends must stay reachable. Guard rails, walls and doors must
// continue to stop a pedestrian, even if the deck mesh is rebuilt.
const {canStand}=await import('../src/passages.js')
const {passages}=meta
for(const [deck,x,z] of [[0,-2.53,-5.91],[0,.58,-7.8],[0,2.1,-6.8],[0,-2.21,-.91],[1,1.25,6.3],[1,-1.84,4.07],[1,0,-7.16],[1,1.74,1.73]]){
 assert(canStand(passages,deck,x,z),'No access to '+[deck,x,z])
}
for(const deck of [0,1]){
 for(let x=0;x<=240;x++)assert(canStand(passages,deck,x/100,-4.9),'Service aisle blocked')
 assert(!canStand(passages,deck,1.65,-4.22))
 assert(!canStand(passages,deck,-.96,-1.11))
 assert(canStand(passages,deck,1.65,-2.063))
 assert(canStand(passages,deck,.68,-1.11))
}
assert(!canStand(passages,0,-2.91,-5.91))
assert(!canStand(passages,0,1.65,-3.31))
assert(!canStand(passages,0,-1.38,-7.6))
assert(!canStand(passages,1,-1.65,-3.38))
assert(!canStand(passages,1,1.25,3.29,0))
assert(canStand(passages,1,1.25,3.29,1))
console.log('Crew passage, service bays, furnishings and door states OK')
for(const [x,z] of [[-.24,-8.12],[-2.65,-1.31],[2,-.31],[1.51,2.5],[-1.51,2.5],[0,5.5],[.41,-1.11],[1.65,-2.063],[2.94,-3.3]]){
 assert(canStand(passages,2,x,z),'No access to '+[x,z])
}
for(const [x,z] of [[-1.99,-7.5],[1.99,-7.5],[3.97,2.4],[-3.97,2.4],[1.65,-3.31],[-.96,-1.11]]){
 assert(!canStand(passages,2,x,z),'Walked through a bed or shaft at '+[x,z])
}
console.log('Deck 02 access, bunks and both shaft landings OK')

const {doors,doorNear,hitsDoor}=await import('../src/privacy.js')
const open=doors.map(()=>1)
for(const [i,d] of doors.entries()){
 const shut=[...open]
 shut[i]=0
 assert(canStand(passages,d.deck,d.x,d.z))
 assert(!hitsDoor(d.deck,d.x,d.z,open,open,.236))
 assert(hitsDoor(d.deck,d.x,d.z,open,shut,.236))
 assert(hitsDoor(d.deck,d.x,d.z,shut,open,.236))
 assert(hitsDoor(d.deck,d.x,d.z,shut,shut,.236))
 for(const side of [-1,1]){
  const x=d.x-d.dz*side*.41,z=d.z+d.dx*side*.41,yaw=d.yaw+(side>0?0:Math.PI)
  assert(canStand(passages,d.deck,x,z),'No access to '+[i,x,z])
  assert(!hitsDoor(d.deck,x,z,shut,shut,.236))
  assert.equal(doorNear(d.deck,{x,z,yaw},open),i)
  assert.equal(doorNear(d.deck,{x,z,yaw},shut),i)
  assert.notEqual(doorNear(d.deck,{x:d.x,z:d.z,yaw},open),i)
 }
}
for(const [x0,z0,x1,z1] of [[2.98,-2.1,2.98,-3.51],[2.98,-3.51,4.35,-3.51],[4.35,-3.51,4.35,-5.48],[4.35,-5.48,4.62,-5.48],[4.62,-5.48,4.62,-8.17]]){
 for(let j=0;j<=300;j++){
  const x=x0+(x1-x0)*j/300,z=z0+(z1-z0)*j/300
  assert(canStand(passages,2,x,z),'Shower approach blocked at '+[x,z])
 }
}
console.log(doors.length,'sliding doors tested from both sides. Shower approach clear.')

// Check the actual curved sticker vertices and the centre of every face.
const tins=meta.decals.filter(([,id])=>/^tin[0-3]$/.test(id))
assert.equal(tins.length,8)
for(const [k,id,w,h,m] of tins){
 const g=marking(id,w,h).toNonIndexed(),p=g.attributes.position
 const matrix=new T.Matrix4().fromArray(m),n=new T.Vector3(0,0,-1).transformDirection(matrix)
 const panels=meshes.filter(mesh=>mesh.userData.layer===k)
 for(let i=0;i<p.count;i+=3){
  const tri=[i,i+1,i+2].map(j=>new T.Vector3().fromBufferAttribute(p,j).applyMatrix4(matrix))
  const centre=new T.Vector3().add(tri[0]).add(tri[1]).add(tri[2]).multiplyScalar(1/3)
  for(const sample of [...tri,centre]){
   const hit=new T.Raycaster(sample,n,0,.001).intersectObjects(panels,false)[0]
   assert(hit && hit.distance>.00015 && hit.distance<.00048,id+' label clearance at '+sample.toArray())
  }
 }
}
console.log(tins.length,'faceted food labels fit their sleeves')

// Sweep a padded box around the entire moving leaf, including its window
// moulding. A clear path for the bounding box guarantees clearance at all
// intermediate positions, not just at the two stops.
const {airlockTravel}=await import('../src/standard.js')
const sweep=new T.Box3()
for(const mesh of meshes.filter(m=>m.userData.layer===2)){
 mesh.geometry.computeBoundingBox()
 sweep.union(mesh.geometry.boundingBox)
}
assert(!sweep.isEmpty())
assert(sweep.max.x-airlockTravel<=1.25-1.496/2,'Leaf still in the open doorway')
sweep.min.x-=airlockTravel
sweep.expandByScalar(.003)
const tri=new T.Box3(),point=new T.Vector3()
for(const mesh of meshes.filter(m=>m.userData.layer===1)){
 const p=mesh.geometry.attributes.position
 for(let i=0;i<p.count;i+=3){
  tri.makeEmpty()
  for(let j=0;j<3;j++)tri.expandByPoint(point.fromBufferAttribute(p,i+j))
  if(tri.intersectsBox(sweep))assert.fail('Airlock track blocked at '+tri.min.toArray())
 }
}
console.log('Airlock leaf and window clear for the full travel, including 3 mm margin.')
for(const z of [-8.7,-6.76]){
 for(let i=48;i<=256;i++)assert(canStand(passages,0,-i/100,z),'Blocked alongside double berth')
}
for(let i=46;i<=65;i++)for(let j=676;j<=870;j++)assert(canStand(passages,0,-i/100,-j/100),'Foot of double berth blocked')
assert.equal(meta.airlockTravel,airlockTravel)
console.log('Both sides of the double berth and foot clearance OK.')
