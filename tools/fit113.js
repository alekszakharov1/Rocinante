import {readFileSync as read} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import * as T from 'three'
import {storage} from '../src/storage-view.js'
import {readGeometry} from '../src/geometry.js'
import {storageHit,inTravel,units} from '../src/lockers.js'
import {canStand} from '../src/passages.js'
const raw=gunzipSync(read('public/hull.bin')),meta=JSON.parse(read('public/manifest.json'))
const scene=new T.Scene(),s=storage(scene,new Map())
for(const [k,g] of readGeometry(meta,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))){
 g.computeBoundingBox();s.split(k,g,null)
}
s.finish()
for(const [i,u] of units.entries()){
 const group=scene.children[i]
 const b=new T.Box3().setFromObject(group,true)
 const p=u.z===undefined?{x:u.x,z:3.8,yaw:Math.PI,pitch:u.drawer?-.94:0}:{x:i===10?2.1:-2.16,z:u.z,yaw:i===10?-1.57:1.57,pitch:0}
 console.log(i,group.children.length,b.min.toArray().map(a=>a.toFixed(3)),b.max.toArray().map(a=>a.toFixed(3)))
 assert(!b.isEmpty())
 assert(canStand(meta.passages,u.deck||0,p.x,p.z))
 assert(!inTravel(i,p.x,p.z))
 assert.equal(storageHit(p,u.deck||0),i)
}
for(const i of [10,11]){
 const g=scene.children[i].children[0].geometry
 const p=g.attributes.position
 const errors=[]
 for(let j=0;j<p.count;j++)if(Math.abs(p.getZ(j)-units[i].z)>(i===10?.4253:.5734))errors.push([p.getX(j),p.getY(j),p.getZ(j)])
 assert.equal(errors.length,0)
}
