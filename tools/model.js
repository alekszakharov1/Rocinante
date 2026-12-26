import {cutPockets} from './pockets.js'
import {airlockTravel} from '../src/standard.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {trimmer} from './trim.js'
import {build} from './ship.js'

const V=T.Vector3, SIZE=2096, density=+process.env.DENSITY||29
const objects=[], lamps=[], decals=[], walls=[], halos=[]
let frame=new T.Matrix4(), layer=0, seed=377
export function random(){seed=seed*16807%2147483647;return seed/2147483647}
export function group(x,y,z,angle,fn){
 const old=frame
 frame=frame.clone().multiply(new T.Matrix4().makeRotationY(angle)).setPosition(new V(x,y,z).applyMatrix4(old))
 fn();frame=old
}
export function section(i){layer=i}
function transform(x,y,z,rx=0,ry=0,rz=0){
 return frame.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z))
}
export function solid(x,z,w,d){
 let v=new V(x,0,z).applyMatrix4(frame),s=Math.abs(frame.elements[0])>.5
 walls.push([layer===3?0:layer,v.x,v.z,s?w:d,s?d:w])
}
export function label(id,x,y,z,w,h,ry=0,rx=0,rz=0){
 decals.push([layer,id,w,h,transform(x,y,z,rx,ry,rz).toArray()])
}
export function light(x,y,z,r,g,b,w=.1,h=.1,d=.1,glow=0,aim=null){
 const pos=new V(x,y,z).applyMatrix4(frame).toArray()
 const s=Math.abs(frame.elements[0])>.5
 const direction=aim?new V(...aim).transformDirection(frame):new V()
 lamps.push(...pos,r,g,b,s?w:d,h,s?d:w,...direction.toArray())
 if(glow)halos.push([...pos,r,g,b,glow])
}
function add(geo,mat,m,box){
 if(geo.index)geo=geo.toNonIndexed()
 objects.push({geo:geo.applyMatrix4(m),mat,box,layer})
}
// Only the mess uses the close-range furniture detailing and high-density bake.
let mess=false
export function messDetail(on){mess=on}
export function box(x,y,z,w,h,d,c,bevel=0,rx=0,ry=0,rz=0){
 const m=transform(x,y,z,rx,ry,rz)
 // At this scale chamfering tiny fasteners costs more than the visible silhouette.
 if(mess&&bevel<=.005&&Math.min(w,h,d)<.019)bevel=0
 const segments=mess&&bevel>.04?2:1
 const detail=mess?(y<1.17&&z>0.95&&z<2.8&&x<1.04?2.45:1.48):1
 add(bevel?new RoundedBoxGeometry(w,h,d,segments,bevel):new T.BoxGeometry(w,h,d),c,m,{m,dims:[w,h,d],bevel,detail})
}
export function cyl(x,y,z,r,h,c,rx=0,rz=0,s=16,r2=r,spans=1){
 add(new T.CylinderGeometry(r,r2,h,s,spans),c,transform(x,y,z,rx,0,rz))
}
export function ring(x,y,z,r,t,c,rx=0,ry=0){
 add(new T.TorusGeometry(r,t,8,32),c,transform(x,y,z,rx,ry))
}
// Tangent-continuous bends, with points and tangents evaluated on the
// same curve. A vertical sweep terminates within each ferrule.
export function harness(x,u,y,color){
 const z=.088,r=.0195,p=(a,b)=>new V(a,b,z)
 const path=new T.CurvePath()
 path.add(new T.LineCurve3(p(x,1.512),p(x,y-r)))
 path.add(new T.QuadraticBezierCurve3(p(x,y-r),p(x,y),p(x+r,y)))
 path.add(new T.LineCurve3(p(x+r,y),p(u-r,y)))
 path.add(new T.QuadraticBezierCurve3(p(u-r,y),p(u,y),p(u,y+r)))
 path.add(new T.LineCurve3(p(u,y+r),p(u,1.913)))
 add(new T.TubeGeometry(path,Math.ceil(path.getLength()/.006),.009,10,false),color,frame)
}
export function tube(path,r,c,round=.05){
 const pts=path.map(p=>new V(...p)),curve=new T.CurvePath()
 let a=pts[0]
 for(let i=1;i<pts.length;i++){
  const p=pts[i], q=pts[i+1]
  if(!q){curve.add(new T.LineCurve3(a,p));break}
  const t=Math.min(round,a.distanceTo(p)*.45,q.distanceTo(p)*.45)
  const b=p.clone().lerp(a,t/p.distanceTo(a)),e=p.clone().lerp(q,t/p.distanceTo(q))
  curve.add(new T.LineCurve3(a,b));curve.add(new T.QuadraticBezierCurve3(b,p,e));a=e
 }
 const samples=curve.getPoints(5)
 // Sample bends closely, leave straight sections sparse.
 const p=new T.CatmullRomCurve3(samples)
 p.getPointAt=t=>p.getPoint(t)
 p.getTangentAt=t=>p.getTangent(t)
 add(new T.TubeGeometry(p,samples.length-1,r,10,false),c,frame)
}
export function leaf(x,y,z,w,h,c,rx,ry,rz){
 // Curved leaf with a central crease, tapered tip and a closed underside.
 const p=[],indices=[]
 for(let side of [-1,1])for(let i=0;i<7;i++){
  const t=i/6,r=Math.max(.025,Math.sin(.21+t*2.928)**.77)
  for(const u of [-1,0,1]){
   p.push(u*w*r+w*.5*t*t,(t*2-1)*h,h*(.78*t*t-.22*t)+w*r*(.33*Math.abs(u)+side*.115))
   if(i<6&&u<1){
    const j=p.length/3-1
    indices.push(...(side>0?[j,j+1,j+3,j+3,j+1,j+4]:[j,j+3,j+1,j+3,j+4,j+1]))
   }
  }
 }
 for(const i of [0,2])for(let j=i;j<18+i;j+=3){
  indices.push(...(i?[j,j+21,j+3,j+3,j+21,j+24]:[j,j+3,j+21,j+3,j+24,j+21]))
 }
 for(const i of [0,18])for(let j=i;j<i+2;j++)indices.push(...(i?[j,j+1,j+21,j+21,j+1,j+22]:[j,j+21,j+1,j+21,j+22,j+1]))
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setIndex(indices);g.computeVertexNormals()
 add(g,c,transform(x,y,z,rx,ry,rz))
}
build()
cutPockets(objects)
// Each rectangular face gets a lightmap patch. Curves use irradiance sampled at vertices.
const rows={},surfaces=[],emitters=[],buffers=[],patches=[]
let top=0
function alloc(w,h){
 h=h<6?h:2**Math.ceil(Math.log2(h));let row=rows[h]
 if(!row||row.x+w>SIZE){row=rows[h]={x:0,y:top};top+=h}
 row.x+=w
 return (row.x-w)+row.y*SIZE
}
const geometry=[]
for(const {geo,mat,box,layer} of objects){
 const {position:p,normal:n}=geo.attributes, count=p.count,uv=new Float32Array(count*2),edge=new Float32Array(count*4)
 if(geo.attributes.cover)edge.set(geo.attributes.cover.array)
 const [hex,kind='0']=mat.split('/'),color=new T.Color('#'+hex).toArray()
 if(box){
  const inv=box.m.clone().invert()
  for(let f=0;f<6;f++){
   const k=f>>1,u=(k+1)%3,v=(k+2)%3,sign=f%2?-1:1
   const a=box.dims[u],b=box.dims[v]
   const w=Math.ceil(density*box.detail*a)+1,h=Math.ceil(density*box.detail*b)+1
   const id=alloc(w,h)
   const axes=[0,1,2].map(i=>new V().setComponent(i,1).transformDirection(box.m))
   const norm=axes[k].multiplyScalar(sign),du=axes[u],dv=axes[v]
   const start=new V().setFromMatrixPosition(box.m).addScaledVector(norm,box.dims[k]/2).addScaledVector(du,-a*.497).addScaledVector(dv,-b*.497)
   patches.push(id,w,h,...start.toArray(),...norm.toArray(),...du.multiplyScalar(.994*a/(w-1)).toArray(),...dv.multiplyScalar(.994*b/(h-1)).toArray())
   for(let j=f*count/6;j<(f+1)*count/6;j++){
    const pt=new V().fromBufferAttribute(p,j).applyMatrix4(inv)
    edge.set([pt.getComponent(u),pt.getComponent(v),a*.5,b*.5],j*4)
    uv[j*2]=id%SIZE+.5+(pt.getComponent(u)/a+.5)*(w-1)
    uv[j*2+1]=Math.floor(id/SIZE)+.5+(pt.getComponent(v)/b+.5)*(h-1)
   }
  }
 }else{
  const cache=new Map()
  for(let i=0;i<count;i++){
   const pos=[...new V().fromBufferAttribute(p,i).toArray(),...new V().fromBufferAttribute(n,i).toArray()]
   const key=pos.map(v=>Math.round(v*10000)).join()
   if(!cache.has(key)){
    const id=alloc(1,1);cache.set(key,id)
    patches.push(id,1,1,...pos,0,0,0,0,0,0)
   }
   const id=cache.get(key)
   uv[2*i]=id%SIZE+.5;uv[2*i+1]=Math.floor(id/SIZE)+.5
  }
 }
 if(+kind===1){
  for(let i=0;i<count;i++)emitters.push(p.getX(i),p.getY(i),p.getZ(i),0,0,...color)
 }else if(layer===0 || layer===1 || layer===3 || layer===13 || layer===17 || layer===28 || layer===29 || layer===31){
  for(let i=0;i<count;i++) surfaces.push(p.getX(i),p.getY(i),p.getZ(i),box?uv[2*i]:-uv[2*i],uv[2*i+1],...color)
 }
 geometry.push({layer,p,n,uv,edge,color,kind:+kind+(box?0:10)})
}
const height=Math.ceil(top/4)*4
if(height>8192||height*SIZE>16777216)throw Error("Lightmap exceeds portable dimensions or exact patch index range")
console.log(SIZE,height,'triangles',surfaces.length/24,'objects',objects.length,'lights',lamps.length/12)
writeFileSync('/tmp/ship.dat',Buffer.concat([[SIZE,height,patches.length/15,lamps.length/12,surfaces.length/24,emitters.length/24],patches,lamps,surfaces,emitters].map(a=>Buffer.from(new Float32Array(a).buffer))))
const counts=[],trim=trimmer(objects)
for(let k=0;k<=31;k++){
 const cells=new Map()
 for(const [id,{layer,p,n,uv,edge,color,kind}] of geometry.entries())if(layer===k){
  const key=k>1&&k!==13&&k!==29?0:[Math.floor(p.getX(0)/2.4),Math.floor(p.getZ(0)/2.4),+(p.getY(0)+(k===29?6.4:k===13?-3.2:k?3.2:0)>1.63)].join(',')
  if(!cells.has(key))cells.set(key,[])
  const data=cells.get(key),records=[]
  for(let i=0;i<p.count;i++){
   records.push([p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),uv[2*i]/SIZE,uv[2*i+1]/height,...color,kind,edge[i*4],edge[i*4+1],edge[i*4+2],edge[i*4+3]])
  }
  trim.emit(data,id,records)
 }
 for(const data of cells.values()){
  counts.push([k,data.length/16])
  buffers.push(Buffer.from(new Float32Array(data).buffer))
 }
}
trim.report()
writeFileSync('public/hull.bin',gzipSync(Buffer.concat(buffers)))
writeFileSync('public/manifest.json',JSON.stringify({counts,decals,walls,halos,airlockTravel},(k,v)=>typeof v==='number'?+v.toFixed(5):v))

