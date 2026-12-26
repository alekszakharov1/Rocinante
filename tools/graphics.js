import {begin} from './browser.js'
import {controls} from './controls.js'
import assert from 'node:assert/strict'
const {browser,page}=await begin(900,540)
try{
 const {tick,show}=await controls(page)
 // Collect the actual exposure uniforms submitted for each rendered frame.
 // Both hull materials must agree, even over the ladder threshold.
 await page.evaluate(()=>{
  const gl=document.querySelector('#view').getContext('webgl2')
  const draw=gl.drawElements.bind(gl),use=gl.useProgram.bind(gl)
  window.exposures=[]
  let program,field
  gl.useProgram=p=>{
   use(p)
   program=p
   field=p&&gl.getUniformLocation(p,'adaptation')
  }
  gl.drawElements=(...args)=>{
   if(field){
    const value=gl.getUniform(program,field)
    if(window.exposures.at(-1)!==value)window.exposures.push(value)
   }
   draw(...args)
  }
 })
 const area=async name=>assert.equal(await page.locator('#area').innerText(),name)
 const run=async(...steps)=>page.evaluate(list=>{
  for(const [code,duration] of list){
   window.dispatchEvent(new KeyboardEvent('keydown',{code}))
   window.advance(duration)
   window.dispatchEvent(new KeyboardEvent('keyup',{code}))
  }
 },steps)
 const select=async name=>{
  await page.click('#journal')
  await page.selectOption('#quality',name)
  await page.click('#close')
  await tick(16)
  await show('quality-'+name)
 }
 const e=['KeyE',130],w=m=>['KeyW',m*1000/1.947],a=m=>['KeyA',m*1000/1.947],d=m=>['KeyD',m*1000/1.947]
 const turn=['ArrowRight',1732.8]
 await tick(1)
 await select('fast')
 await select('high')
 await select('balanced')
 await run(['ArrowRight',120.96],d(.78),w(6.82))
 await show('passage71')
 await run(e,['Digit2',3150]);await show('upper71')
 await tick(3200);await area('Жилая палуба')
 await run(a(1.29),w(1.26),a(.6),w(1.48));await area('Медотсек');await show('bay71')
 await run(['KeyS',1.48*1000/1.947],d(.6),['KeyS',1.2*1000/1.947],d(1.29),e,['KeyE',6350])
 await area('Жилой отсек')
 await run(e,['KeyE',3130]);await show('shaft71');await tick(3200);await area('Грузовая зона')
 await run(w(3.83),d(.4));await show('airlock71')
 await run(e,['KeyE',1200],w(2.98));await area('Шлюз')
 await run(turn,w(3.18),d(.4),w(3.73),e,['KeyE',6370])
 await area('Жилой отсек')
 await run(turn,w(4.44));await area('Камбуз')
 const levels=await page.evaluate(()=>window.exposures)
 assert(levels.some(v=>Math.abs(v-1.067)<.0002),'Missing corridor exposure')
 assert(levels.some(v=>Math.abs(v-1.113)<.0002),'Missing hold exposure')
 assert(levels.some(v=>v>1.068&&v<1.112),'No transition during descent')
 assert(Math.abs(levels.at(-1)-1)<.0001,'Initial exposure not restored')
 console.log('Exposure, corridor, shaft, cargo and return OK',levels.slice(-10))
 console.log('Graphics settings and ladder route 03→02→03→04→airlock→03 OK')
}finally{await browser.close()}
