import {begin} from './browser.js'
import {controls} from './controls.js'
import {summary} from '../src/meter.js'
import {writeFile} from 'node:fs/promises'

const outPath=process.argv[2]
const {browser,page}=await begin(960,540)
try{
 const {tick}=await controls(page)
 await tick(1)
 await page.evaluate(()=>{
  const el=document.querySelector('#quality')
  el.value='balanced'
  el.dispatchEvent(new Event('change'))
 })
 const samples=await page.evaluate(async()=>{
  const gl=document.querySelector('#view').getContext('webgl2')
  let vertices=0,calls=0,indexBytes=0
  for(const name of ['drawArrays','drawElements']){
   const draw=gl[name].bind(gl)
   gl[name]=function(...args){
    calls++
    vertices+=args[name==='drawArrays'?2:1]
    return draw(...args)
   }
  }
  const send=gl.bufferSubData.bind(gl)
  gl.bufferSubData=function(target,offset,data,srcOffset,length){
   if(target===gl.ELEMENT_ARRAY_BUFFER){
    indexBytes+=length?length*data.BYTES_PER_ELEMENT:(data?.byteLength||0)
   }
   return send(...arguments)
  }
  const px=new Uint8Array(4)
  const finish=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
  const press=async(key,ms,tag)=>{
   window.dispatchEvent(new KeyboardEvent('keydown',{code:key}))
   window.advance(ms)
   window.dispatchEvent(new KeyboardEvent('keyup',{code:key}))
   await Promise.resolve()
   return tag
  }
  const repeat=async(out,label,key,steps,msPerStep,turning=false)=>{
   for(let i=0;i<steps;i++){
    vertices=calls=indexBytes=0
    const start=performance.now()
    await press(key,msPerStep)
    finish()
    out.push({
     seg:label,turning,
     calls,tri:vertices/3,indexBytes,
     ms:Math.round(performance.now()-start),
     pos:window.eye().map(v=>+v.toFixed(2))
    })
   }
  }
  const out=[]
  // Warm up shaders and caches before recording.
  await press('ArrowRight',120.96)
  finish()
  // 1) Galley 360-degree turn across SUPPLY lockers, table and counters.
  await repeat(out,'galley_turn','ArrowRight',32,108,true)
  // 2) Walk from galley through HAB / CARGO doorway to berths and aft corridor.
  await press('KeyD',380)
  await repeat(out,'galley_to_hab','KeyW',18,220,false)
  await repeat(out,'hab_turn','ArrowLeft',12,110,true)
  await repeat(out,'hab_return_turn','ArrowRight',12,110,true)
  // 3) Climb to deck 02, walk and turn between medbay and cabins.
  await press('KeyW',500)
  await press('KeyE',130)
  await press('Digit2',6380)
  await repeat(out,'deck02_entry','KeyA',6,110,false)
  await repeat(out,'deck02_turn','ArrowLeft',16,110,true)
  await repeat(out,'deck02_walk','KeyW',10,160,false)
  await press('ArrowRight',1732.8)
  await repeat(out,'deck02_back','KeyW',10,160,false)
  // 4) Climb down to deck 04 hold and turn towards airlock/pipes.
  await press('KeyA',660)
  await press('ArrowLeft',1732.8)
  await press('KeyD',660)
  await press('KeyW',600)
  await press('KeyE',130)
  await press('KeyE',6380)
  await press('KeyE',130)
  await press('KeyE',6380)
  await repeat(out,'deck04_walk','KeyW',12,190,false)
  await repeat(out,'deck04_turn','ArrowRight',16,110,true)
  return out
 })
 const stat=field=>{
  const s=summary(samples.map(r=>r[field]))
  const avg=+(samples.reduce((a,b)=>a+b[field],0)/samples.length).toFixed(1)
  return {avg,median:+s.median.toFixed(1),p95:+s.p95.toFixed(1),max:Math.max(...samples.map(r=>r[field]))}
 }
 const turns=samples.filter(r=>r.turning)
 const turnIdx=summary(turns.map(r=>r.indexBytes))
 const result={
  count:samples.length,
  turnCount:turns.length,
  viewport:[960,540],
  quality:'balanced',
  ms:stat('ms'),
  calls:stat('calls'),
  tri:stat('tri'),
  indexBytes:stat('indexBytes'),
  turnIndexBytes:{
   avg:+(turns.reduce((a,b)=>a+b.indexBytes,0)/turns.length).toFixed(0),
   median:turnIdx.median,
   p95:turnIdx.p95,
   max:Math.max(...turns.map(r=>r.indexBytes))
  },
  samples
 }
 console.log(JSON.stringify({...result,samples:undefined},null,2))
 if(outPath)await writeFile(outPath,JSON.stringify(result,null,2))
}finally{await browser.close()}
