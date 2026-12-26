// Fixed keyboard route through the actual app, no teleports or internal scene API.
import {begin} from './browser.js'
import {controls} from './controls.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const ver=process.argv[2],dir='views/machinery/'+ver,width=1120
fs.mkdirSync(dir,{recursive:true})
const {browser,page}=await begin(width,700)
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
  if(process.env.HIDE&&name!=="map")await page.keyboard.press("h")
  await page.waitForTimeout(70)
  const pose=await page.evaluate(()=>[...window.eye(),...window.viewMatrix()].map(n=>Number(n.toFixed(5))))
  poses[name]=pose
  console.log(name,await page.locator('#area').innerText(),pose.slice(0,3))
  if(!process.env.MAP_ONLY||name==='map')await page.screenshot({path:dir+'/'+name+'.png',timeout:60000})
  if(process.env.HIDE&&name!=="map")await page.keyboard.press('h')
 }
 const g=['KeyG',100],m=['KeyM',100]
 await tick(1)
 await run(['ArrowRight',120.96],x(.78),z(-6.725),e,open)
 await area('Грузовая зона')
 await run(x(1.61),rot(2),z(-2.87))
 await view('entry')
 await run(z(-1.772),rot(.92),tilt(-419))
 await area('Мастерская')
 await view('hatch')
 if(ver!=='9.2'){
  await check('Проверить давление у люка 05')
  await run(e)
  await check('Спуститься на 05')
  await run(['KeyE',3100])
  await view('through')
  await tick(3180)
  await area('Машинная палуба')
  await view('ladder')
  await run(m)
  assert.equal(await page.locator('#decks [aria-pressed=true]').textContent(),'05 •')
  for(const item of await page.locator('#legend button').all()){
   await item.evaluate(b=>b.click())
   assert.match(await page.locator('#routeNote').innerText(),/От вашей позиции/)
  }
  await view('map')
  await run(m,g)
  await story('Под мастерской')
  await run(g,rot(-1),x(-.61),z(-.992),rot(-1),tilt(60))
  await view('coolant')
  await run(g);await story('Куда уходит тепло')
  await run(g,rot(1),z(1.003),x(.61),rot(2),tilt(38))
  await view('aisle')
  await run(z(-1.33),rot(1))
  await view('pipes')
  await run(rot(-1),z(-1.81),x(-.6),rot(-1))
  await view('power')
  await run(g);await story('Сухой борт')
  await run(g,rot(1),x(.6),z(1.3))
  await view('end')
  await run(g);await story('Граница экскурсии')
  await run(g,z(-1.28),rot(2))
  await view('return')
  await run(z(-3.12),rot(1))
  await check('Проверить давление у люка 05')
  await run(e);await check('Подняться в мастерскую')
  await run(['KeyE',3000])
  await view('up')
  await tick(3330)
  await area('Мастерская')
  await run(rot(-1),tilt(118))
 }else await run(tilt(419),rot(-.92))
 await run(z(4.642),x(1.61))
 await check('Проверить давление у люка')
 await run(e,open)
 await area('Жилой отсек')
 await run(rot(2),z(-4.44));await area('Камбуз')
 assert.equal(await page.evaluate(()=>window.sizes.size),1)
 assert.deepEqual(errors,[])
 fs.writeFileSync(dir+'/poses.json',JSON.stringify(poses,null,1))
 console.log('Machinery tour OK',ver)
}finally{await browser.close()}
