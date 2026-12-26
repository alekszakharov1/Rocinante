import * as T from 'three'
import {readGeometry} from '../src/geometry.js'
import {readFileSync as read} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const raw=gunzipSync(read('public/hull.bin'))
const geo=readGeometry(JSON.parse(read('public/manifest.json')),raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))
const targets=geo.map(([k,g])=>[k,new T.Mesh(g)])
let checked=0
for(const [k,id,w,h,m] of JSON.parse(read('public/manifest.json')).decals){
 if(!/^(passage|horse|fasteners|seat|chart|bunk[1-4])$/.test(id))continue
 checked++
 const mat=new T.Matrix4().fromArray(m),dir=new T.Vector3(0,0,-1).transformDirection(mat)
 const distances=[]
 for(const x of [0,-.43,.43])for(const y of [0,-.43,.43]){
  const pos=new T.Vector3(x*w,y*h,0).applyMatrix4(mat).addScaledVector(dir,-.01)
  const hit=new T.Raycaster(pos,dir,0,.06).intersectObjects(targets.filter(([i])=>i===k).map(t=>t[1]),false)[0]
  distances.push(hit?Math.round(hit.distance*10000-100):999)
 }
 assert(distances.every(d=>d>=4&&d<=12),id+" offsets (0.1 mm) "+distances)
}
assert.equal(checked,11)
console.log(checked,'labels, 9 support samples each, clearance 0.4–1.2 mm')
