// Rasterize the static hull from walkable eye positions. Keep the two nearest
// distinct front-facing triangles per pixel. An exact tie away from triangle
// edges means their materials can switch when the camera moves.
import {readFileSync as read} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {readGeometry} from '../src/geometry.js'
import {canStand} from '../src/passages.js'
import {hullLayers,heights} from '../src/standard.js'
const root=process.argv[2]||'public'
const manifest=JSON.parse(read(root+'/manifest.json'))
const raw=gunzipSync(read(root+'/hull.bin'))
const hull=readGeometry(manifest,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))
const N=224,depth=new Float64Array(N*N),front=new Int32Array(N*N),ties=new Int32Array(N*N)
const hits=new Map()
let poses=0,patches=0
function scan(eye,axis,sign,faces){
 poses++
 const u=(axis+1)%3,v=(axis+2)%3
 depth.fill(0);ties.fill(-1)
 for(const {a,b,c,id} of faces){
  const A=sign*(a[axis]-eye[axis]),B=sign*(b[axis]-eye[axis]),C=sign*(c[axis]-eye[axis])
  if(Math.min(A,B,C)<.025)continue
  const x0=(.5+.5*(a[u]-eye[u])/A)*N,x1=(.5+.5*(b[u]-eye[u])/B)*N,x2=(.5+.5*(c[u]-eye[u])/C)*N
  const lo=Math.max(0,Math.floor(Math.min(x0,x1,x2))),hi=Math.min(N-1,Math.floor(Math.max(x0,x1,x2)))
  if(hi<lo)continue
  const y0=(.5+.5*(a[v]-eye[v])/A)*N,y1=(.5+.5*(b[v]-eye[v])/B)*N,y2=(.5+.5*(c[v]-eye[v])/C)*N
  const det=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0)
  if(sign*det>=-1e-8)continue
  const end=Math.min(N-1,Math.floor(Math.max(y0,y1,y2)))
  for(let y=Math.max(0,Math.floor(Math.min(y0,y1,y2)));y<=end;y++)for(let x=lo;x<=hi;x++){
   const j=((x+.5-x0)*(y2-y0)-(y+.5-y0)*(x2-x0))/det
   const k=((y+.5-y0)*(x1-x0)-(x+.5-x0)*(y1-y0))/det
   if(Math.min(j,k,1-j-k)<1e-7)continue
   const d=(1-j-k)/A+j/B+k/C,p=y*N+x
   if(Math.abs(depth[p]-d)<2e-6*d*d)ties[p]=id
   else if(d>depth[p]){depth[p]=d;front[p]=id;ties[p]=-1}
  }
 }
 for(let i=0;i<ties.length;i++){
  if(ties[i]<0)continue
  // Bevels can cross at isolated pixels. A solid 2 x 2 patch signals
  // a measurable area, unlike the boundary between touching triangles.
  if(i%N&&i>N&&ties[i-1]>=0&&ties[i-N]>=0&&ties[i-N-1]>=0){patches++;if(patches<=4)console.log("patch",eye,axis,sign,faces[front[i]],faces[ties[i]])}
  const key=faces[front[i]].key+' | '+faces[ties[i]].key
  hits.set(key,(hits.get(key)||0)+1)
 }
}
for(const [deck,layer] of hullLayers.entries()){
 const faces=[]
 for(const [l,g] of hull){
  if(l!==layer)continue
  const p=g.attributes.position
  const vertex=i=>[p.getX(i),p.getY(i),p.getZ(i)]
  const idx=g.index.array
  for(let i=0;i<idx.length;i+=3){
   const a=vertex(idx[i]),b=vertex(idx[i+1]),c=vertex(idx[i+2])
   const key=a.map((val,k)=>((val+b[k]+c[k])/3).toFixed(3)).join(',')
   faces.push({a,b,c,id:faces.length,key})
  }
 }
 const sample=(x,z)=>{
  if(!canStand(manifest.passages,deck,x,z))return
  for(const s of [-1,1])for(const axis of [0,1,2])scan([x,heights[deck]+1.64,z],axis,s,faces)
 }
 for(let x=-4.5;x<=4.6;x+=1.1)for(let z=-8.5;z<=6.45;z+=1.15){
  sample(x,z)
 }
 
 // Small lateral sweeps at the lift, shaft, lockers, airlock and wet wall.
 const targets=[[[.59,-2.06],[.44,-1.06],[.34,-3.12]],[[1.25,6.51],[0,-4.76],[.55,-1.11]],
  [[.36,1.84],[2.97,-3.51],[-3.08,-.75],[.36,-2.06],[-.24,-3.33]],[[.05,-6.7],[.87,-3.65],[-.56,-7.7],[0,-3.45],[-.76,-5.21]]]
 for(const [x,z] of targets[deck]){
  for(const dx of [-.08,0,.08])sample(x+dx,z)
 }
}
const ranked=[...hits].sort((a,b)=>b[1]-a[1])
console.log(poses,'views',hits.size,'pairs',ranked.reduce((n,[,cnt])=>n+cnt,0),'tied pixels')
for(const [key,n] of ranked.slice(0,55))console.log(n,key)
console.log(patches,'2 x 2 overlap patches')
if(patches)process.exitCode=1
