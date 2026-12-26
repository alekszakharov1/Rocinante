// Fixed keyboard route through the actual app, no teleports or internal scene API.
import {begin} from './browser.js'
import {controls} from './controls.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const ver=process.argv[2],dir='views/9/'+ver,width=1120
fs.mkdirSync(dir,{recursive:true})
const {browser,page}=await begin(width,700)
const errors=[],poses={}
page.on('pageerror',err=>errors.push(err.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
try{
 const {tick,check,story}=await controls(page)
 const run=(...steps)=>page.evaluate(list=>{
  for(const [code,duration] of list){
   window.dispatchEvent(new KeyboardEvent('keydown',{code}))
   window.advance(duration)
   window.dispatchEvent(new KeyboardEvent('keyup',{code}))
  }
 },steps)
 const step=(f,b,m)=>['Key'+(m>=0?f:b),Math.abs(m)*1000/1.947]
 const x=m=>step('D','A',m),z=m=>step('S','W',m)
 const rot=m=>[m<0?'ArrowLeft':'ArrowRight',Math.abs(m)*866.4]
 const tilt=m=>[m<0?'ArrowDown':'ArrowUp',Math.abs(m)]
 const e=['KeyE',130],open=['KeyE',6380],asc=['Digit2',6380]
 const area=async expected=>assert.equal(await page.locator('#area').innerText(),expected)
 const view=async name=>{
  await page.waitForTimeout(70)
  const pose=await page.evaluate(()=>[...window.eye(),...window.viewMatrix()].map(n=>Number(n.toFixed(5))))
  poses[name]=pose
  console.log(name,await page.locator('#area').innerText(),pose.slice(0,3))
  await page.screenshot({path:dir+'/'+name+'.png',timeout:60000})
 }
 await tick(1)
 await run(rot(.01),rot(-.01))
 await view('galley')
 await run(['ArrowRight',120.96],x(.78),z(-6.923),x(-2.13),z(-1.61),rot(-1),tilt(-65))
 await view('berths')
 await run(tilt(65),rot(1),z(-2.04),x(1.07),z(-1.89),rot(-1),tilt(-182))
 await view('owners')
 await run(tilt(182),rot(1),z(1.89),x(-1.07),z(3.65),x(2.13))
 await check('Проверить давление у люка')
 await run(e,asc)
 await area('Жилая палуба')
 await run(x(-1.29),z(-1.267),x(-.6),z(-1.85),rot(-.35))
 await area('Медотсек');await view('med')
 await run(rot(.35),z(1.85),x(.6),z(5.83),x(-1.91),rot(-1.21),tilt(-193))
 await area('Каюта Амоса');await view('amos')
 await run(rot(1.21),x(3.1),rot(1.21))
 await area('Каюта Алекса');await view('alex')
 await run(rot(-1.21),tilt(193),x(-1.55),z(2.91),rot(1.02),tilt(-175))
 await area('Запасные койки');await view('reserve')
 await run(rot(-1.02),tilt(175),z(-5.04),x(.36),z(-2.5),x(1.29),e,open)
 await area('Жилой отсек')
 await run(e,['KeyE',3130]);await view('shaft');await tick(3200)
 await area('Грузовая зона')
 await run(rot(.22),tilt(-68));await view('hold')
 await run(rot(-.22),tilt(68),z(-3.83),x(.4))
 await check('Проверить давление в шлюзе')
 await run(e,['KeyE',1200],z(-2.98));await area('Шлюз')
 await view('outer')
 await run(['KeyE',1200]);await check('Проверить давление в шлюзе')
 await run(e,['KeyE',1200],rot(2),z(-3.18),x(.4),z(-3.73),e,open)
 await area('Жилой отсек')
 await run(rot(2),z(-4.44));await area('Камбуз')
 if(ver!=='8.2'){
  // Enter the alcove and physically walk to both pillows with the normal body radius.
  await run(['ArrowRight',0.001])
  const pos=()=>page.evaluate(()=>window.eye())
  // Return from ladder ends facing +Z. Reorient toward cabin.
  await run(rot(2))
  const [px,,pz]=await pos()
  await run(x(1.65-px),z(-2.26-pz),x(-2.13),z(-3.65),x(1.07),z(-1.89),x(-1.05))
  for(const dz of [-.9,1.94]){
   await run(z(dz),x(-2.07))
   const here=await pos()
   console.log('Bedside',here)
   assert(here[0]<-2.49)
   await run(x(2.07))
  }
  await run(z(-1.04),x(1.05),z(1.89),x(-1.07),z(3.65),x(2.13),z(4.44))
  await area('Камбуз')
 }
 assert.equal(await page.evaluate(()=>window.sizes.size),1)
 assert.deepEqual(errors,[])
 fs.writeFileSync(dir+'/poses.json',JSON.stringify(poses,null,1))
 console.log('Round trip 03 → 02 → 03 → 04 → airlock → 03 OK')
}finally{await browser.close()}
