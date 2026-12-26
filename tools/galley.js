import {begin} from './browser.js'
import {controls} from './controls.js'
import assert from 'node:assert/strict'
const width=Number(process.env.WIDTH)||1440
const {browser,page}=await begin(width,Math.round(width*.625))
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
try{
 const {tick,show}=await controls(page)
 const run=async(...steps)=>page.evaluate(list=>{
  for(const [code,duration] of list){
   window.dispatchEvent(new KeyboardEvent('keydown',{code}))
   window.advance(duration)
   window.dispatchEvent(new KeyboardEvent('keyup',{code}))
  }
 },steps)
 const go=(k,m)=>['Key'+k,m*1000/1.947],w=m=>go('W',m),a=m=>go('A',m),s=m=>go('S',m),d=m=>go('D',m)
 const view=async name=>{
  await show((process.env.TAG||'new')+'-'+name)
  assert.equal(await page.locator('#area').innerText(),'Камбуз')
  console.log(await page.evaluate(()=>window.eye?.()))
 }
 await tick(1)
 await view('entry')
 await run(['ArrowRight',120.96],a(1.136),w(1.68),['ArrowLeft',336],['ArrowDown',266])
 await view('table')
 await run(['ArrowUp',266],['ArrowRight',336],s(1.68),d(1.916),w(1.62),['ArrowRight',925],['ArrowDown',94])
 await view('coffee')
 await run(['ArrowLeft',925],['ArrowUp',94],w(1.025),a(1.46),['ArrowLeft',743],['ArrowDown',219])
 await view('cups')
 assert.deepEqual(errors,[])
 assert.equal(await page.evaluate(()=>window.sizes.size),1)
}finally{await browser.close()}
