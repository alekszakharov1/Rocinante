import {begin} from './browser.js'
import {controls} from './controls.js'
import assert from 'node:assert/strict'
const width=Number(process.env.WIDTH)||1440
const {browser,page}=await begin(width,Math.round(width*.625))
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
try{
 const {tick,show,story,check}=await controls(page)
 const run=async(...steps)=>page.evaluate(list=>{
  for(const [code,duration] of list){
   window.dispatchEvent(new KeyboardEvent('keydown',{code}))
   window.advance(duration)
   window.dispatchEvent(new KeyboardEvent('keyup',{code}))
  }
 },steps)
 const view=async name=>{
  await show((process.env.TAG||'new')+'-'+name)
  console.log(JSON.stringify(await page.evaluate(()=>[window.eye(),window.viewMatrix()])))
 }
 const guide=async title=>{
  await page.keyboard.press('g')
  await story(title)
  const card=page.locator('#story')
  assert(await card.isVisible())
  console.log('Guide:',await card.locator('p').textContent())
  await page.keyboard.press('g')
 }
 const e=['KeyE',130],w=m=>['KeyW',m*1000/1.947],a=m=>['KeyA',m*1000/1.947],d=m=>['KeyD',m*1000/1.947]
 const turn=['ArrowRight',1732.8]
 await tick(1)
 await run(['ArrowRight',120.96],d(.78),w(6.82),e,['KeyE',3130])
 await view('shaft')
 await tick(3200)
 await run(['ArrowRight',191],['ArrowDown',68])
 await view('hold')
 await guide('Груз в пути')
 await run(['ArrowLeft',191],['ArrowUp',68],w(2.94),d(.57),['ArrowRight',708],['ArrowDown',256])
 await view('cases')
 await run(['ArrowLeft',708],['ArrowUp',256],a(.17),w(.89))
 await view('lock')
 await guide('Две стороны двери')
 await run(e,['KeyE',1200],w(2.98))
 assert.equal(await page.locator('#area').innerText(),'Шлюз')
 await view('outer')
 await guide('Последний иллюминатор')
 await check('Закрыть дверь')
 await run(['KeyE',1200])
 await check('Проверить давление в шлюзе')
 await run(e)
 await check('Открыть дверь')
 await run(['KeyE',1200])
 await check('Закрыть дверь')
 await run(turn,w(3.18),d(.4),w(3.73),e,['KeyE',6370],turn,w(4.44))
 assert.equal(await page.locator('#area').innerText(),'Камбуз')
 console.log('Closed and reopened airlock from inside. Returned to galley.')
 assert.deepEqual(errors,[])
 assert.equal(await page.evaluate(()=>window.sizes.size),1)
}finally{await browser.close()}
