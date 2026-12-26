// Fixed keyboard route through the actual app, no teleports or internal scene API.
import {begin} from './browser.js'
import {controls} from './controls.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const ver=process.argv[2],dir='views/lighting/'+ver,width=1120
fs.mkdirSync(dir,{recursive:true})
const {browser,page}=await begin(...(process.env.QUICK?[384,240]:[width,700]))
const errors=[],poses={}
page.on('pageerror',err=>errors.push(err.message))
page.on('console',m=>{if(m.type()==='error'||m.text().includes("INVALID_"))errors.push(m.text())})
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
  if(process.env.HIDE)await page.keyboard.press("h")
  await page.waitForTimeout(70)
  const pose=await page.evaluate(()=>[...window.eye(),...window.viewMatrix()].map(n=>Number(n.toFixed(5))))
  poses[name]=pose
  console.log(name,await page.locator('#area').innerText(),pose.slice(0,3))
  if(!process.env.QUICK)await page.screenshot({path:dir+'/'+name+'.png',timeout:60000})
  if(process.env.HIDE)await page.keyboard.press('h')
 }
 await tick(1)
 if(process.env.NIGHT){await page.keyboard.press('l');await page.keyboard.press('l');await tick(1);assert.equal(await page.locator('#lighting').inputValue(),'night')}
 await run(rot(.01),rot(-.01))
 await view('galley')
 await run(['ArrowRight',120.96],x(-1.136),z(-1.68),['ArrowLeft',336],tilt(-266))
 await view('table')
 await run(tilt(266),['ArrowRight',336],z(1.68),x(1.916),z(-1.62),['ArrowRight',925],tilt(-94))
 await view('coffee')
 await run(tilt(94),['ArrowLeft',925],z(-5.303),e,asc)
 await area('Жилая палуба')
 await run(x(-1.29),z(-1.267),x(-.6))
 await view('entry')
 await run(z(-1.85),rot(-.35))
 await area('Медотсек');await view('med')
 await run(rot(.35),z(-1.81),x(-.47),rot(-.68),tilt(-320))
 await view('pad')
 await run(tilt(320),rot(.68),x(.47),z(3.66),x(.6),z(1.267),x(1.29),e,open)
 await area('Жилой отсек')
 await run(e,['KeyE',3130]);await view('shaft');await tick(3200)
 await area('Грузовая зона')
 await run(rot(.22),tilt(-68));await view('hold')
 await run(rot(-.22),z(-2.87),x(1.17),rot(.62),tilt(-175));await view('web')
 await run(rot(-.62),tilt(175),x(-.77),z(-.96))
 await check('Проверить давление в шлюзе')
 await run(tilt(-242));await view('closed')
 await run(e,['KeyE',1200]);await view('open')
 await run(tilt(310),z(-2.98));await area('Шлюз')
 await view('outer')
 await run(['KeyE',1200]);await check('Проверить давление в шлюзе')
 await run(e,['KeyE',1200],rot(2),z(-3.18),x(.4),z(-3.73))
 if(process.env.ALL_DECKS){
  await run(x(-1.61),z(-4.64))
  await area('Мастерская')
  if(process.env.CREW){
   await run(z(-1.04))
   await page.keyboard.press('g')
   await story('Ящик без краски')
   await page.keyboard.press('g')
   await run(z(1.04))
  }
  await check('Проверить давление у люка 05')
  await run(e,open)
  await area('Машинная палуба')
  await run(rot(1),z(-3.19),x(-.58))
  await area('Машинная палуба')
  await view('plant')
  await run(x(.58),z(3.19),rot(-1),e,open)
  await area('Мастерская')
  await run(rot(-1),z(4.642),x(1.61))
  await check('Проверить давление у люка')
 }
 await run(e,open)
 await area('Жилой отсек')
 await run(rot(2),z(-4.44));await area('Камбуз')
 assert.equal(await page.evaluate(()=>window.sizes.size),1)
 assert.deepEqual(errors,[])
 if(!process.env.QUICK)fs.writeFileSync(dir+'/poses.json',JSON.stringify(poses,null,1))
 console.log(process.env.ALL_DECKS?'Round trip 03 → 02 → 03 → 04 → airlock → 05 → 04 → 03 OK':'Round trip 03 → 02 → 03 → 04 → airlock → 03 OK')
}finally{await browser.close()}
