import {sheet,box} from './model.js'
const {sin,cos,abs,min,max,PI,exp}=Math
const fall=(x,w)=>exp(-((x/w)**2))
const linen='d1c5af/2',hem='988b72/2'
// X runs from head to foot. Z is the breadth of the bed. The two
// pillow faces share their piping, the quilt drops over the mattress.
const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
// More samples around the sewn perimeter, where curvature changes fastest.
export function pillow(x,y,z,w,d,phase){
 const face=(u,v,side)=>{
  const a=sin(PI*(u-.5)),b=sin(PI*(v-.5))
  const outer=max(abs(a),abs(b)),edge=1-outer
  const loft=Math.sqrt(max(0,(1-a*a)*(1-b*b)))
  const corner=a*a*b*b
  const crease=(p,q,t)=>fall(p+.115*sin(q*3+t),.08)*fall(abs(q)-.79,.21)
  const pinch=.012*crease(a-.34,b,phase)+.014*crease(b+.44,a,phase+1)
   +.009*crease(b-.26,a,phase*2)+.007*crease(a+.54,b,-phase)
  const seam=.006*corner+.003*sin(5*b+phase)*a+.004*cos(6*a-phase)*b
  const hollow=fall(a-.11*sin(phase),.5)*fall(b+.09*cos(phase),.49)
  const top=.114*loft-.035*hollow+.004*sin(6*b+phase+3*a)*loft-pinch*ease(edge/.07)
  return [x+a*w*.5*(1-.073*b**6)+.005*cos(4*b+phase)+.004*sin(b*9+phase)*a,
   y+seam+side*.003+(side>0?top:-.091*loft),
   z+b*d*.5*(1-.058*a**6)+.007*sin(4*a+phase)]
 }
 const nu=24,nv=30
 for(const s of [-1,1])sheet(nu,nv,(u,v)=>face(u,v,s),linen,s===1)
 for(const side of [0,1]){
  sheet(nv,1,(v,t)=>face(side,v,2*t-1),hem,!!side)
  sheet(nu,1,(u,t)=>face(u,side,2*t-1),hem,!side)
 }
}
// Crown shared by the compressed duvet and the underside of the webbing.
const crown=(z,span)=>.008*max(0,1-(2*z/span)**2)
export function quilt(x,y,w,d,color,belts,phase){
 const p=(u,v)=>{
  const z=(v-.5)*d
  const dx=x+(u-.5)*w+.015*cos(v*9+phase)*(1-u)**5
  const gap=min(...belts.map(b=>abs(dx-b)))
  const load=ease((gap-.048)/.113)
  const side=ease((abs(2*v-1)-.84)/.16)
  const drift=.031*sin(z*8+phase)+.021*cos(u*9+phase)
  const fold=(offset,slope,width)=>fall(u-offset-slope*z+drift,width)
  const gathers=.015*fold(.34,.21,.057)-.012*fold(.405,.235,.034)
    +.019*fold(.77,-.18,.075)-.017*fold(.84,-.23,.036)
  const roll=.012*sin(z*14+u*7+phase)+.007*cos(z*23-u*14+phase)
  const hemLift=.009*fall(u-.094,.037)-.008*fall(u-.127,.023)
  const loft=.047+roll+gathers+hemLift-.017*side+.009*sin(u*37+phase)*side
  return [dx,y+crown(z,d)-.002+load*max(.008,loft),z]
 }
 // Insert samples at the webbing edges so interpolation stays under both straps.
 const ticks=Array.from({length:45},(_,i)=>i/44)
 for(const b of belts)for(const s of [-1,1]){
  const t=(b+s*.05-x)/w+.5
  if(ticks.every(a=>abs(a-t)>.004))ticks.push(t)
 }
 ticks.sort((a,b)=>a-b)
 const nx=ticks.length-1,at=u=>ticks[Math.round(u*nx)]
 sheet(nx,24,(u,v)=>p(at(u),v),color,true)
 // The return wraps down at the head instead of ending in an open plane.
 const cuff=(u,v)=>{
  const [a,b,c]=p(.1*u,v)
  return [a-.018*(1-u),b+.0015+.021*sin(PI*u)-.007*u**10,c]
 }
 sheet(10,24,cuff,'b5a992/2',true)
 sheet(24,4,(v,t)=>{
  const [a,b,c]=p(0,v)
  return [a-.018*(1-t)-.009*sin(PI*t),b+.0015-.066*t,c]
 },'b5a992/2',true)
 for(const s of [0,1]){
  // Continue the turned sheet around each side and tuck it into the quilt.
  sheet(10,4,(u,t)=>{
   const [a,b,c]=cuff(u,s)
   return [a+(1-u)*(.018*t-.009*sin(PI*t)),b-(.066-.033*u)*t,
    c+(2*s-1)*u*(.009*sin(PI*t)-.014*t)]
  },'b5a992/2',!!s)
  sheet(nx,5,(u,t)=>{
   const [a,b,c]=p(at(u),s)
   return [a,b-(b-y+.119)*t,c+(s*2-1)*sin(PI*at(u))*(.012*sin(PI*t)+.006*sin(34*at(u)+phase)*t)]
  },color,!!s)
  sheet(24,5,(v,t)=>{
   const [a,b,c]=p(s,v)
   return [a+(s*2-1)*.012*sin(t*PI)*sin(PI*v),b-(b-y+.119)*t,c]
  },color,!s)
 }
}
// Local +Z follows a belt from one anchor to the other. The top and both
// radiused returns share arc-length texture coordinates, even on bends.
export function restraint(x,y,z,width,span,drop,colour,medical=false){
 const r=medical?.047:.031,half=span/2-r,thick=medical?.013:.007
 const arc=r*PI/2,total=half+arc+drop-r
 const steps=[0]
 for(let i=1;i<=9;i++)steps.push(i*half/9)
 for(let i=1;i<=5;i++)steps.push(half+arc*i/5)
 steps.push(total)
 const lengths=[...steps.slice(1).reverse().map(t=>-t),...steps]
 const distance=v=>lengths[Math.round(v*(lengths.length-1))]
 const surface=(u,v,h)=>{
  const l=distance(v),a=abs(l),s=l<0?-1:1
  const theta=min(PI/2,max(0,(a-half)/r))
  const offset=h*thick+.0018*sin(PI*u)
  const top=a<half&&!medical?crown(a,2*half):0
  return [x+(u-.5)*width,y+top+(r+offset)*cos(theta)-r-max(0,a-half-arc),
   z+s*(min(half,a)+(r+offset)*sin(theta))]
 }
 const n=lengths.length-1
 const uv=(u,v)=>[(u-.5)*width,distance(v),width*.5,total]
 for(const s of [-1,1])sheet(4,n,(u,v)=>surface(u,v,s),colour,s===1,uv)
 for(const s of [0,1]){
  sheet(n,1,(v,h)=>surface(s,v,h*2-1),colour,!!s,(v,h)=>uv(s,v))
  sheet(4,1,(u,h)=>surface(u,s,h*2-1),colour,!s,(u,h)=>uv(u,s))
 }
}
// Fabric gathers at rings at the top, blooms lower down and hangs in
// asymmetric folds. The opening faces local +Z.
export function curtain(x,y,z,width,h,color,phase){
 const n=6
 const profile=(u,v)=>[
  x+(u-.5)*width*(1+.12*(1-v))+.016*sin(4*v+phase)*(1-v),
  y+v*h+.014*cos(2*PI*n*u)*(1-v),
  z+(.036+.013*(1-v))*sin(2*PI*n*u+.38*sin(v*4+u*8+phase)*(1-v))+.01*sin(4*v+phase)]
 for(const back of [false,true])sheet(42,9,(u,v)=>{
  const [a,b,c]=profile(u,v)
  return [a,b,c+(back?-.002:.002)]
 },color,back)
 sheet(42,1,(u,t)=>{
  const [a,b,c]=profile(u,.031+t*.022)
  return [a,b,c+.004]
 },'626355/2')
 for(let j=0;j<n;j++){
  const a=x+width*((j+.5)/n-.5)
  box(a,y+h+.006,z,.025,.054,.022,'242b2f')
 }
}

