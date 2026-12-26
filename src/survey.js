import measurements from './headroom.json'
import {decks,heights,pitch,order} from './standard.js'
const el=id=>document.getElementById(id)
const metres=n=>n.toFixed(2).replace('.',',')+' м'
const colour=v=>v<230?'#ff965b':v<265?'#e4c480':'#79cfc6'

export function survey(d,current,sections,select,canvas,ctx,x,y,scale,walkable){
 const {mode,area,runs}=measurements[d]
 const levels=el('levels')
 levels.replaceChildren()
 for(const i of [...order,3]){
  const b=document.createElement('button')
  b.dataset.deck=decks[i]
  b.setAttribute('aria-pressed',String(i===d))
  const elevation=heights[i]
  b.innerHTML='<b>'+decks[i]+'</b><span>'+sections[i]+(i===current?' •':'')+'</span><em>'+(elevation>0?'+':'')+metres(elevation)+'</em>'
  b.onclick=()=>select(i)
  levels.append(b)
 }
 const cm=mode/1000
 el('buildUp').textContent=d===2?'Выше — вне тура':'До пола '+decks[d===3?1:d===1?0:2]+' ≈ '+metres(pitch-cm)
 el('typical').textContent=metres(cm)
 el('walkArea').textContent=area.toFixed(1).replace('.',',')+' м²'
 const half=scale/20,step=scale/10
 const points=[]
 ctx.save()
 ctx.clip(walkable)
 for(const [id,count,h] of runs){
  const a=x((id%120-60)/10),b=y((Math.floor(id/120)-100)/10)
  ctx.fillStyle=colour(h)
  ctx.fillRect(a-half-.16,b-half-.16,count*step+.32,step+.32)
  for(let i=0;i<count;i++)points.push([a+i*step,b,h])
 }
 ctx.restore()
 ctx.textAlign='center'
 ctx.font='500 13px "IBM Plex Mono"'
 ctx.fillStyle='#b9ccda'
 ctx.fillText('2 м',10+scale,479)
 ctx.fillRect(10,487,2*scale,2)
 const background=ctx.getImageData(0,0,canvas.width,canvas.height)
 function mark(p){
  ctx.putImageData(background,0,0)
  el('reading').textContent=p?'Высота в точке ≈ '+metres(p[2]/100):'Нет замера. Выберите цветной участок.'
  if(!p)return
  ctx.lineWidth=3
  ctx.strokeStyle='#10171e'
  ctx.beginPath();ctx.arc(p[0],p[1],8,0,Math.PI*2);ctx.stroke()
  ctx.lineWidth=1.5;ctx.strokeStyle='#fff';ctx.stroke()
  ctx.fillStyle='#11191e';ctx.fillRect(p[0]-2,p[1]-2,4,4)
 }
 const lowest=points.reduce((a,b)=>a[2]<b[2]?a:b)
 el('low').onclick=()=>mark(lowest)
 mark(lowest)
 canvas.onclick=e=>{
  const r=canvas.getBoundingClientRect()
  const a=(e.clientX-r.left)*324/r.width,b=(e.clientY-r.top)*510/r.height
  let nearest,dist=step*.8
  for(const p of points){
   const delta=Math.hypot(p[0]-a,p[1]-b)
   if(delta<dist){dist=delta;nearest=p}
  }
  mark(nearest)
 }
}
