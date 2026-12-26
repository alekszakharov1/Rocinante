// Fixed rails, one moving assembly at a time. Closed coordinates in metres.
export const units=Array.from({length:5},(_,i)=>({x:(2-i)*.91,name:'шкаф 0'+(i+1),slide:i<3?-.91:.91}))
units.push(...units.map(({x},i)=>({x,name:'ящик 0'+(i+1),drawer:true})),
 {deck:0,z:-1.2563,slide:-.89,name:'панель 03-S2'},
 {deck:1,z:-2.57824,slide:1.19,name:'панель 04-P1'})
export function storageHit(p,deck){
 const dx=-Math.sin(p.yaw),dz=-Math.cos(p.yaw)
 if(!deck&&dz>.45&&p.z>=3.29&&p.z<4.96){
  const t=(4.98-p.z)/dz
  const i=Math.round(2-(p.x+t*dx)/.91)
  const h=1.64+t*Math.tan(p.pitch)
  if(i>=0&&i<5&&t<1.88&&h>-.6&&h<2.35){
   if(p.slot>=0&&p.slot<10&&Math.abs(units[p.slot].x-p.x)<1.32)return p.slot
   return i+(h<.53?5:0)
  }
 }
 for(const i of [10,11]){
  const u=units[i]
  if(deck!==u.deck||dx*(deck?-1:1)<.54)continue
  const t=((deck?-2.97:2.97)-p.x)/dx
  const offset=p.z+dz*t-u.z
  if(t>0&&t<1.65&&(Math.abs(offset)<(deck?.57:.43)||p.slot===i&&Math.abs(offset-u.slide)<.58))return i
 }
 return -1
}
export function inTravel(i,x,z){
 const u=units[i]
 if(!u)return false
 if(u.z!==undefined)return Math.abs(x)>2.57&&Math.abs(z-u.z-u.slide/2)<Math.abs(u.slide)+.25
 if(u.drawer)return Math.abs(x-u.x)<.69&&z>4.42
 return Math.abs(x-u.x-u.slide/2)<1.15&&z>4.61
}
