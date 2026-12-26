import {begin} from './browser.js'
import {controls} from './controls.js'
import {writeFile} from 'node:fs/promises'
const {browser,page}=await begin(640,384)
try{
 const {tick}=await controls(page)
 // Synchronize the application clock before the first turn.
 await tick(1)
 if(process.env.QUALITY)await page.evaluate(value=>{const el=document.querySelector('#quality');el.value=value;el.dispatchEvent(new Event('change'))},process.env.QUALITY)
 const results=await page.evaluate(async hold=>{
  const gl=document.querySelector('#view').getContext('webgl2')
  let vertices=0,calls=0
  for(const name of ['drawArrays','drawElements']){
   const draw=gl[name].bind(gl)
   gl[name]=function(...args){
    calls++;vertices+=args[name==='drawArrays'?2:1];return draw(...args)
   }
  }
  const px=new Uint8Array(4)
  const finish=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
  const press=async(key,ms)=>{
   window.dispatchEvent(new KeyboardEvent('keydown',{code:key}))
   window.advance(ms)
   window.dispatchEvent(new KeyboardEvent('keyup',{code:key}))
   await Promise.resolve()
  }
  const out=[]
  await press('ArrowRight',120.96);await press('KeyD',400)
  if(hold){await press('KeyW',3503);await press('KeyE',130);await press('KeyE',6330);await press('ArrowRight',179);await press('ArrowDown',111)}
  finish()
  for(let i=0;i<10;i++){
   vertices=calls=0
   let start=performance.now()
   await press('KeyW',336)
   finish()
   out.push({z:+window.eye()[2].toFixed(2),calls,tri:vertices/3,ms:Math.round(performance.now()-start)})
  }
  return out
 },!!process.env.HOLD)
 console.table(results)
 for(let field of ['tri','ms','calls'])console.log(field,results.reduce((a,b)=>a+b[field],0)/results.length)
 if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(results))
}finally{await browser.close()}
