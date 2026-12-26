import {heights} from './standard.js'
// Slide along local X. Each transform is shared by the CAD generator, interaction,
// renderer and collision test. The panels start in their closed positions.
const H=Math.PI/2
export const doors=[
 [2,4.32,-4.6,0,.75,'гальюна',0,0],
 [2,-1,2.5,H,1.06,'каюты Амоса',1,0],
 [2,1,2.5,-H,1.06,'каюты Алекса',1,0],
 [0,.59,-6.4,0,.90,'каюты',1,-1],
 [0,1.25,-5.91,-H,.84,'гальюна',1,-1]
].map(([deck,x,z,yaw,width,name,initial,side],i)=>({
 deck,x,z,yaw,width,name,initial,side,travel:width/(side?1:2)+.014,y:heights[deck],layer:18+2*i,
 dx:Math.round(Math.cos(yaw)),dz:-Math.round(Math.sin(yaw))
}))
export function local(door,x,z){
 const {dx,dz}=door
 x-=door.x;z-=door.z
 return [x*dx+z*dz,z*dx-x*dz]
}
export function doorNear(deck,{x,z,yaw},progress){
 let best=1.57,result=-1
 doors.forEach((door,i)=>{
  if(door.deck!==deck||progress[i]>0&&progress[i]<1)return
  const [u,v]=local(door,x,z),d=Math.hypot(u,v)
  if(d>=best||Math.abs(u)>door.width*.5+.28||Math.abs(v)<(progress[i]===0?.23:.34))return
  if((x-door.x)*Math.sin(yaw)+(z-door.z)*Math.cos(yaw)<.52*d)return
  best=d;result=i
 })
 return result
}
export function hitsDoor(deck,x,z,progress,targets,radius){
 for(const [i,door] of doors.entries()){
  if(door.deck!==deck||progress[i]===1&&targets[i]===1)continue
  const [u,v]=local(door,x,z)
  const a=Math.max(0,Math.abs(u)-door.width*.5)
  const b=Math.max(0,Math.abs(v)-.055)
  if(a*a+b*b<radius*radius)return true
 }
 return false
}