// A parametric sheet with independently sampled surface normals. It follows
// the same vertex-lighting path as bent pipes, including both sides of cloth.
export function sheet(nx,ny,sample,colour,reverse=false,cover=null){
 const textile=[]
 const positions=[],indices=[]
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const p=j*(nx+1)+i,q=p+nx+1
  positions.push(...sample(i/nx,j/ny))
  if(cover)textile.push(...cover(i/nx,j/ny))
  if(i<nx&&j<ny)indices.push(...(reverse?[p,q,p+1,q,q+1,p+1]:[p,p+1,q,q,p+1,q+1]))
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 if(cover)geometry.setAttribute('cover',new T.Float32BufferAttribute(textile,4))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 add(geometry,colour,frame)
}

// Rounded, loaded upholstery. Sample the corners more densely than the flats.
export function pad(x,y,z,w,h,d,c,r,rx=0,phase=0){
 const pan=d>.3,axis=pan?1:2
 const g=new T.BoxGeometry(2,2,2,12,pan?6:8,pan?12:6)
 const dims=[w/2,h/2,d/2],{position:p,normal:n}=g.attributes,edge=[]
 const {abs,sin,cos,max,sign,exp}=Math
 for(let i=0;i<p.count;i++){
  const face=abs(n.getX(i))>.5?0:abs(n.getY(i))>.5?1:2
  const u=(face+1)%3,v=(face+2)%3
  const q=[p.getX(i),p.getY(i),p.getZ(i)].map((t,j)=>dims[j]*sin(t*Math.PI/2))
  const delta=q.map((a,j)=>sign(a)*max(0,abs(a)-dims[j]+r))
  const l=Math.hypot(...delta)
  const out=q.map((a,j)=>a+delta[j]*(r/l-1))
  const a=out[0]/dims[0],b=out[pan?2:1]/dims[pan?2:1]
  const drape=(1-a*a)*(1-b*b)
  const seat=pan?-.018*exp(-((a*2.15)**2+(b*1.65)**2))+.003*sin(4*b+phase):.018-.016*exp(-((a*2.6)**2+(b*1.7)**2))
  const load=.5+.5*out[axis]/dims[axis]
  out[axis]+=load*drape*(seat+.0025*cos(8*a+phase+3*b))
  p.setXYZ(i,...out)
  edge.push(out[u],out[v],dims[u],dims[v])
 }
 g.computeVertexNormals()
 // Smooth normals across duplicate UV border vertices.
 const shared=new Map(),keys=[]
 for(let i=0;i<p.count;i++){
  const key=new V().fromBufferAttribute(p,i).toArray().map(a=>Math.round(a*1e5)).join(',')
  if(!shared.has(key))shared.set(key,new V())
  shared.get(key).add(new V().fromBufferAttribute(n,i));keys.push(key)
 }
 for(let i=0;i<p.count;i++)n.setXYZ(i,...shared.get(keys[i]).normalize().toArray())
 g.setAttribute('cover',new T.Float32BufferAttribute(edge,4))
 add(g,c,transform(x,y,z,rx))
}
