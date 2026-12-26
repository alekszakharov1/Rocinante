import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Metres in the desk frame. The unused bezel between the display and
// the edge of its chassis is 88 mm wide. Keep everything inside it.
export function deskKit(layer,labels,origin,pilot){
 const parts=[]
 function piece(x,y,z,w,h,d,colour,r=.002){
  const g=new RoundedBoxGeometry(w,h,d,1,r)
  const n=g.attributes.normal,c=new T.Color(colour),rgb=[]
  for(let i=0;i<n.count;i++){
   const k=.74+.48*n.getY(i)+.11*n.getX(i)+.12*n.getZ(i)
   rgb.push(c.r*k,c.g*k,c.b*k)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  parts.push(g.translate(x,y,z))
 }
 const side=pilot?1:-1
 const x=side*.619
 piece(x,1.56,.199,.078,.37,.014,0x151e23)
 if(pilot){
  // Three laminated flight tabs under a single spring clip.
  for(let i=0;i<3;i++){
   const y=1.47+i*.088
   piece(x,y,.209+i*.004,.067,.137,.004,[0xb88a59,0x668686,0xe1ce9f][i])
   piece(x,y-.04,.2115+i*.004,.052,.009,.0015,0xa54222)
   for(let j=0;j<4;j++)piece(x-.006,y-.023+.011*j,.2115+i*.004,.04-.004*j,.003,.0015,0x383a3c)
  }
  piece(x,1.697,.215,.05,.031,.023,0x63717a)
  piece(x,1.697,.228,.032,.006,.003,0xb5b7ad)
 }else{
  // Retained insulated probes, with the tips buried in the lower socket.
  for(const s of [-1,1]){
   piece(x+s*.016,1.53,.218,.008,.214,.008,0xbac0bf)
   piece(x+s*.016,1.629,.218,.024,.153,.024,s<0?0xc25232:0x344351,.009)
   for(let i=0;i<5;i++)piece(x+s*.016,1.65+.011*i,.218,.026,.004,.026,0x272d30)
  }
  for(const y of [1.435,1.614])piece(x,y,.219,.076,.029,.032,0x505c63)
 }
 for(const y of [1.389,1.73])piece(x,y,.208,.009,.009,.006,0xaab4ae)
 const mat=new T.MeshBasicMaterial({vertexColors:true})
 labels.set(pilot?'tabClip':'probeClip',mat)
 const kit=new T.Mesh(mergeGeometries(parts),mat)
 kit.position.copy(origin)
 kit.rotation.y=Math.PI
 layer.add(kit)
}
