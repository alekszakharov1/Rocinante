import {drawSystems} from './systems.js'
import {survey} from './survey.js'
import plan from './plan.json'
import {routes,stops,landing,plantLanding} from './routes.js'
import {decks,order} from './standard.js'
export const sections=['Камбуз и жилой отсек','Трюм и шлюз','Каюты и медотсек','Машинная палуба']
const points=[
 [['Камбуз',.08,2.53],['Койки',-2.59,-2.62],['Каюта Холдена и Наоми',-.73,-7.42],['Гальюн',2.24,-7.47],['Бельевой шкаф',-2.84,-5.91],['Привод люка 03-A',1.65,-4.90]],
 [['Грузовая зона',.24,.16],['Мастерская',.08,-7.39],['Скафандры',-1.6,4.14],['Шлюз',1.25,5.25],['Панель 04-B',2.76,1.74],['Привод люка 04-A',1.65,-4.90]],
 [['Медотсек',-.07,-6.78],['Медсклад',-3.23,-.52],['Смотровая',2.85,-.35],['Каюта Амоса',-2.85,2.42],['Каюта Алекса',2.85,2.42],['Запасные койки',0,5.31],['Прачечная',4.29,-3.3],['Гальюн',4.35,-6.04],['Душевая',4.35,-8.25]]
]
const outlines=[
 [[-3.4,-9.2],[3.4,-9.2],[3.4,5.4],[-3.4,5.4],[-3.4,0],[-4.045,0],[-4.045,-5.4],[-3.4,-5.4]],
 [[-2.35,-9.2],[2.35,-9.2],[2.35,-5.4],[3.4,-5.4],[3.4,5.4],[2.5,5.4],[2.5,7.09],[0,7.09],[0,5.4],[-3.4,5.4],[-3.4,-5.4],[-2.35,-5.4]],
 [[-3.45,-9.25],[5.21,-9.25],[5.21,-2.14],[5,-2.14],[5,4],[3.45,4],[3.45,6.6],[-3.45,6.6],[-3.45,4],[-5,4],[-5,-2.14],[-3.45,-2.14]]
]
points.push(plan.stations.map(([,title,a,b,c,d])=>[title,(a+c)/2,(b+d)/2]))
outlines.push([[-2.35,-9.2],[2.35,-9.2],[2.35,-1.8],[-2.35,-1.8]])
const el=id=>document.getElementById(id)
export function drawPlan(grid,player,current,status,waypoint){
 const canvas=el('plan'),ctx=canvas.getContext('2d',{willReadFrequently:true})
 const tabs=el('decks'),list=el('legend')
 const here='Вы здесь · '+decks[current]+' / '+status
 let measuring=false,network=false,selected=current
 const state={net:0,node:0}
 const wiring=el('wiring')
 wiring.onclick=()=>{network=!network;measuring=false;select(selected)}
 const toggle=el('survey')
 toggle.onclick=()=>{network=false;measuring=!measuring;select(selected)}
 function select(d,focusIndex){
  if(selected!==d)state.node=0
  el('network').hidden=!network
  el('mapMenu').classList.toggle('wiring',network)
  wiring.setAttribute('aria-pressed',String(network))
  wiring.textContent=network?'К плану':'Сети'
  canvas.onclick=null
  selected=d
  toggle.textContent=measuring?'К маршрутам':'Высоты'
  toggle.setAttribute('aria-pressed',String(measuring))
  el('mapMenu').classList.toggle('measuring',measuring)
  el('metrics').hidden=!measuring
  canvas.setAttribute('aria-label',network?'Схема связей оборудования на палубе':measuring?'Высота над проходами. Кольцо отмечает выбранный замер.':'План палубы и маршрут. Стрелка показывает вашу позицию.')
  const scale=d===3?52:29
  const x=a=>162+a*scale,y=a=>d===3?252+(a+5.50)*scale:290+a*scale
  for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.deck===(decks[d]||'05')))
  el('here').textContent=here+(d===3&&current!==3?' · Вход через мастерскую 04':'')
  el('mapTitle').textContent=sections[d]
  const entries=[...points[d]]
  if(d!==3)entries.push(['Лифт',-.96,-1.11,'Л'],['Трап',1.65,-3.31,'Т'])
  if(d===3||d===1)entries.push([d===1?'Трап на 05':'Трап на 04',1.035,-6.705,'↕'])
  const target=waypoint?.[0]===d?entries.push([waypoint[3],waypoint[1],waypoint[2],"◆"])-1:-1
  const hint=el('routeNote')
  // Snap neighbouring spans to a shared backing-pixel boundary. Fractional
  // rectangles otherwise leave stripes when the 05 plan is enlarged.
  const [u,v]=grid.origin,walkable=new Path2D()
  const edge=n=>Math.round(n*3)/3
  grid.levels[d].forEach((row,j)=>{
   const top=edge(y((j-v)/grid.scale)),bottom=edge(y((j+1-v)/grid.scale))
   if(top===bottom)return
   for(let i=0;i<row.length;i+=2){
    const l=edge(x((row[i]-u)/grid.scale)),r=edge(x((row[i+1]-u)/grid.scale))
    walkable.rect(l,top,r-l,bottom-top)
   }
  })
  let tree
  function paint(focus){
   ctx.setTransform(3,0,0,3,0,0)
   ctx.clearRect(0,0,324,510)
   ctx.lineWidth=.6
   ctx.strokeStyle='#25343f'
   for(let j=-10;j<10;j++){
    ctx.beginPath();ctx.moveTo(x(j),0);ctx.lineTo(x(j),510);ctx.moveTo(0,y(j));ctx.lineTo(324,y(j));ctx.stroke()
   }
   ctx.beginPath()
   outlines[d].forEach(([a,b])=>ctx.lineTo(x(a),y(b)))
   ctx.closePath()
   ctx.fillStyle='#21313d';ctx.fill();ctx.strokeStyle='#94a6b0';ctx.lineWidth=1.5;ctx.stroke()
   ctx.fillStyle='#456275'
   ctx.fill(walkable)
   if(network)return drawSystems(d,state,points[d],x,y,canvas,ctx,()=>paint(-1),i=>{
    network=false;select(d,i)
   })
   if(measuring)return survey(d,current,sections,select,canvas,ctx,x,y,scale,walkable)
   hint.textContent='Выберите номер или отсек. Маршрут учитывает мебель и открытые двери.'
   if(focus>=0){
    tree??=routes(grid,d,d===current?[player.x,player.z]:d===3?plantLanding:landing)
    const path=tree.path(focus===target?waypoint.slice(1,3):stops[d][focus])
    if(path.length){
     const [a,b]=path.at(-1)
     const origin=d===current&&tree.fromHere?'От вашей позиции':'От трапа на палубе '+decks[d]
     hint.textContent=origin+' до места осмотра. Двери по пути открываются клавишей E.'
     ctx.save()
     ctx.beginPath();ctx.lineJoin='round';ctx.lineCap='round'
     path.forEach(([a,b])=>ctx.lineTo(x(a),y(b)))
     ctx.lineWidth=5;ctx.strokeStyle='#18202a';ctx.stroke()
     ctx.lineWidth=3;ctx.strokeStyle='#ff9862';ctx.stroke()
     ctx.beginPath();ctx.arc(x(a),y(b),4.6,0,Math.PI*2)
     ctx.fillStyle='#ff9862';ctx.fill();ctx.strokeStyle='#18202a';ctx.lineWidth=1.5;ctx.stroke()
     ctx.restore()
    }else hint.textContent='Выйдите на площадку трапа и снова откройте карту.'
   }
   ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.font='500 13px "IBM Plex Mono"'
   entries.forEach(([,a,b,letter],i)=>{
    ctx.beginPath();ctx.arc(x(a),y(b),focus===i?14:10,0,2*Math.PI)
    ctx.fillStyle=focus===i?'#ff9862':letter?'#92dfd4':'#e5edf1'
    ctx.fill();ctx.fillStyle='#10202b';ctx.fillText(letter||i+1,x(a),y(b)+.5)
   })
   ctx.fillStyle='#d5e0e5';ctx.fillRect(10,487,2*scale,2);ctx.fillText('2 м',10+scale,474)
   if(current===d){
    ctx.save();ctx.translate(x(player.x),y(player.z));ctx.rotate(-player.yaw)
    ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(9,8);ctx.lineTo(0,5);ctx.lineTo(-9,8);ctx.closePath()
    ctx.fillStyle='#ff814b';ctx.strokeStyle='#20120c';ctx.lineWidth=2.3;ctx.stroke();ctx.fill();ctx.restore()
   }
   Array.from(list.children).forEach((button,j)=>button.setAttribute('aria-pressed',String(j===focus)))
  }
  list.replaceChildren()
  entries.forEach(([label,,,letter],i)=>{
   const b=document.createElement('button')
   if(letter)b.className='way'
   b.innerHTML='<b>'+(letter||i+1)+'</b>'+label
   b.onclick=()=>paint(i)
   list.append(b)
  })
  canvas.onclick=event=>{
   const rect=canvas.getBoundingClientRect()
   const px=(event.clientX-rect.left)*324/rect.width,py=(event.clientY-rect.top)*510/rect.height
   const i=entries.findIndex(([,a,b])=>Math.hypot(x(a)-px,y(b)-py)<=15)
   paint(i)
  }
  paint(focusIndex??target)
 }
 tabs.replaceChildren()
 for(const d of [...order,3]){
  const b=document.createElement('button')
  b.dataset.deck=decks[d]||'05'
  if(d===3)b.title='Спуск через мастерскую на 04'
  b.textContent=b.dataset.deck+(d===current?' •':'')
  b.onclick=()=>select(d);tabs.append(b)
 }
 select(current)
}