// Removable mattress sleeve. The cover rises between the three restraint
// straps and gathers at the stitched edge. Head cushion bears on the cover.
export function mattress(z,depth,side){
 const surface=(u,v)=>{
  const x=(u-.5)*.922,along=z+(v-.5)*depth
  const edge=Math.min(.461-abs(x),depth*Math.min(v,1-v))
  const belt=Math.min(...[1.128,1.832,2.432].map(t=>abs(along-t)))
  const load=Math.min(1,Math.max(0,(belt-.06)*11))
  const crease=sin(36*along+side*2+9*x)*.004+sin(62*x+11*along)*.002
  const roll=.012*fall(edge-.036,.019)-.017*fall(edge,.024)
  const loft=.013+.011*cos(5.1*x)+crease*fall(edge-.102,.095)
  const cushion=fall(along-.66,.25)*fall(x,.32)
  return [x,.840+load*(loft+roll-.016*cushion),along]
 }
 sheet(24,22,surface,'c9c8b9/2',true)
 for(const s of [0,1]){
  sheet(22,2,(v,t)=>{
   const [x,y,a]=surface(s,v)
   return [x+(s?1:-1)*.005*sin(PI*t),y+(.803-y)*t,a]
  },'a4a99e/2',!s)
  sheet(24,2,(u,t)=>{
   const [x,y,a]=surface(u,s)
   return [x,y+(.803-y)*t,a+(s?1:-1)*.004*sin(PI*t)]
  },'a4a99e/2',!!s)
 }
}
