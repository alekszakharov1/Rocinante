// Pick a place where a visitor can stand, even if the plan pin is on furniture.
export const landing=[1.65,-2.06], lift=[.5,-1.11]
export const plantLanding=[.04,-6.7]
export const stops=[
 [[1.65,2.38],[-2.21,-.91],[.58,-7.8],[2.1,-6.8],[-2.53,-5.91],[1.65,-4.90]],
 [[1.25,1.58],[0,-7.16],[-1.84,4.07],[1.25,5.25],[1.74,1.73],[1.65,-4.90]],
 [[-.24,-8.12],[-2.65,-1.31],[2,-.31],[-1.51,2.5],[1.51,2.5],[0,5.5],[4.35,-3.51],[4.62,-5.49],[4.62,-8.18]]
].map(a=>[...a,lift,landing])

// Build the predecessor tree once per selected deck, on demand. Four connected
// neighbours prevent diagonal paths through two touching obstacles. As for the
// collision mask, sliding doors are shown open. There is no navigation work
// during ordinary rendering.
stops[1].push(plantLanding)
stops.push([[-.56,-7.7],[-.76,-5.21],[.87,-3.65],[0,-3.45],[-.85,-3.14],[0,-7.64],plantLanding])
export function routes(grid,deck,start){
 const rows=grid.levels[deck], [u,v]=grid.origin,s=grid.scale
 const w=u*2+1
 const index=([x,z])=>Math.round(x*s)+u+w*(Math.round(z*s)+v)
 const coords=i=>[(i%w-u)/s,(Math.floor(i/w)-v)/s]
 const prev=new Int32Array(rows.length*w)
 let count=0
 rows.forEach((row,j)=>{
  for(let i=0;i<row.length;i+=2){
   prev.fill(-1,j*w+row[i],j*w+row[i+1])
   count+=row[i+1]-row[i]
  }
 })
 const origin=index(start),fromHere=prev[origin]===-1
 const root=fromHere?origin:index(deck===3?plantLanding:landing)
 const queue=new Int32Array(count)
 queue[0]=root;prev[root]=root
 let end=1
 const offsets=[-1,1,-w,w]
 for(let i=0;i<end;i++){
  const p=queue[i]
  for(let t=0;t<4;t++){
   const n=p+offsets[t]
   if(prev[n]!==-1)continue
   prev[n]=p
   queue[end++]=n
  }
 }
 return {
  fromHere,
  path(destination){
   const points=[]
   let p=index(destination)
   if(!prev[p]||prev[p]===-1)return []
   let last=0
   while(p!==root){
    const step=prev[p]-p
    if(step!==last)points.push(coords(p))
    p=prev[p];last=step
   }
   points.push(coords(root))
   return points.reverse()
  }
 }
}
