// Tileable physical finish maps, in ship units. RG stores slopes of the height
// field, B modulates base colour and A is perceptual roughness. No external art.
import {gzipSync} from 'node:zlib'
import {writeFileSync} from 'node:fs'
const S=384,N=S*S,TAU=2*Math.PI
let seed=13579
function rand(){return (seed=seed*16807%2147483647)/2147483647}
const ease=x=>x*x*(3-2*x)
const mix=(x,y,f)=>x+(y-x)*f
const tile=x=>(x%S+S)%S
const at=(x,y)=>tile(x)+tile(y)*S
function field(w,h=w){
 const g=Float32Array.from({length:w*h},()=>rand()*2-1)
 return (u,v)=>{
  const x=(u-Math.floor(u))*w,y=(v-Math.floor(v))*h
  const i=x|0,j=y|0,f=ease(x-i),a=j*w,b=((j+1)%h)*w,k=(i+1)%w
  return mix(mix(g[i+a],g[k+a],f),mix(g[i+b],g[k+b],f),ease(y-j))
 }
}
const data=new Uint8ClampedArray(N*9*4)
// Layer 1 is unused by emissive geometry (the renderer exits before sampling).
// Reuse it for webbing so the array still fits the original GPU allocation.
for(const kind of [0,2,3,4,5,6,7,1,8]){
 const h=new Float32Array(N),cuts=new Float32Array(N)
 const warp=field(3,4),patch=field(9),smudge=field(26),speckle=field(113),brush=field(7,318),wood=field(5,38),grain=field(11,154)
 for(let j=0;j<(kind===5?410:135);j++){
  const x=rand()*S,y=rand()*S,a=(rand()-.5)*(kind===5?.12:3.14)
  const l=2+rand()**3*68
  for(let i=0;i<l;i++)cuts[at(Math.floor(x+Math.cos(a)*i),Math.floor(y+Math.sin(a)*i))]=Math.sin(i*Math.PI/l)*(.42+.51*rand())
 }
 // Fine parallel rubs left by cleaning metal, distinct from deep nicks.
 const rub=new Float32Array(N)
 if(kind===5||kind===6){
  for(let n=0;n<26;n++){
   const x0=S*rand(),y0=S*rand(),theta=rand()*TAU
   const c=Math.cos(theta),s=Math.sin(theta),curve=(rand()-.5)*.004
   for(let j=0;j<12;j++){
    const len=7+rand()**2*71,start=rand()*15,drift=rand()*14,force=rand()*.65
    for(let i=0;i<len;i++){
     const x=start+i,y=drift+x*x*curve
     rub[at(Math.floor(x0+c*x-s*y),Math.floor(y0+s*x+c*y))]+=force*Math.sin(i*Math.PI/len)
    }
   }
  }
 }
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
  const u=x/S,v=y/S,i=y*S+x,j=4*(i+N*kind)
  const f=rand()-.5,b=warp(u,v),m=patch(u,v),s=smudge(u,v),p=speckle(u,v),k=cuts[i]
  let a=.08*b+.066*m+.062*s+.075*p+.087*f-.34*k
  let r=.51+.051*b+.06*m+.053*s+.09*k
  let height=.11*f+.053*p+.035*s-.19*k
  if(kind===8){
   // Moulded elastomer. Shallow pebbles broken up by isolated pinholes.
   // Keep the factory texture separate from the polished contact areas.
   const cell=speckle(u+.004*m,v+.004*s)
   const pore=ease(Math.max(0,Math.min(1,(-cell+.42*f-.54)*2.4)))
   const crust=Math.abs(cell)-.36
   height=.105*f+.18*crust-.31*pore+.026*m
   a=.092*b+.084*s+.12*crust-.44*pore+.127*f
   r=.785+.046*s+.075*crust+.055*pore
  }else if(kind===1){
   // Warp faces in a herringbone tape. Its borders are bound in the shader.
   const rib=Math.cos(TAU*48*u)
   const weft=Math.sin(TAU*(v*32+Math.abs((u*4)%1-.5)*4))
   const lint=Math.max(0,p+.38*f-.72)
   height=.135*rib+.116*weft+.15*lint
   a=.29*rib+.26*weft+.09*s+.13*f+.44*lint
   r=.72+.046*weft-.047*lint
  }else if(kind===5){
   const streak=brush(u+.005*m,v+.001*b)
   const satin=grain(u,v)
   // Long hairlines cut by a finishing belt, interrupted where the
   // abrasive lifted. Thin furrows polish one lip and shade the other.
   const cut=Math.max(0,grain(u,v+.001*b)-.47)*(.9+.64*m)
   const shoulder=Math.max(0,grain(u,v+.001*b-1/S)-.47)*(.9+.64*m)
   a=.044*b+.032*s+.064*p+.124*streak+.079*satin+.061*f-.21*k+.19*rub[i]+.37*shoulder-.47*cut
   r=.363+.036*m+.06*s+.061*streak+.074*k+.18*rub[i]-.033*satin-.22*shoulder+.18*cut
   height=.074*streak+.017*s+.028*f-.092*k-.14*rub[i]-.16*cut+.08*shoulder
  }else if(kind===4){
   // The wear coat follows a printed ash veneer. Narrow pores follow the
   // annual rings and the fibre direction bends around the growth figure.
   const phase=v+.035*b+.008*m+.003*wood(u,v)
   const curl=Math.sin(TAU*(3*u+v)+1.2*b)
   const t=phase+.013*curl
   const l=wood(u,t),g=grain(u,t+.003*l)
   const ring=.5+.5*Math.cos(TAU*29*t+2.2*l)
   const late=Math.pow(ring,6)
   const pore=Math.pow(Math.max(0,.84*g+.22*p+.28*f),3)
   a=.182*l+.172*g+.14*b+.077*f-.29*k+.103*ring-.324*late-.414*pore
   r=.416+.054*l+.056*g+.046*b+.12*k+.062*late+.15*pore
   height=.049*g+.027*l+.018*f-.142*k-.044*late-.11*pore
  }else if(kind===2){
   // Two-over-two twill. 64 yarns give six samples per thread.
   const tx=u*64+.18*m+.07*s,ty=v*64+.17*b+.08*s
   const warpTop=((Math.floor(tx)-Math.floor(ty)+68)%4)<2
   const longitudinal=-Math.cos(TAU*(warpTop?tx:ty))
   const cross=-Math.cos(TAU*(warpTop?ty:tx))
   const thread=.72*longitudinal+.19*cross+(warpTop?.28:-.28)
   const fuzz=Math.max(0,p+.39*f-.64)
   const fold=Math.pow(1-Math.abs(wood(u+.011*b,v+.034*m)),5)
   height=.215*thread+.067*f+.083*p-.096*fold+.13*fuzz
   a=.41*thread+.16*f+.076*s+.092*b+.105*m-.19*fold+.43*fuzz
   r=.768+.056*s+.035*fold-.065*thread
  }else if(kind===7){
   // Pebbled cover with shallow, elongated creases.
   const crease=Math.pow(1-Math.abs(wood(u+.008*s,v+.019*m)),8)
   const pore=Math.abs(p+.21*f)
   height=.08*f+.18*pore-.12*crease+.168*m
   a=.084*b+.072*m+.099*s-.222*crease+.184*(pore-.39)+.121*f
   r=.576+.067*s+.074*m+.09*crease
  }else if(kind===3){
   const stud=Math.max(0,1-Math.hypot((u*32)%1-.5,(v*32)%1-.5)*3)
   a+=.21*stud-.06;r=.61+.07*m-.19*stud
   height+=.35*stud
  }else if(kind===6){
   const dent=Math.max(0,.137-Math.abs(wood(v,u)))*Math.max(0,b)
   a=.048*b+.049*m+.028*s+.061*f-.35*k-.76*dent+.095*rub[i]
   r=.432+.097*m+.059*p+.09*s+.17*k+.31*dent
   height=.08*p+.05*f+.14*m-.14*k-.07*rub[i]
  }
  h[i]=height
  data[j+2]=128+128*a
  data[j+3]=255*r
 }
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
  const j=4*(at(x,y)+N*kind)
  data[j]=128+112*(h[at(x-1,y)]-h[at(x+1,y)])
  data[j+1]=128+112*(h[at(x,y-1)]-h[at(x,y+1)])
 }
}
writeFileSync('public/finishes.bin',gzipSync(data,{level:6}))
