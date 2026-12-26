import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {readGeometry} from '../src/geometry.js'
import {Box3,Vector3} from 'three'
import assert from 'node:assert/strict'
const model=JSON.parse(readFileSync('public/manifest.json'))
const raw=gunzipSync(readFileSync('public/hull.bin'))
const mesh=readGeometry(model,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))
const code=readFileSync('src/render.js','utf8')
const xyz=key=>new Vector3(...code.split(key)[1].split(')')[0].split(',').map(Number))
const box=new Box3().setFromCenterAndSize(xyz('sill.translate('),xyz('const sill=new T.BoxGeometry('))
const moving=new Box3()
for(const [k,g] of mesh)if(k===6){
 g.computeBoundingBox();moving.union(g.boundingBox)
}
const gap=box.min.x-moving.max.x
assert(gap>.01)
assert(box.max.y<0&&box.min.y<=-.15)
assert(box.min.z<=-1.9&&box.max.z>=-.32)
console.log('Moving car to sill, minimum horizontal gap in mm',Math.round(1000*gap*10)/10)
