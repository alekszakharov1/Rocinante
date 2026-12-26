import * as T from 'three'

// Steel conduit runs have their axis along Z. Store arc length per vertex
// in the unused boundary channels of cylindrical surfaces. This avoids
// changing projection at 45 degrees and needs no extra buffer or draw call.
function unwrapPipes(data){
 for(let i=0;i<data.length;i+=16){
  if(data[i+11]!==15||Math.abs(data[i+5])>.001)continue
  const x=data[i],y=data[i+1],z=data[i+2]
  // Match a vertex to its pipe by recovering the axis from its normal.
  // Exclude the clamps and curved grab irons that share this material.
  const ny=data[i+4],nx=data[i+3],height=y+(y<0?3.2:0)
  const radius=Math.abs(height-1.353)<.1?.086:.052
  const centre=height-radius*ny
  const row=Math.round((centre-.891)/.154)
  if(row<0||row>6||Math.abs(centre-.891-row*.154)>.0001)continue
  const axis=x-radius*nx
  if(Math.abs(Math.abs(axis)-3.117)>.0001&&Math.abs(axis+2.083)>.0001&&
     Math.abs(Math.abs(axis-1.25)-.959416)>.0001)continue
  data[i+12]=z
  data[i+13]=y+radius*(Math.atan2(ny,Math.abs(data[i+3]))-ny)
  data[i+15]=-1
 }
}

// Vertex records are followed by 16-bit indices, padded to a float boundary.
export function readGeometry(meta,raw){
 let offset=0
 const chunks=meta.counts.map(([layer,count,unique])=>{
  const geometry=new T.BufferGeometry()
  const data=new T.InterleavedBuffer(new Float32Array(raw,offset,(unique||count)*16),16)
  unwrapPipes(data.array)
  for(const [name,size,start] of [['position',3,0],['normal',3,3],['uv',2,6],['finish',4,8],['boundary',4,12]]){
   geometry.setAttribute(name,new T.InterleavedBufferAttribute(data,size,start))
  }
  offset+=data.array.byteLength
  if(unique){
   geometry.setIndex(new T.BufferAttribute(new Uint16Array(raw,offset,count),1))
   offset+=(count+(count&1))*2
  }
  return [layer,geometry]
 })
 if(offset!==raw.byteLength)throw new Error('Hull/manifest size mismatch')
 return chunks
}

// Labels on the mess tins follow the same 16-sided profile as the sleeves.
// Subdivide at the actual facet boundaries to avoid floating foil or clipping.
export function marking(id,w,h){
 if(!/^tin[0-3]$/.test(id))return new T.PlaneGeometry(w,h)
 const radius=.053,angle=Math.PI/8,corner=radius*Math.sin(angle)
 const geo=new T.PlaneGeometry(w,h,4,1)
 const p=geo.attributes.position,uv=geo.attributes.uv
 for(let i=0;i<p.count;i++){
  const x=[-w/2,-corner,0,corner,w/2][i%5]
  const z=-Math.tan(angle/2)*Math.min(corner,Math.abs(x))
          -Math.tan(1.5*angle)*Math.max(0,Math.abs(x)-corner)
  p.setXYZ(i,x,p.getY(i),z)
  uv.setX(i,.5+x/w)
 }
 return geo
}
