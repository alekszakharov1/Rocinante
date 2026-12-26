// Fixed keyboard route through the actual app, no teleports or internal scene API.
import {begin} from './browser.js'
import {controls} from './controls.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const ver=process.argv[2],dir='views/fixes/'+ver,width=960
fs.mkdirSync(dir,{recursive:true})
const {browser,page}=await begin(width,540)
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

 const pair=async (name,...steps)=>{
  await view(name)
  await run(...steps)
  await view(name+'-move')
 }
 await run(['ArrowRight',120.96],x(.78),z(-6.48),x(-.55),rot(-.22),tilt(-295))
 await pair('deck',rot(-.04))
 await run(rot(.26),tilt(295),x(.55),z(-.443),e,asc)
 await area('Жилая палуба')
 await run(x(-1.29),z(-1.267),x(-.6),tilt(90))
 await pair('entrance',z(-.46))
 await run(z(-2.87),rot(2))
 await area('Медотсек')
 await pair('return',z(-.65))
 await run(rot(-2),tilt(-90),z(2.68),x(-2.41),z(2.58),x(-.43),rot(-1),tilt(-171))
 await area('Медсклад')
 await pair('storage',z(-.22))
 await run(z(.22),tilt(171),rot(1),x(.43),z(-2.58),x(3.01),z(1.267),x(1.29),e,open)
 await area('Жилой отсек')
 await run(e,open)
 await area('Грузовая зона')
 await run(z(-3.83),x(.4),e,['KeyE',1200],z(-4.74),rot(2),tilt(90))
 await area('Шлюз')
 await pair('pipes',z(-.36))
 await run(tilt(-90),z(-4.58),x(.4),z(-3.73),e,open)
 await area('Жилой отсек')
 await run(rot(2),z(-4.44))
 await area('Камбуз')
 assert.equal(await page.evaluate(()=>window.sizes.size),1)
 assert.deepEqual(errors,[])
 fs.writeFileSync(dir+'/poses.json',JSON.stringify(poses,null,1))
 console.log('Both sides of MED BAY, stores, tiles, service panels and return OK')
}finally{await browser.close()}
