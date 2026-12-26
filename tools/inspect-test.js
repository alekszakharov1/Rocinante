import {chromium} from 'playwright-core'
import {browserPath} from './browser.js'
import assert from 'node:assert/strict'
import {controls} from './controls.js'
const browser=await chromium.launch({executablePath:browserPath(),args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport:{width:680,height:426}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.context().setOffline(true)
 await page.addInitScript(()=>{
  // Use native audio nodes. Stub only the unavailable Russian voice events.
  window.params=[]
  for(const [name,key] of [['createGain','levels'],['createBiquadFilter','filters'],['createPanner','panners']]){
   const f=AudioContext.prototype[name]
   window[key]=[]
   AudioContext.prototype[name]=function(...args){
    const node=f.apply(this,args);window[key].push(node);return node
   }
  }
  window.speechSynthesis.getVoices=()=>[{lang:'ru-RU'}]
  window.SpeechSynthesisUtterance=class{}
  window.speechSynthesis.speak=utterance=>{window.speech=utterance;utterance.onstart()}
  window.speechSynthesis.cancel=()=>window.speech?.onend()
 })
 await page.route('https://roci.test/',route=>route.fulfill({path:process.env.ROCI_TEST_HTML,contentType:'text/html; charset=utf-8'}))
 await page.goto('https://roci.test/')
 const wait=()=>page.waitForSelector('#loading',{state:'hidden',timeout:60000})
 await wait()
 const key=k=>page.keyboard.press(k)
 const click=s=>page.locator(s).click()
 const param=async js=>page.evaluate(js)
 const state=async()=>param(()=>[levels[0].gain.value,levels[1].gain.value,filters[1].frequency.value,panners.length])
 const settle=()=>page.waitForTimeout(740)
 await key('h')
 assert(await page.locator('header').isHidden())
 await key('Escape')
 assert(await page.locator('header').isVisible())
 await click('#journal')
 await page.locator('#sense').press('End')
 assert.equal(await page.inputValue('#sense'),'200')
 await click('#close')
 await key('g')
 await click('#sound')
 await settle()
 console.log('audio',await state())
 assert.equal((await state())[3],6)
 await key('v')
 await settle()
 console.log('during voice',await state())
 assert((await state())[1]<.3)
 await key('v')
 await settle()
 assert((await state())[1]>.95)
 await key('g')
 const motion=await controls(page)
 await motion.press('c',160)
 console.log('airlock',await page.textContent('#freight h2'),await page.textContent('#action'))
 await settle()
 const closed=await state()
 await motion.press('e',160)
 await motion.check('0,0 кПа')
 await motion.press('e',1250)
 console.log('opened',await page.textContent('#freight h2'),await page.textContent('#action'))
 assert.match(await page.textContent('#freight h2'),/контейнер/)
 await settle()
 const opened=await state()
 console.log('closed / open',closed,opened)
 assert(closed[2]<opened[2]*.5)
 await click('#sound')
 await settle()
 assert((await state())[0]<.001)
 await motion.press('c',160)
 await motion.press('g',140)
 await click('#journal')
 const progress=await page.textContent('#progress'),latest=await page.textContent('#resume')
 console.log(progress,latest)
 assert.match(progress,/2 из/)
 await page.reload()
 await wait()
 await click('#journal')
 assert.equal(await page.inputValue('#sense'),'200')
 assert.equal(await page.textContent('#progress'),progress)
 assert.equal(await page.textContent('#resume'),latest)
 await click('#resume')
 assert(await page.locator('#stories details[open]').isVisible())
 await click('#close')
 const {tick}=await controls(page)
 await tick(1)
 await page.evaluate(()=>{
  document.querySelector('#view').requestPointerLock=()=>Promise.reject()
  document.querySelector('#view').dispatchEvent(new PointerEvent('pointerdown',{button:0,pointerType:'mouse'}))
  document.dispatchEvent(new MouseEvent('mousemove',{movementX:100,clientX:340,clientY:213}))
  window.advance(100)
 })
 const yaw=await param(()=>Math.atan2(-viewMatrix()[8],viewMatrix()[0]))
 console.log('200% yaw',yaw)
 assert(Math.abs(yaw-(.2193-.51))<.001)
 assert.deepEqual(errors,[])
 console.log('Audio graph, HUD, sensitivity, story restore and reload OK')
}finally{await browser.close()}
