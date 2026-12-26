import {strict as assert} from 'node:assert'
export async function controls(page){
 await page.evaluate(()=>{
  // Observe the actual eye coordinates submitted to the hull shader.
  const gl=document.querySelector('canvas').getContext('webgl2')
  const size=()=>[gl.drawingBufferWidth,gl.drawingBufferHeight].join('x')
  window.initialSize=size()
  window.sizes=new Set([size()])
  const useProgram=gl.useProgram.bind(gl)
  gl.useProgram=program=>{
   useProgram(program)
   if(!program)return
   const location=gl.getUniformLocation(program,'cameraPosition')
   if(location){
    window.sizes.add(size())
    window.eye=()=>Array.from(gl.getUniform(program,location))
    const view=gl.getUniformLocation(program,'viewMatrix')
    window.viewMatrix=()=>Array.from(gl.getUniform(program,view))
   }
  }
  const raf=window.requestAnimationFrame.bind(window)
  const queue=[]
  let now=performance.now()
  window.requestAnimationFrame=fn=>{queue.push(fn);return queue.length}
  window.advance=(ms)=>{
   const count=Math.ceil(ms/90)
   for(let i=0;i<count;i++){
    now+=ms/count
    queue.splice(0).forEach(fn=>fn(now))
   }
  }
  return new Promise(res=>raf(()=>res()))
 })
 const tick=ms=>page.evaluate(ms=>window.advance(ms),ms)
 const press=async(key,ms)=>{
  await page.keyboard.down(key);await tick(ms);await page.keyboard.up(key)
 }
 const show=async name=>{
  await page.waitForTimeout(100)
  console.log(name,await page.locator('#area').innerText(),await page.locator('#action').textContent())
  await page.screenshot({path:'/tmp/'+name+'.png',timeout:30000})
 }
 const check=async text=>assert.match(await page.locator('#action').textContent(),new RegExp(text))
 const inspect=async()=>{
  await check('Проверить давление')
  await page.keyboard.press('e')
  await tick(64)
  await check('0,0 кПа')
 }
 const story=async title=>assert.match(await page.locator('#story h2').innerText(),new RegExp(title))
 return {tick,press,show,check,inspect,story}
}
