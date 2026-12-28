import {Box3,Vector3,StreamDrawUsage} from 'three'

// Batches contain many small, nearby fittings. Reject a group only if its
// entire bounding sphere stays outside a side plane throughout the reuse
// interval. The sphere expands by the maximum translation and the angular
// displacement of its centre. No distance or screen-size simplification.
const stride=48,travel=.12,angle=.075
export function indexFacing(mesh,phase=0){
 const g=mesh.geometry,idx=g.index
 if(!idx||idx.count<1200)return
 const p=g.attributes.position
 const indices=idx.array.slice(),out=idx.array
 const planes=new Float32Array(indices.length/3*4)
 const a=new Vector3(),u=new Vector3(),v=new Vector3()
 const groups=[],box=new Box3()
 for(let i=0,j=0;i<indices.length;i+=3,j+=4){
  a.fromBufferAttribute(p,indices[i])
  u.fromBufferAttribute(p,indices[i+1])
  v.fromBufferAttribute(p,indices[i+2])
  box.expandByPoint(a).expandByPoint(u).expandByPoint(v)
  u.sub(a).cross(v.sub(a)).normalize().toArray(planes,j)
  planes[j+3]=u.dot(a)-travel-.005
  if((i+3)%(3*stride)===0||i+3===indices.length){
   const centre=box.getCenter(new Vector3())
   groups.push({centre,r:centre.distanceTo(box.max),end:j+4})
   box.makeEmpty()
  }
 }
 idx.setUsage(StreamDrawUsage)
 const last=new Vector3(Infinity,0,0)
 let prevYaw,prevPitch,aspect,zoom
 mesh.userData.faceEye=(eye,frustum,camera)=>{
  const f=mesh.userData.facingPhase??phase
  const moveLimit=travel*(1-.2*f),turnLimit=angle*(1-.28*f)
  const {rotation:{x:pitch,y:yaw}}=camera
  if(last.distanceToSquared(eye)<moveLimit*moveLimit&&aspect===camera.aspect&&zoom===camera.zoom&&
     Math.abs(prevYaw-yaw)+Math.abs(prevPitch-pitch)<turnLimit)return
  last.copy(eye)
  prevYaw=yaw;prevPitch=pitch;aspect=camera.aspect;zoom=camera.zoom
  const {x,y,z}=eye
  let size=0,start=0,first=out.length,lastChanged=0
  next:for(const {centre,r,end} of groups){
   const j0=start
   start=end
   const margin=r+travel+.005+angle*centre.distanceTo(eye)
   for(let f=0;f<4;f++){
    if(frustum.planes[f].distanceToPoint(centre)<-margin)continue next
   }
   for(let j=j0,i=j0/4*3;j<end;j+=4,i+=3){
    if(x*planes[j]+y*planes[j+1]+z*planes[j+2]<planes[j+3])continue
    if(out[size]!==indices[i]||out[size+1]!==indices[i+1]||out[size+2]!==indices[i+2]){
     first=Math.min(first,size)
     lastChanged=size+3
    }
    out[size++]=indices[i]
    out[size++]=indices[i+1]
    out[size++]=indices[i+2]
   }
  }
  g.setDrawRange(0,size)
  if(!lastChanged)return
  // A culled mesh may still have an unconsumed update from a previous frame.
  for(const range of idx.updateRanges){
   first=Math.min(first,range.start)
   lastChanged=Math.max(lastChanged,range.start+range.count)
  }
  idx.clearUpdateRanges()
  idx.addUpdateRange(first,lastChanged-first)
  idx.needsUpdate=true
 }
}
