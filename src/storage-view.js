import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {units} from './lockers.js'

// Separate existing front faces before depth and visibility caches are built.
// Preserve original UVs, baked light, surface grain and hardware.
export function storage(scene,labels){
 const fronts=units.map(()=>[])
 const moving=units.map(()=>new T.Group()),inside=[]
 const fixed=units.slice(0,5).map(()=>new T.Group())
 const trays=Array(5),baseBounds=units.map(()=>new T.Box3()),workBox=new T.Box3()
 const surfaces=new T.MeshBasicMaterial({vertexColors:true})
 labels.set('lockerInterior',surfaces)
 function split(k,g){
  const {min,max}=g.boundingBox
  if(k>1||(!k&&max.z<4.94&&max.x<2.87)||(k&&min.x> -2.87))return
  const {position:p,boundary:b}=g.attributes,idx=g.index.array
  const parts=new Map(),keep=[]
  for(let n=0;n<idx.length;n+=3){
   const a=idx[n],c=idx[n+1],e=idx[n+2]
   const x=(p.getX(a)+p.getX(c)+p.getX(e))/3
   const y=(p.getY(a)+p.getY(c)+p.getY(e))/3+3.2*k
   const z=(p.getZ(a)+p.getZ(c)+p.getZ(e))/3
   let id=-1
   if(!k&&Math.abs(x)<2.275&&z>4.94&&z<5.35&&y>.04&&y<2.52){
    const w=b.getZ(a),h=b.getW(a)
    if((Math.abs(w-.4505)<.0001||Math.abs(h-.4505)<.0001||Math.abs(w-1.239)<.0001)&&z>=5.004)continue
    if(z<5.04&&y<2.27&&y>.09)id=Math.round(2-x/.91)+(y<.47?5:0)
   }
   const depth=3.38-(k?-x:x)
   if(depth>.3494&&depth<.506&&y>.533&&y<2.203&&Math.abs(z-units[10+k].z)<(k?.574:.426)){
    // Distinguish the moving sheet from the equally tall fixed end cheeks.
    const half=k?.5733:.42525,u=b.getZ(a),v=b.getW(a)
    const sheet=Math.abs(u-half)<.0001||Math.abs(v-half)<.0001||
      (Math.abs(u-.834)<.0001&&Math.abs(v-.0285)<.0001)
    const bolt=Math.abs(Math.abs(z-units[10+k].z)-half+.05)<.014&&Math.abs(Math.abs(y-1.368)-.775)<.014
    if(sheet||depth>.406&&(bolt||Math.abs(y-1.41)<.055))id=10+k
   }
   if(id<0)keep.push(a,c,e)
   else{
    if(!parts.has(id))parts.set(id,[])
    parts.get(id).push(a,c,e)
   }
  }
  if(keep.length===idx.length)return
  g.setIndex(keep)
  for(const [id,index] of parts){
   const buffer=p.data.array
   for(const j of index)for(let f=0;f<16;f++)fronts[id].push(buffer[j*16+f])
  }
 }
 function decal(id,k,m){
  if(id==='stores'&&!k)return moving[Math.round(2-m[12]/.91)]
  if(id==='service'&&Math.abs(m[14]-units[10+k].z)<.001)return moving[10+k]
 }
 function populate(i){
  const parts=[],x=units[i].x
  function box(u,y,z,w,h,d,color,r=.004){
   const g=new RoundedBoxGeometry(w,h,d,1,r)
   const n=g.attributes.normal,c=new T.Color(color),rgb=[]
   for(let j=0;j<n.count;j++){
    const f=(.69+.38*n.getY(j)-.18*n.getZ(j)+.09*n.getX(j))*(1-.98*Math.max(0,z-5.06))
    const py=g.attributes.position.getY(j)
    const shade=f*(.62+.38*(py/h+.5))*(.96+.04*Math.sin(52*u+13*y))
    rgb.push(c.r*shade,c.g*shade,c.b*shade)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   parts.push(g.translate(x+u,y,z))
  }
  const steel=0x73828b,frame=0x273440,band=0x292f33
  box(0,1.28,5.326,.899,2.478,.04,frame)
  for(const s of [-1,1])box(s*.438,1.28,5.175,.023,2.478,.29,frame)
  for(const y of [.07,.471,2.278,2.491])box(0,y,5.173,.86,.025,.296,frame)
  box(0,2.383,5.058,.855,.21,.074,frame)
  for(let j=0;j<4;j++){
   const y=.504+j*.436
   box(0,y,5.17,.85,.026,.267,steel)
   box(0,y+.016,5.052,.831,.008,.01,0xe1c696)
   const count=3+(i+j)%2
   for(let k=0;k<count;k++){
    const u=(k-(count-1)/2)*.79/count,w=.76/count
    const h=.24+.036*((k+i+j)%3)
    box(u,y+.013+h/2,5.176,w,h,.193,[0xbfc4b7,0xb9653e,0x537a78,0x8e998a,0xd3ac68][(k+i+j)%5],.022)
    box(u,y+h-.025,5.176,w+.004,.026,.197,band)
    box(u,y+h*.63,5.078,w*.72,.066,.005,0xe1d6be)
    for(let bar=0;bar<7;bar++)box(u+w*(.19+bar*.02),y+h*.63,5.074,.0018,.044-.002*(bar%3),.003,band)
    for(let t=0;t<3;t++)box(u-.013*t,y+h*.63+.015*(t-1),5.074,w*.47-.026*t,.006,.003,frame)
   }
   box(0,y+.112,5.057,.86,.043,.019,band)
   box(.13,y+.112,5.042,.071,.052,.017,steel)
   box(.13,y+.112,5.031,.04,.031,.009,0xb9512e)
  }
  fixed[i].add(new T.Mesh(mergeGeometries(parts),surfaces))
  parts.length=0
  box(0,.125,5.17,.84,.026,.264,frame)
  for(const s of [-1,1])box(s*.413,.215,5.17,.017,.19,.264,steel)
  box(0,.215,5.292,.832,.19,.018,steel)
  for(let k=-2;k<=2;k++){
   box(.156*k,.211,5.161,.146,.146,.214,[0x658882,0xd2c6af,0xb66343][(i+k+3)%3],.019)
   box(.156*k,.284,5.161,.03,.012,.22,band)
   box(.156*k,.294,5.166,.05,.01,.036,steel)
  }
  trays[i]=new T.Mesh(mergeGeometries(parts),surfaces)
  moving[i+5].add(trays[i])
 }
 function finish(mat,mess){
  for(const [i,values] of fronts.entries()){
   const buf=new T.InterleavedBuffer(new Float32Array(values),16)
   const g=new T.BufferGeometry()
   for(const [name,size,start] of [['position',3,0],['normal',3,3],['uv',2,6],['finish',4,8],['boundary',4,12]])
    g.setAttribute(name,new T.InterleavedBufferAttribute(buf,size,start))
   const front=new T.Mesh(g,i<10?mess:mat)
   front.renderOrder=-1
   moving[i].add(front)
  }
  fronts.length=0
  for(let i=0;i<5;i++)populate(i)
  for(const [i,group] of moving.entries()){
   group.updateMatrixWorld(true)
   baseBounds[i].setFromObject(group,true)
  }
  for(const group of [...moving,...fixed])scene.add(group)
 }
 function update(layers,slot=-1,fraction=0,visibleBox=null){
  const t=fraction*fraction*(3-2*fraction)
  for(const [i,g] of moving.entries()){
   const u=units[i],a=slot===i?t:0
   if(i>=10)g.position.set((i===10?-1:1)*.044*Math.min(1,a*5),0,u.slide*Math.max(0,(a-.2)/.8))
   else g.position.set(u.drawer?0:u.slide*Math.max(0,(a-.2)/.8),0,u.drawer?-.244*a:-.093*Math.min(1,a*5))
   let vis=layers[u.deck||0].visible
   if(vis&&visibleBox){
    workBox.copy(baseBounds[i]).translate(g.position)
    vis=visibleBox(u.deck?1:0,workBox)
   }
   g.visible=vis
   if(i<5)fixed[i].visible=vis&&a>0
   else if(i<10)trays[i-5].visible=a>0
  }
 }
 return {split,decal,finish,update}
}
