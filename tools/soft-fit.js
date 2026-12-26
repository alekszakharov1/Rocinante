// Test the indexed, shipped mesh. Cast through both sides of each sewn belt
// and the duvet below it, and verify that the ends enter the hardware.
import {readGeometry} from '../src/geometry.js'
import {gunzipSync} from 'node:zlib'
import {readFileSync as file} from 'node:fs'
import {strict as assert} from 'node:assert'
import * as T from 'three'
const raw=gunzipSync(file('public/hull.bin'))
const groups={12:[],18:[],5:[]}
for(const [layer,g] of readGeometry(JSON.parse(file('public/manifest.json')),raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))){
 if(![0,13].includes(layer))continue
 const {position:p,finish:f,boundary:b}=g.attributes
 for(let i=0;i<g.index.count;i+=3){
  const first=g.index.getX(i),kind=f.getW(first)
  if(!(kind in groups))continue
  if(kind===18&&b.getZ(first)<.04)continue
  for(let j=0;j<3;j++){
   const k=g.index.getX(i+j)
   groups[kind].push(p.getX(k),p.getY(k),p.getZ(k))
  }
 }
}
for(const [key,coords] of Object.entries(groups)){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 groups[key]=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}))
}
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0)
const heights=k=>ray.intersectObject(groups[k],false).map(h=>h.point.y)
const gaps=[]
let count=0,ends=0
function belt(x,y,z,half,drop,medical=false,axis='x'){
 count++
 const cast=(u,v)=>{
  ray.set(new T.Vector3(x+(axis==='x'?u:v),y+.09,z+(axis==='x'?v:u)),down)
  ray.far=.19
 }
 for(const v of [-.032,-.004,.032])for(const fraction of [-.79,-.46,-.08,.38,.72]){
  cast(half*fraction,v)
  const tape=heights(18)
  assert(tape.length>=2,'Belt is not closed '+[x,y,z,v,fraction])
  const cloth=heights(12)
  assert(cloth.length,'Missing cover '+[x,y,z,v,fraction])
  const gap=Math.min(...tape)-cloth[0]
  assert(gap>-.004&&gap<.006,'Gap under belt '+[x,y,z,v,fraction,gap])
  gaps.push(gap)
 }
 for(const s of [-1,1]){
  if(axis==='x'&&half===.474&&s<0)continue // rear anchor behind liner
  cast(s*(half+(medical?.008:0)),.002)
  ray.far=drop+.16
  const hardware=heights(5)
  assert(hardware.some(h=>Math.abs(h-(y-drop))<.047),'Anchor '+[x,y,z,s,hardware])
  ends++
 }
}
for(const s of [-1,1]){
 for(const f of [0,1])for(const a of [-.268,.394])
  belt(-3.29,.165+f*1.143+.309,-2.698-s*1.193-a,.474,.214)
 for(const [x,z] of [[3.97,1.185],[2.7,4.105]])for(const a of [.948,1.876])
  belt(s*x,4.062,z+a,.5345,.304)
 for(const a of [1.128,1.832,2.432])belt(s*1.99,4.054,-9.09+a,.517,.23,true)
}
for(const a of [.025,.681])belt(-1.973+a,.782,-7.738,.675,.266,false,'z')
console.log(count,'belts;',ends,'accessible anchors;',gaps.length,'cross sections. Interface limits in mm:',Math.min(...gaps)*1000,Math.max(...gaps)*1000)
