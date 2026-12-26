// Independent depth check for one-pixel lines seen only when MSAA renders
// the sealed machinery space behind the solid floor of deck 04.
import * as T from 'three'
import {readFileSync as file} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {readGeometry} from '../src/geometry.js'
import assert from 'node:assert/strict'
const [all,isolated]=process.argv.slice(2).map(p=>JSON.parse(file(p)))
const raw=gunzipSync(file('public/hull.bin'))
const geom=readGeometry(JSON.parse(file('public/manifest.json')),raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))
const sets=[1,29].map(layer=>geom.filter(([k])=>k===layer).map(([,g])=>new T.Mesh(g)))
const camera=new T.PerspectiveCamera(90-15*384/216,384/216,.028,24)
const ray=new T.Raycaster(),p=new T.Vector2()
let checks=0,poses=0,gap=Infinity
for(const result of all){
 const {pose,count,black,largest,pixels}=result
 assert.equal(black,0)
 if(count<=42&&largest<=8)continue
 assert.match(pose.name,/^(upperHatch|hatch)Mid/)
 const other=isolated.find(t=>t.pose.name===pose.name)
 assert.deepEqual(other.pose,pose)
 assert(other.black===0&&other.count<=42&&other.largest<=8)
 assert.equal(pixels.length,count)
 poses++
 camera.position.set(pose.x,pose.y,pose.z)
 camera.rotation.set(pose.pitch,pose.yaw,0,'YXZ')
 camera.updateMatrixWorld()
 for(const n of pixels){
  for(const [a,b] of [[.375,.125],[.875,.375],[.125,.625],[.625,.875],[.5,.5]]){
   ray.setFromCamera(p.set((n%384+a)/192-1,(Math.floor(n/384)+b)/108-1),camera)
   const [front,back]=sets.map(group=>ray.intersectObjects(group,false)[0]?.distance??Infinity)
   if(isFinite(back)){assert(front<back,pose.name+' '+n);gap=Math.min(gap,back-front)}
   checks++
  }
 }
}
console.log(all.length,'views,',poses,'MSAA exceptions,',checks,'rays, minimum separation',gap,'m')
