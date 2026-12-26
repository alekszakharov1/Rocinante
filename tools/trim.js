// Process only fixed objects on the same deck. Retain the original baking
// geometry and vertex attributes, including each panel's own lightmap.
const axes=[0,1,2], eps=1e-6
function transform(p,m){
 const q=p.slice()
 for(const k of axes)q[k]=p[0]*m[k]+p[1]*m[4+k]+p[2]*m[8+k]+m[12+k]
 return q
}
function subtract(poly,box,axis){
 // The two runs at a strap bend share a side plane. Clip in the tilted
 // segment's own coordinates, then restore world space.
 if(box.local){
  const local=poly.map(p=>transform(p,box.inverse))
  return subtract(local,box.local,box.local.axis).map(part=>part.map(p=>transform(p,box.matrix)))
 }
 const u=(axis+1)%3,v=(axis+2)%3
 const cuts=[[u,box.lo[u]+box.r,1],[u,box.hi[u]-box.r,-1],
             [v,box.lo[v]+box.r,1],[v,box.hi[v]-box.r,-1]]
 // Split against the four edges of the flat area. Bevels are left intact.
 // Retain the outside polygons, triangulated only after all cuts.
 const parts=[]
 for(const [k,value,s] of cuts){
  const inner=[],outer=[]
  let a=poly.at(-1),d=s*(a[k]-value)
  for(const b of poly){
   const e=s*(b[k]-value)
   if(d*e<0){
    const t=d/(d-e),point=a.map((n,j)=>n+t*(b[j]-n))
    point[k]=value
    inner.push(point);outer.push(point)
   }
   if(e>=0)inner.push(b)
   if(e<=0)outer.push(b)
   a=b;d=e
  }
  if(inner.length<3)return [...parts,poly]
  if(outer.length>=3)parts.push(outer)
  poly=inner
 }
 return parts
}
export function trimmer(objects){
 const byLayer=new Map()
 for(const [id,{layer,geo,box}] of objects.entries()){
  if(![0,1,13,29].includes(layer))continue
  geo.computeBoundingBox()
  if(!box)continue
  const matrix=box.m.elements
  let oriented
  if(matrix.slice(0,12).some(n=>Math.abs(n-Math.round(n))>1e-9)){
   if(box.bevel)continue
   const axis=axes.find(k=>axes.some(j=>Math.abs(matrix[k+4*j])>1-1e-12))
   if(axis===undefined)continue
   const local={axis:axes.find(j=>Math.abs(matrix[axis+4*j])>1-1e-12),
    lo:box.dims.map(v=>-v/2),hi:box.dims.map(v=>v/2),r:0}
   oriented={axis,local,matrix,inverse:box.m.clone().invert().elements}
  }
  const {min,max}=geo.boundingBox
  if(!byLayer.has(layer))byLayer.set(layer,[])
  byLayer.get(layer).push({id,lo:min.toArray(),hi:max.toArray(),r:box.bevel,...oriented})
 }
 let removed=0,trimmed=0
 function emit(data,id,records){
  const {layer,geo,box}=objects[id]
  const solids=byLayer.get(layer)
  if(!solids){for(const record of records)data.push(...record);return}
  const min=geo.boundingBox.min.toArray(),max=geo.boundingBox.max.toArray()
  const nearby=solids.filter(o=>o.id!==id&&axes.every(k=>min[k]<=o.hi[k]+eps&&max[k]>=o.lo[k]-eps))
  for(let i=0;i<records.length;i+=3){
   const a=records[i],b=records[i+1],c=records[i+2]
   const lo=axes.map(k=>Math.min(a[k],b[k],c[k])),hi=axes.map(k=>Math.max(a[k],b[k],c[k]))
   // Interior of a convex solid. Thin tubes retain their end caps for
   // inspection even under the removable access covers.
   if(box&&nearby.some(o=>!o.local&&axes.every(k=>lo[k]>o.lo[k]+o.r+eps&&hi[k]<o.hi[k]-o.r-eps))){
    removed++;continue
   }
   const k=axes.find(k=>hi[k]-lo[k]<eps)
   if(k===undefined){data.push(...a,...b,...c);continue}
   const u=(k+1)%3,v=(k+2)%3
   const positive=(b[u]-a[u])*(c[v]-a[v])>(b[v]-a[v])*(c[u]-a[u])
   let pieces
   for(const o of nearby){
    if(o.id>id||(o.local&&o.axis!==k)||Math.abs((positive?o.hi[k]:o.lo[k])-a[k])>eps)continue
    if([u,v].some(j=>o.hi[j]-o.lo[j]<=2*o.r+eps||hi[j]<=o.lo[j]+o.r+eps||lo[j]>=o.hi[j]-o.r-eps))continue
    pieces=(pieces||[[a,b,c]]).flatMap(poly=>subtract(poly,o,k))
   }
   if(!pieces){data.push(...a,...b,...c);continue}
   trimmed++
   for(const p of pieces)for(let j=2;j<p.length;j++)data.push(...p[0],...p[j-1],...p[j])
  }
 }
 return {emit,report:()=>console.log('Interior triangles removed',removed,'planar candidates',trimmed)}
}
