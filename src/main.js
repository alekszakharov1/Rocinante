import {units,storageHit,inTravel} from './lockers.js'
import {makeAmbience} from './audio.js'
import {chapters,tasks,waypoint,obstructs,drawerZ} from './freight.js'
import {createMeter} from './meter.js'
import {doors,doorNear,hitsDoor} from './privacy.js'
import {decks,stops,heights,eye,order} from './standard.js'
import {drawPlan,sections} from './map.js'
import {canStand} from './passages.js'
import {createGuide} from './guide.js'
import {setup} from './render.js'
const $=q=>document.querySelector(q)
const canvas=$('#view'),dialog=$('dialog'),prompt=$('#action')
let opening=false
const player={slot:-1,extension:0,drive:[0,0],x:.87,y:eye,z:4.663,yaw:.2193,pitch:-.14,door:0,hatch:0,cover:0,armed:null,platform:0,plant:0,upperHatch:0,gates:[0,0,0],riding:false}
player.privacy=doors.map(d=>d.initial)
const privacyTarget=player.privacy.slice()
let audio,speaking=false
const guide=createGuide(active=>{
 speaking=active
 audio?.narrate(active)
})
const sense=$('#sense')
try{
 const n=Number(localStorage.getItem('roci.sensitivity'))
 if(n>=25&&n<=200)sense.value=n
}catch{}
function sensitivity(){ $('#senseValue').textContent=sense.value+' %' }
sensitivity()
sense.oninput=()=>{
 sensitivity()
 try{localStorage.setItem('roci.sensitivity',sense.value)}catch{}
}
if(/^https?:$/.test(location.protocol)&&document.querySelector('script[type=module][src]')&&import.meta.env.PROD)$('#revisions').hidden=false
const quality=$('#quality')
const notes={
 fast:'Меньше пикселей и проще отражения. Подходит, если движение прерывается.',
 balanced:'Полное освещение и отражения с умеренным разрешением.',
 high:'Повышенное разрешение и более чёткие текстуры под углом. Нагрузка на видеокарту выше.'
}
try{
 const saved=localStorage.getItem('roci.quality')
 if(Object.hasOwn(notes,saved))quality.value=saved
}catch{/* Storage can be disabled for embedded or local pages. */}
$('#qualityNote').textContent=notes[quality.value]
const keys=new Set()
const driveTarget=[0,0]
let coverTarget=0,ride=null
let deck=0,climb=null,doorTarget=0,drag=null,step=0,dirty=true,last=0
const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v))
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const dist=(x,z)=>Math.hypot(player.x-x,player.z-z)
function sound(...args){audio?.beep(...args)}
function updateSound(){
 if(!audio)return
 const t=ride?.time-ride?.call
 audio.update(player,!!ride&&(t<0||t>=2.58&&t<5.54))
}
function buttonState(button,state,icon,title){
 button.setAttribute('aria-pressed',state)
 button.title=title;button.setAttribute('aria-label',title)
 button.querySelector('use').setAttribute('href','#'+icon)
}
function soundFailed(error){
 const failed=audio
 audio=null
 try{failed?.dispose()}catch{}
 console.warn('Звук отключён',error)
 buttonState($('#sound'),false,'muted','Звук недоступен. Повторить')
}
$('#sound').onclick=()=>{
 try{
  if(!audio){
   const source=makeAmbience(error=>{if(audio===source)soundFailed(error)})
   audio=source
  }
  const on=audio.toggle()
  audio.narrate(speaking)
  updateSound()
  if(on)sound(633,.25)
  if(audio)buttonState($('#sound'),on,on?'audio':'muted',on?'Выключить звук':'Включить звук')
 }catch(error){soundFailed(error)}
}
$('#journal').onclick=()=>{start.disabled=!!(climb||ride)&&!player.job;openMenu(dialog)}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target!==dialog)return;const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}
$('#full').onclick=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen()
 else try{await document.documentElement.requestFullscreen()}catch{$('#full').title='Используйте F11'}
}
document.onfullscreenchange=()=>buttonState($('#full'),!!document.fullscreenElement,document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'Выйти из полноэкранного режима':'На весь экран')
function facingPanel(){
 const dx=2.84-player.x, dz=1.738-player.z
 const distance=Math.hypot(dx,dz)
 return deck===1 && distance<1.88 && Math.abs(dz)<1.07 &&
  (-Math.sin(player.yaw)*dx-Math.cos(player.yaw)*dz)>.68*distance
}
function byLift(){
 return player.x>-.16 && player.x<(deck===2?.86:1.94) && Math.abs(player.z+1.11)<.69 &&
  (player.x<.66 || Math.sin(player.yaw)>.52)
}
function byDrive(){
 return deck<2 && player.z< -4.43 && player.z> -5.36 && player.x>.51
}
function facingDrive(){
 if(!byDrive())return false
 const dx=1.65-player.x,dz=(deck?-4.41:-4.47)-player.z
 return -Math.sin(player.yaw)*dx-Math.cos(player.yaw)*dz>.56*Math.hypot(dx,dz)
}
function byLinen(){
 return !deck&&player.z< -5.4&&player.z> -6.4&&player.x< -1.08
}
const upperRooms={wash:'Прачечная',shower:'Душевая',wc:'Гальюн',bay:'Медотсек',amos:'Каюта Амоса',alex:'Каюта Алекса',extra:'Запасные койки',stores:'Медсклад',exam:'Смотровая',lobby:'Жилая палуба'}
function upperZone(){
 const {x,z}=player
 if(x>3.45&&z< -2.14)return z< -7.49?'shower':z< -4.6?'wc':'wash'
 if(z< -4.6)return 'bay'
 if(z>4)return 'extra'
 if(z>1)return x< -1?'amos':x>1?'alex':'lobby'
 if(z> -2.14&&x< -1.82)return 'stores'
 if(z> -1.62&&x>1)return 'exam'
 return 'lobby'
}
function storyStop(){
 if(ride)return 'lift'
 if(climb)return 'ladder'
 if(deck===3){
  if(player.z< -7.29&&player.x<-.33)return 'thermal'
  if(player.z< -5.70)return 'service'
  if(player.x>.51)return 'switchboard'
  if(player.x<-.37)return 'thermal'
  return 'boundary'
 }
 if(deck===2)return byLift()?'lift':player.x>1&&player.x<=3.45&&player.z< -1.62?'ladder':upperZone()
 if(byLinen())return 'linen'
 if(byDrive())return 'drive'
 if(!deck&&player.z< -5.4&&player.x>1.25)return 'head'
 if(byLift())return 'lift'
 if(!deck&&player.x<-.15&&player.z< -6.4)return 'postcards'
 if(!deck&&player.z< -5.4)return 'cabin'
 if(deck&&player.z>3.29&&player.x<0)return 'suits'
 if(!deck){
  if(player.z>.05)return 'galley'
  return player.x>.85&&player.z< -1.39?'ladder':'bunks'
 }
 if(player.z< -7.33)return 'bench'
 if(player.z< -5.4)return 'workshop'
 if(facingPanel())return coverTarget?'pipes':'panel'
 if(player.z>3.29)return 'window'
 return player.z>1.3?'airlock':'cargo'
}
const card=$('#freight'),start=$('#freightStart')
function endJob(){
 if(!player.job)return
 player.job=null;player.armed=null
 card.hidden=true
 start.innerHTML='Начать у шлюза <kbd>C</kbd>'
 dirty=true
}
function toggleJob(){
 if(dialog.open)dialog.close()
 if(player.job&&player.job.stage!==11)return endJob()
 if(ride||climb||!grid)return
 if(!$('#story').hidden)guide.toggle()
 keys.clear()
 Object.assign(player,{job:{stage:0,drawer:0},x:1.25,z:4.67,y:eye+heights[1],yaw:0,pitch:-.12,door:0,armed:null,platform:1})
 deck=1;doorTarget=0;dirty=true
 start.innerHTML='Завершить маршрут <kbd>C</kbd>'
 card.hidden=false
}
start.onclick=$('#fromStory').onclick=toggleJob
$('#leaveJob').onclick=endJob
$('#jobMap').onclick=()=>player.job.stage===11?toggleJob():toggleMap()
function toggleStories(){endJob();guide.toggle()}
$('#tour').onclick=toggleStories
function showJob(){
 const s=player.job.stage
 const close=s>=8&&s<=10&&player.x<=-3.72&&Math.abs(player.z-drawerZ)<.89
 const id=s+'-'+close
 if(card.dataset.state===id)return
 card.dataset.state=id
 const [title,text,hint]=chapters[s]
 card.querySelector('small').textContent='ПУТЬ ГРУЗА  /  '+String(Math.min(s+1,11)).padStart(2,'0')+' ИЗ 11'
 card.querySelector('.track div').style.width=Math.min(100,(s+1)/11*100)+'%'
 card.querySelector('h2').textContent=title
 card.querySelector('p').textContent=text
 card.querySelector('footer').textContent=close?'Отступите на полшага от фасада, чтобы освободить место для лотка.':hint
 $('#jobMap').innerHTML=s===11?'Начать заново <kbd>C</kbd>':'Карта маршрута <kbd>M</kbd>'
 if(s===11)start.innerHTML='Повторить у шлюза <kbd>C</kbd>'
 card.scrollTop=0
}
function jobAction({stage:s,drawer}){
 if(s===0&&Math.abs(player.x-1.25)<1.05&&Math.abs(player.z-3.29)<1.94&&!doorTarget)return 'airlock'
 if(s===1||s===2){
  const d=dist(-.65,1.59)
  if(d<1.46&&((player.x+.65)*Math.sin(player.yaw)+(player.z-1.59)*Math.cos(player.yaw))>.52*d)return 'job'
 }
 if(s===3&&byLift()||s===5||s===6)return 'job'
 if(s>=8&&s<=10&&!player.job.closing&&player.x> -3.72&&player.x< -2.83&&Math.abs(player.z-drawerZ)<.66&&Math.sin(player.yaw)>.63&&(s===8||drawer===1))return 'job'
 return null
}
function advanceJob(job){
 if(job.stage===6)return chooseLift()
 if(job.stage===3){
  ride={...player,time:0,dest:2,call:0}
  player.riding=true
 }
 if(job.stage===1)player.pitch=-.62
 if(job.stage===2)player.pitch=-.19
 if(job.stage===8)player.pitch=-.72
 if(job.stage===10){job.closing=true;return}
 job.stage++
 sound(360,.2)
}
function nearbyAction(){
 if(player.job&&player.job.stage<11)return jobAction(player.job)
 if(climb||ride)return null
 if((deck===1||deck===3)&&player.x<.34&&dist(.04,-6.705)<.94&&player.z< -5.95)return 'plant'
 if(deck===3)return null
 const index=doorNear(deck,player,player.privacy)
 if(index>=0)return doors[index]
 if(facingDrive())return 'drive'
 if(byLift())return 'lift'
 if(facingPanel())return 'panel'
 const hit=storageHit(player,deck)
 if(hit>=0&&(player.slot<0||hit===player.slot))return 'unit'+hit
 const aligned=Math.abs(player.x-1.65)<.78
 if(deck!==1 && (deck!==2||player.z< -1.62) && aligned && player.z>-2.67 && dist(1.65,-2.62)<1.48)return 'interdeck'
 if(deck===1 && aligned && player.z> -3.49 && player.z< -1.6 && dist(1.65,-3.18)<1.59)return 'interdeck'
 const gap=Math.abs(player.z-3.29)
 if(deck===1 && Math.abs(player.x-1.25)<1.05 && gap<1.94 && player.door===doorTarget){
  if(!doorTarget || gap>.53)return 'airlock'
 }
 return null
}
function action(){
 const target=nearbyAction()
 if(!target)return ''
 if(target==='plant')return player.armed!=='plant'?'Проверить давление у люка 05':'ΔP 0,0 кПа · '+(deck===3?'Подняться в мастерскую':'Спуститься на 05')
 if(typeof target==='string'&&target.startsWith('unit')){
  const i=+target.slice(4)
  if(!opening&&inTravel(i,player.x,player.z))return 'Отойдите на шаг'
  return (opening?'Закрыть ':'Открыть ')+units[i].name
 }
 if(target==='job')return tasks[player.job.stage]
 if(typeof target==='object')return (privacyTarget[doors.indexOf(target)]?'Закрыть':'Открыть')+' дверь '+target.name
 if(target==='drive')return (driveTarget[deck]?'Закрыть панель ':'Открыть панель ')+(deck?'04-A':'03-A')
 if(target==='lift')return 'Лифт · Выбрать палубу'
 if(target==='panel')return coverTarget?'Закрыть крышку 04-B':'Открыть крышку 04-B'
 if(target==='airlock' && doorTarget)return 'Закрыть дверь шлюза'
 if(player.armed!==target)return target==='interdeck'?'Проверить давление у люка':'Проверить давление в шлюзе'
 const destination=target==='airlock'?'Открыть дверь шлюза':deck===1?'Подняться к камбузу':deck===2?'Спуститься на 03':'Спуститься на 04'
 return 'ΔP 0,0 кПа · '+destination
}
const liftDialog=$('#liftMenu'),mapDialog=$('#mapMenu')
const modal=()=>dialog.open||liftDialog.open||mapDialog.open
let grid,resumeLook=false
function restoreFocus(){
 const resume=resumeLook
 resumeLook=false
 if(resume)startLook()
 else canvas.focus({preventScroll:true})
}
function openMenu(menu){
 resumeLook=looking
 stopLook();guide.silence();menu.showModal()
}
for(const menu of [dialog,liftDialog,mapDialog])menu.addEventListener('close',restoreFocus)
for(const menu of [liftDialog,mapDialog]){
 menu.querySelector('.dismiss').onclick=()=>menu.close()
 menu.onclick=e=>{if(e.target===menu)menu.close()}
}
for(const id of ['#sound','#tour','#lamp','#optic','#full'])$(id).addEventListener('click',e=>{
 if(e.detail&&!modal())canvas.focus({preventScroll:true})
})
function chooseLift(){
 const panel=$('#floors')
 panel.replaceChildren()
 for(const d of order){
  const button=document.createElement('button')
  button.disabled=d===deck||player.job?.stage===6&&d!==2
  button.innerHTML='<kbd>'+decks[d]+'</kbd>'+sections[d]+'<span>'+(d===deck?'Здесь':heights[d]>heights[deck]?'↑':'↓')+'</span>'
  button.onclick=()=>depart(d)
  panel.append(button)
 }
 openMenu(liftDialog)
}
function depart(dest){
 if(deck===dest||!liftDialog.open||player.job?.stage===6&&dest!==2)return
 liftDialog.close()
 restoreFocus()
 if(player.job?.stage===6){player.job.stage=7;dirty=true;return}
 ride={...player,time:0,dest,call:Math.abs(player.platform-stops[deck])*2.1}
 player.riding=true
 dirty=true
 sound(440,.23)
}
function toggleMap(){
 if(mapDialog.open){mapDialog.close();restoreFocus();return}
 if(!grid||modal())return
 const current=(ride||climb)?order.reduce((a,b)=>Math.abs(player.y-eye-heights[a])<Math.abs(player.y-eye-heights[b])?a:b):deck
 const trip=ride||climb
 const status=trip?decks[deck]+' → '+decks[trip.dest]:$('#area').textContent
 drawPlan(grid,player,current,status,player.job&&waypoint(player.job.stage))
 openMenu(mapDialog)
}
$('#map').onclick=toggleMap
function interact(upstairs=false){
 const target=nearbyAction()
 if(!target)return
 keys.clear()
 dirty=true
 if(typeof target==='string'&&target.startsWith('unit')){
  const i=+target.slice(4)
  if(!opening&&inTravel(i,player.x,player.z))return
  player.slot=i;opening=!opening;sound(254,.24)
  return
 }
 if(target==='job')return advanceJob(player.job)
 if(typeof target==='object'){
  const i=doors.indexOf(target)
  privacyTarget[i]=1-privacyTarget[i]
  sound(217,.33);player.armed=null
  return
 }
 if(target==='drive'){
  driveTarget[deck]=1-driveTarget[deck]
  sound(281,.31)
  return
 }
 if(target==='lift')return chooseLift()
 if(target==='panel'){
  coverTarget=1-coverTarget
  sound(245,.24)
  return
 }
 // Nominal tour state: the chamber and both decks are pressurized.
 // Require a separate release after inspecting the pressure indication.
 if(target==='airlock' && doorTarget){
  doorTarget=0
 }else if(player.armed!==target){
  player.armed=target
  sound(544,.17)
  return
 }else if(target==='airlock'){
  doorTarget=1
 }else{
  const dest=target==='plant'?(deck===3?1:3):deck===0?(upstairs?2:1):0
  climb={...player,time:0,dest,up:heights[dest]>heights[deck],lid:target==='plant'?'plant':dest===2||deck===2?'upperHatch':'hatch'}
 }
 player.armed=null
 sound(388,.26)
 sound(82,.99,.14)
}
prompt.onclick=e=>interact(!!e.target.closest('#ascend'))
const slideTime=.85, transitTime=4.5
function ladder(dt){
 climb.time+=dt
 const t=clamp((climb.time-slideTime)/transitTime)
 const a=climb.up?1-t:t
 const remaining=transitTime+2*slideTime-climb.time
 player[climb.lid]=smooth(Math.min(climb.time,remaining)/slideTime)
 const align=smooth(t/.187),leave=smooth((t-.805)/.195)
 if(climb.lid==='plant'){
  const ready=smooth(climb.time/slideTime)
  const angle=Math.atan2(Math.sin(climb.yaw+Math.PI/2),Math.cos(climb.yaw+Math.PI/2))
  player.x=mix(mix(mix(climb.x,.04,ready),1.035,align),.04,leave)
  player.z=mix(climb.z,-6.705,ready)
  player.y=eye+mix(heights[deck],heights[climb.dest],smooth((t-.18)/.638))
  player.yaw=-Math.PI/2+angle*(1-ready)
  player.pitch=mix(mix(climb.pitch,climb.up?1.15:-1.24,ready),-.255,smooth((t-.654)/.34))
 }else{
  const face=climb.up?Math.PI:0
  const angle=Math.atan2(Math.sin(climb.yaw-face),Math.cos(climb.yaw-face))
  player.x=mix(climb.x,1.65,align)
  player.y=eye+mix(heights[deck],heights[climb.dest],smooth((t-.18)/.638))
  player.z=mix(climb.z,-3.175,align)
  player.z=mix(player.z,-2.063,leave)
  const glance=smooth(climb.time/slideTime)
  player.pitch=mix(climb.pitch,climb.up?1.04:-1.07,glance)
  player.pitch=mix(player.pitch,-.106,smooth((t-.643)/.337))
  player.yaw=Math.PI*smooth((a-.651)/.314)+angle*(1-align)
 }
 if(remaining<=0){
  deck=climb.dest
  climb=null
  keys.clear()
  sound(118,.34)
 }
}
// A ride includes recall if the player last took the ladder.
// Align in the aisle before crossing either threshold, then turn towards the landing.
function elevator(dt){
 const job=player.job
 ride.time+=dt
 if(job?.stage===4&&ride.time>=2.54){ride.time=2.54;job.stage=5}
 const t=ride.time-ride.call, dest=ride.dest
 const phase=(start,duration)=>smooth((t-start)/duration)
 const entry=phase(.7,1.08),exit=phase(6.32,1.04)
 const yawTo=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k
 player.gates[deck]=phase(0,.66)-phase(1.86,.64)
 const travel=phase(2.58,2.96)
 player.gates[dest]=phase(5.62,.65)-phase(7.43,.64)
 player.platform=t<0?mix(ride.platform,stops[deck],smooth(ride.time/ride.call)):mix(stops[deck],stops[dest],travel)
 player.y=eye+mix(heights[deck],heights[dest],travel)
 const align=smooth(ride.time/.66)
 player.x=mix(mix(mix(ride.x,.46,align),-.98,entry),dest===2?.41:.68,exit)
 player.z=mix(ride.z,-1.11,align)
 if(t<2.58){
  player.yaw=yawTo(ride.yaw,Math.PI/2,align)-Math.PI*phase(1.49,1.02)
  player.pitch=mix(ride.pitch,-.116,align)
 }
 if(job&&t<2.58)player.pitch=mix(player.pitch,-1.28,phase(1.81,.73))
 if(job&&t>=2.58&&t-dt<3.9)player.pitch=mix(-1.28,-.116,phase(2.58,1.32))
 if(job?.stage===7&&t>=5.54)job.stage=8
 if(t>=2.58&&t-dt<2.58)sound(71,2.96,.14)
 if(t>=5.54&&t-dt<5.54){sound(659,.38);sound(493,.42)}
 if(t>=8.07){
  deck=dest
  ride=null
  player.riding=false
  keys.clear()
 }
}
const optic=$('#optic')
player.zoom=1
let zoomTarget=1
function magnify(value){
 if(value!==1&&(modal()||ride||climb))return
 zoomTarget=clamp(value,1,4)
 const close=zoomTarget>1
 optic.setAttribute('aria-pressed',String(close))
 const label=close?'Вернуть обычный обзор':'Приблизить'
 optic.title=label+' · Z'
 optic.setAttribute('aria-label',label)
 optic.querySelector('span').textContent=close?zoomTarget+'×':'Z'
 document.body.classList.toggle('magnified',close)
}
optic.onclick=()=>magnify(zoomTarget===1?3:1)
let lastWheel=-Infinity
canvas.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||modal()||!e.deltaY)return
 e.preventDefault()
 if(e.timeStamp-lastWheel<95)return
 lastWheel=e.timeStamp
 magnify(zoomTarget-Math.sign(e.deltaY))
},{passive:false})
function look(dx,dy){
 if(climb||ride&&ride.time<ride.call+(player.job?3.9:2.58)||modal())return
 const rate=.00255/player.zoom
 player.yaw-=dx*rate;player.pitch=clamp(player.pitch-dy*rate,-1.47,1.47);dirty=true
}
// Embedded browsers can deny Pointer Lock. Start free look immediately
// and use viewport edge turning until the native lock is granted.
let looking=false,edgeX=0,edgeY=0
function stopLook(){
 magnify(1)
 document.body.classList.remove('inspection')
 looking=false
 edgeX=edgeY=0
 keys.clear()
 drag=null
 player.armed=null
 dirty=true
 document.body.classList.remove('using')
 if(document.pointerLockElement===canvas)document.exitPointerLock()
}
function startLook(){
 if(looking)return
 looking=true
 document.body.classList.add('using')
 canvas.focus({preventScroll:true})
 try{canvas.requestPointerLock?.()?.catch(()=>{/* Keep viewport mode. */})}catch{}
}
canvas.onpointerdown=e=>{
 if(e.button!==0||modal())return
 if(e.pointerType==='mouse')return startLook()
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,id:e.pointerId}
}
canvas.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 look((e.clientX-drag.x)*1.65,(e.clientY-drag.y)*1.65)
 drag.x=e.clientX;drag.y=e.clientY
}
canvas.onlostpointercapture=()=>{drag=null}
document.addEventListener('mousemove',e=>{
 if(!looking)return
 const factor=Number(sense.value)/100
 look(e.movementX*factor,e.movementY*factor)
 if(document.pointerLockElement===canvas)return
 const edge=(p,size)=>clamp((p-size+36)/36)-clamp((36-p)/36)
 edgeX=edge(e.clientX,innerWidth)
 edgeY=edge(e.clientY,innerHeight)
})
document.addEventListener('mouseleave',()=>{edgeX=edgeY=0})
document.addEventListener('pointerlockchange',()=>{
 edgeX=edgeY=0
 if(document.pointerLockElement!==canvas||!looking)stopLook()
})
const lighting=$('#lighting'), lamp=$('#lamp'), lightStatus=$('#lightStatus')
const watchLevels={day:0,duty:.62,night:1}
let statusTimer
function applyLighting(announce){
 player.watch=watchLevels[lighting.value]
 dirty=true
 const label=lighting.selectedOptions[0].textContent+' освещение'
 lamp.dataset.mode=lighting.value
 lamp.title=label+' · Сменить (L)'
 lamp.setAttribute('aria-label',lamp.title)
 if(!announce)return
 try{localStorage.setItem('roci.lighting',lighting.value)}catch{}
 if(modal()||document.body.classList.contains('inspection'))return
 lightStatus.textContent=label
 lightStatus.hidden=false
 clearTimeout(statusTimer)
 statusTimer=setTimeout(()=>lightStatus.hidden=true,1450)
}
try{
 const saved=localStorage.getItem('roci.lighting')
 if(Object.hasOwn(watchLevels,saved))lighting.value=saved
}catch{}
applyLighting(false)
lighting.onchange=()=>applyLighting(true)
function cycleLighting(){
 lighting.selectedIndex=(lighting.selectedIndex+1)%lighting.length
 applyLighting(true)
}
lamp.onclick=cycleLighting
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 if(e.code==='KeyM'&&!e.repeat){toggleMap();return}
 const num=/^(Digit|Numpad)[234]$/.test(e.code)?decks.indexOf('0'+e.code.at(-1)):-1
 if(liftDialog.open&&num>=0&&!e.repeat){depart(num);return}
 if(modal())return
 if(e.code==='KeyZ'){if(!e.repeat)optic.click();return}
 if(num===2&&deck===0&&player.armed==='interdeck'&&!e.repeat){interact(true);return}
 if(e.code==='KeyL'&&!e.repeat){cycleLighting();return}
 if(e.code==='Escape'){stopLook();return}
 if(e.code==='KeyH'&&!e.repeat){
  document.body.classList.toggle('inspection')
  return
 }
 if(['KeyG','KeyC','KeyE'].includes(e.code))document.body.classList.remove('inspection')
 if(e.code==='KeyC'&&!e.repeat)toggleJob()
 if(e.code==='KeyG'&&!e.repeat)toggleStories()
 if(e.code==='KeyV'&&!e.repeat)guide.toggleVoice()
 if(e.code==='KeyE'&&!e.repeat)interact()
 if(!climb&&!ride)keys.add(e.code)
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',stopLook)
for(const el of document.querySelectorAll('#touch button')){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys.add(el.dataset.key)}
 el.onlostpointercapture=()=>keys.delete(el.dataset.key)
}
function updateUI(){
 if(player.armed!==nearbyAction())player.armed=null
 const a=action()
 if(a!==prompt.dataset.value){
  prompt.dataset.value=a;prompt.hidden=!a;prompt.innerHTML='<kbd>E</kbd>'+a
  if(!deck&&player.armed==='interdeck')prompt.innerHTML='<small>ΔP 0,0 кПа</small><span id="ascend"><kbd>2</kbd> Подняться на 02</span><span><kbd>E</kbd> Спуститься на 04</span>'
 }
 if(player.job)showJob()
 guide.update(storyStop())
 const inCabin=!deck&&player.z< -5.4
 const area=ride?(ride.time<ride.call?'Вызов лифта':'Лифт '+(heights[deck]<heights[ride.dest]?'↑ ':'↓ ')+decks[ride.dest]):climb?'Лестница':deck===3?'Машинная палуба':deck===2?upperRooms[upperZone()]:byLinen()?'Бельевой шкаф':byDrive()?'Привод люка':
  inCabin?(player.x>1.25?'Гальюн':player.z< -6.4?'Каюта Холдена и Наоми':'Жилой коридор'):
  deck&&player.z>3.29&&player.x<0?'Скафандры':deck&&player.z< -5.4?'Мастерская':deck?(player.z>3.29?'Шлюз':'Грузовая зона'):player.z<0?'Жилой отсек':'Камбуз'
 if($('#area').textContent!==area||!climb&&!ride&&$('#level').textContent!=='ПАЛУБА '+decks[deck]){
  $('#level').textContent=climb||ride?decks[deck]+' / '+decks[(climb||ride).dest]:'ПАЛУБА '+decks[deck]
  $('#area').textContent=area
 }
}
async function run(){
 const {passages,render,setQuality}=await setup(canvas)
 const measure=createMeter(canvas,dialog,quality)
 quality.onchange=()=>{
  setQuality(quality.value)
  $('#qualityNote').textContent=notes[quality.value]
  dirty=true
  try{localStorage.setItem('roci.quality',quality.value)}catch{}
 }
 setQuality(quality.value)
 // Reserve the pressure door's full closing path as soon as the command is given.
 const blocked=(x,z)=>inTravel(player.slot,x,z)||obstructs(player.job,x,z,passages.radius)||hitsDoor(deck,x,z,player.privacy,privacyTarget,passages.radius)||!canStand(passages,deck,x,z,Math.min(player.door,doorTarget))
 function move(dt){
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
  const turn=axis('ArrowLeft','ArrowRight')-edgeX,tilt=axis('ArrowUp','ArrowDown')-edgeY
  if(turn||tilt){look(-turn*dt*711,-tilt*dt*534)}
  const f=axis('KeyW','KeyS'),s=axis('KeyD','KeyA')
  if(!f&&!s)return
  const sin=Math.sin(player.yaw),cos=Math.cos(player.yaw)
  const speed=dt*1.947/Math.hypot(f,s),dx=(s*cos-f*sin)*speed,dz=(-f*cos-s*sin)*speed
  const prevX=player.x,prevZ=player.z
  for(let j=0;j<4;j++){
   if(!blocked(player.x+dx/4,player.z))player.x+=dx/4
   if(!blocked(player.x,player.z+dz/4))player.z+=dz/4
  }
  const stride=dist(prevX,prevZ)
  if(stride){
   step+=stride;player.y=eye+heights[deck]+.012*Math.sin(step*9)
   if(Math.floor(step/.69)!==Math.floor((step-stride)/.69))audio?.step(deck===3||deck===1&&player.z<3.29||byLift())
   dirty=true
  }
 }
 addEventListener('resize',()=>{dirty=true})
 grid=passages
 let pending=false
 function tick(now){
  const dt=clamp((now-last)/1000,0,.099);last=now
  if(!modal()){
   if(ride){
    if(![5,6].includes(player.job?.stage)){elevator(dt);dirty=true}
   }
   else if(climb){ladder(dt);dirty=true}
   else move(dt)
   const job=player.job
   if(job?.stage===0&&player.door===1)job.stage=1
   if(job&&(job.stage===9&&job.drawer<1||job.closing)){
    job.drawer=clamp(job.drawer+(job.closing?-1:1)*dt*1.65)
    dirty=true
    if(job.closing&&!job.drawer){job.stage=11;job.closing=false;sound(530,.16)}
   }
   for(let i=0;i<2;i++){
    if(player.drive[i]===driveTarget[i])continue
    player.drive[i]=clamp(player.drive[i]+Math.sign(driveTarget[i]-player.drive[i])*dt*1.32)
    dirty=true
   }
   for(let i=0;i<doors.length;i++){
    if(player.privacy[i]===privacyTarget[i])continue
    player.privacy[i]=clamp(player.privacy[i]+Math.sign(privacyTarget[i]-player.privacy[i])*dt*1.35)
    dirty=true
   }
   if(player.slot>=0){
    const u=units[player.slot]
    if(deck!==(u.deck||0)||ride||climb||player.job?.stage<11||
      (u.z===undefined?Math.hypot(player.x-u.x,player.z-4.98)>2.12:Math.abs(player.z-u.z)>2.1))opening=false
    const next=clamp(player.extension+(opening?1:-1)*dt*(u.drawer?1.85:1.13))
    if(next!==player.extension)dirty=true
    player.extension=next
    if(!next)player.slot=-1
   }
   if(player.cover!==coverTarget){
    player.cover=clamp(player.cover+Math.sign(coverTarget-player.cover)*dt*1.45)
    dirty=true
   }
   if(player.door!==doorTarget){
    player.door=clamp(player.door+Math.sign(doorTarget-player.door)*dt*1.18);dirty=true
   }
  }
  if(zoomTarget!==1&&(ride||climb||['KeyW','KeyA','KeyS','KeyD'].some(key=>keys.has(key))))magnify(1)
  if(player.zoom!==zoomTarget){
   const delta=zoomTarget-player.zoom
   player.zoom=Math.abs(delta)<=dt*13?zoomTarget:player.zoom+Math.sign(delta)*dt*13
   dirty=true
  }
  measure(now,dirty&&!pending&&!modal())
  if(dirty&&!pending){
   pending=true
   queueMicrotask(()=>{
    try{render(player);updateUI()}
    finally{dirty=pending=false}
    updateSound()
   })
  }
  requestAnimationFrame(tick)
 }
 tick(performance.now())
 $('#loading').hidden=true
}
run().catch(e=>{console.error(e);$('#loading span').textContent='Не удалось загрузить палубы. Проверьте поддержку WebGL 2 и обновите страницу.'})
