import * as T from 'three'
import {doors} from '../src/privacy.js'
import {hullLayers} from '../src/standard.js'
const V=T.Vector3
export function slots(door){
 const {width:w,side,x,y,z,dx,dz}=door
 const travel=door.travel
 return new T.Box3().setFromPoints([ -w/2-(side===1?0:travel)-.003,w/2+(side===-1?0:travel)+.003 ].flatMap(u=>
  [-.051,.051].flatMap(v=>[.032,2.088].map(h=>new V(x+dx*u-dz*v,y+h,z+dz*u+dx*v)))))
}
export function cutPockets(objects){
 for(const door of doors){
  const cut=slots(door)
  for(const ob of [...objects]){
   if(ob.layer!==hullLayers[door.deck])continue
   ob.geo.computeBoundingBox()
   if(!cut.intersectsBox(ob.geo.boundingBox))continue
   if(!ob.box)throw Error('Non-panel in pocket '+door.name)
   const {m,dims,bevel,detail}=ob.box
   const slot=cut.clone().applyMatrix4(m.clone().invert())
   const rest=new T.Box3().setFromCenterAndSize(new V(),new V(...dims))
   if(!rest.intersectsBox(slot))continue
   objects.splice(objects.indexOf(ob),1)
   function part(box){
    const size=box.getSize(new V())
    if(Math.min(...size.toArray())<.0005)return
    const basis=m.clone().multiply(new T.Matrix4().makeTranslation(...box.getCenter(new V()).toArray()))
    const geo=new T.BoxGeometry(...size.toArray()).toNonIndexed().applyMatrix4(basis)
    objects.push({...ob,geo,box:{m:basis,dims:size.toArray(),detail,bevel:0}})
   }
   // Cut the two skins first, including on diagonal corner gussets.
   const depth=Math.abs(m.elements[8]*door.dz-m.elements[10]*door.dx)>.99?'z':'x'
   for(const k of [depth,'y',depth==='x'?'z':'x']){
    if(rest.min[k]<slot.min[k]){
     const left=rest.clone();left.max[k]=rest.min[k]=slot.min[k];part(left)
    }
    if(rest.max[k]>slot.max[k]){
     const right=rest.clone();right.min[k]=rest.max[k]=slot.max[k];part(right)
    }
   }
  }
 }
}
