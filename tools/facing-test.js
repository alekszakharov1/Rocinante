// Sweep both sides of the cache limits. Every original, front-facing
// triangle that can intersect the frustum must be in the uploaded index list.
import * as T from 'three'
import {indexFacing} from '../src/facing.js'
import {readGeometry} from '../src/geometry.js'
import {readFileSync as read} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const raw=gunzipSync(read('public/hull.bin'))
const geo=readGeometry(JSON.parse(read('public/manifest.json')),raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))
const cam=new T.PerspectiveCamera(63,16/9,.028,24),frustum=new T.Frustum()
const vp=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
const u=new T.Vector3(),v=new T.Vector3(),r=new T.Vector3()
let tested=0,required=0
for(const [layer,g] of geo){
 if(![0,1,13,29].includes(layer))continue
 const mesh=new T.Mesh(g)
 indexFacing(mesh)
 if(!mesh.userData.faceEye)continue
 g.computeBoundingSphere()
 const indices=g.index.array.slice(),out=g.index.array,p=g.attributes.position
 const at=g.boundingSphere.center
 for(const [shift,angle,aspect] of [[0,0,16/9],[.119,.074,16/9],[-.119,-.074,16/9],[.12,.08,16/9],[.08,.04,.5],[.04,.04,2.4]]){
  cam.aspect=aspect
  cam.fov=Math.max(63,Math.min(83,90-aspect*15))
  cam.updateProjectionMatrix()
  cam.position.set(at.x+shift,at.y+.35,at.z+.88)
  cam.rotation.set(-.22,1.08+angle,0,'YXZ')
  cam.updateMatrixWorld()
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  mesh.userData.faceEye(cam.position,frustum,cam)
  let j=0
  for(let i=0;i<indices.length;i+=3){
   tested++
   const keep=j<g.drawRange.count&&indices[i]===out[j]&&indices[i+1]===out[j+1]&&indices[i+2]===out[j+2]
   if(keep)j+=3
   a.fromBufferAttribute(p,indices[i])
   b.fromBufferAttribute(p,indices[i+1])
   c.fromBufferAttribute(p,indices[i+2])
   if(u.subVectors(b,a).cross(v.subVectors(c,a)).dot(r.subVectors(cam.position,a))<=0)continue
   if(frustum.planes.some(plane=>plane.distanceToPoint(a)<0&&plane.distanceToPoint(b)<0&&plane.distanceToPoint(c)<0))continue
   required++
   assert(keep,'Missing triangle at '+[layer,at.toArray(),i,angle,shift,aspect])
  }
 }
}
assert(required>1000)
console.log(tested,'triangles checked;',required,'potentially visible triangles retained.')
