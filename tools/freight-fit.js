import {size,travel,drawerZ,obstructs} from '../src/freight.js'
import {canStand} from '../src/passages.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const grid=JSON.parse(readFileSync('public/manifest.json')).passages
const [w,h,d]=size,r=grid.radius
// Rotation about the walk centre cannot move the packaging out of its collision disk.
assert(Math.hypot(w/2,d/2+.09)<r)
assert(d+.02<.495&&w+.02<.502)
assert(.405-(d+.02)/2>r)
assert(.405+(d+.02)/2<.68)
assert(.099+.012<w/2)
assert(d+.02<.306&&w<.444&&h<.196)
assert(-4.424+travel-.151-d/2> -4.426)
for(const [deck,x,z] of [[1,.41,1.59],[1,.46,-1.11],[2,-3.28,drawerZ],[2,-2.65,-1.31]]){
 assert(canStand(grid,deck,x,z))
 for(let i=0;i<32;i++)for(const u of [-w/2,w/2])for(const v of [.09-d/2,.09+d/2]){
  const a=i*Math.PI/16
  assert(Math.hypot(u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a))<r)
 }
}
for(let i=1;i<=100;i++){
 const job={stage:9,drawer:i/100}
 assert(obstructs(job,-4.05,drawerZ,r))
 assert(!obstructs(job,-3.28,drawerZ,r))
 assert(!obstructs(job,-3.715,drawerZ,r))
}
console.log('Case, lift, turning envelope and full drawer stroke OK',r)
