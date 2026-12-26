// Fixed keyboard route through the actual app, no teleports or internal scene API.
import {begin} from './browser.js'
import {controls} from './controls.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const ver=process.argv[2],dir='views/freight/'+ver,width=1120
fs.mkdirSync(dir,{recursive:true})
const {browser,page}=await begin(...(process.env.QUICK?[384,240]:[width,700]))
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
  if(!process.env.QUICK)await page.screenshot({path:dir+'/'+name+'.png',timeout:60000})
 }
 const c=['KeyC',100],m=['KeyM',90],use=['KeyE',1100]
 const card=async title=>{
  console.log(await page.locator('#freight h2').textContent(),await page.evaluate(()=>window.eye?.()),await page.locator('#action').textContent())
  assert.match(await page.locator('#freight h2').textContent(),new RegExp(title))
 }
 const map=async text=>{
  await run(m)
  assert.match(await page.locator('#legend [aria-pressed=true]').textContent({timeout:20000}),new RegExp(text))
  assert.match(await page.locator('#routeNote').textContent(),/От вашей позиции/)
  await run(m)
 }
 await tick(1)
 await page.locator('#journal').click()
 await page.locator('#freightStart').click()
 await tick(100)
 await card('Внутренняя')
 await view('seal')
 await run(e)
 await check('0,0 кПа')
 await run(use)
 await view('opened')
 await map('Кофр')
 await run(z(-3.08),x(-.84),rot(-1),e)
 await card('Что пройдёт')
 await view('case')
 await run(e,tilt(-430/(.00255*534)))
 await card('К лифту')
 await view('collected')
 await map('Посадка')
 await run(tilt(430/(.00255*534)),rot(1),z(-2.70),rot(-1))
 await check('Войти в лифт')
 await run(['KeyE',3600])
 await card('Крепление')
 await view('loose')
 await run(e)
 await view('fixed')
 await run(e,['Digit3',100])
 assert(await page.locator('#liftMenu').isVisible())
 await page.keyboard.press('Escape')
 await tick(150)
 await check('Выбрать палубу')
 await run(e,['Digit2',6000])
 await card('Медсклад')
 await map('Ящик')
 await run(rot(-1),z(-2.22),x(-3.06),z(2.757),x(-1.22),rot(-1))
 await card('Медсклад')
 assert(await page.locator('#action').isHidden())
 await run(z(.57),tilt(-604/(.00255*534)))
 await check('Выдвинуть')
 await view('shut')
 await run(use)
 await check('Уложить')
 await view('tray')
 await run(z(-1))
 assert((await page.evaluate(()=>window.eye()[0]))>=-3.78)
 await run(z(.46))
 await check('Уложить')
 await view('empty')
 await run(e)
 await view('full')
 await run(use)
 await card('доставлен')
 await view('delivered')
 await run(c)
 await card('Внутренняя')
 await run(e,use,z(-3.08),x(-.84),rot(-1),e,e,rot(1),z(-2.7),rot(-1),['KeyE',3000],c)
 await tick(6200)
 await area('Жилая палуба')
 assert(await page.locator('#freight').isHidden())
 await run(c,c)
 await area('Шлюз')
 assert(await page.locator('#freight').isHidden())
 assert.equal(await page.evaluate(()=>window.sizes.size),1)
 assert.deepEqual(errors,[])
 if(!process.env.QUICK)fs.writeFileSync(dir+'/poses.json',JSON.stringify(poses,null,1))
 console.log('Freight, replay and exit during lift OK')
}finally{await browser.close()}
