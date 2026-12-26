import {controls} from './controls.js'
import {chromium} from 'playwright-core'
import {browserPath} from './browser.js'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const browser=await chromium.launch({executablePath:browserPath(),args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 for(const mode of (process.env.CASE?[process.env.CASE]:['legacy','native','failure'])){
  const page=await browser.newPage({viewport:{width:448,height:310}})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.context().setOffline(true)
  await page.setContent(await readFile(process.env.ROCI_TEST_HTML,'utf8'))
  await page.waitForSelector('#loading',{state:'hidden',timeout:90000})
  const {tick,press}=await controls(page)
  await press('ArrowRight',40)
  await page.evaluate(mode=>{
   if(mode==='legacy')Object.defineProperty(AudioListener.prototype,'positionX',{get(){return undefined}})
   if(mode==='failure'){
    const original=AudioContext.prototype.createBufferSource
    let calls=0
    AudioContext.prototype.createBufferSource=function(...args){
     if(++calls>6)throw Error('audio source unavailable')
     return original.apply(this,args)
    }
   }
  },mode)
  const eye=()=>page.evaluate(()=>window.eye())
  const dir=()=>page.evaluate(()=>window.viewMatrix()[2])
  const start=await eye()
  await page.click('#sound')
  const active=await page.getAttribute('#sound','aria-pressed')
  await press('w',520)
  const after=await eye(),angle=await dir()
  await page.mouse.click(224,156)
  await page.mouse.move(255,154)
  await tick(100)
  const turn=await dir()
  console.log(mode,active,'metres',start[2]-after[2],'turn',turn-angle,errors)
  assert(start[2]-after[2]>.7&&Math.abs(turn-angle)>.01)
  assert.equal(active,'true')
  assert.deepEqual(errors,[])
  await page.keyboard.press('Escape')
  await page.close()
 }
}finally{await browser.close()}
