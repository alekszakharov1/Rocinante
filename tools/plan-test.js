import {begin} from './browser.js'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
const root='views/plan/9.2/'
fs.mkdirSync(root,{recursive:true})
const {browser,page}=await begin(1120,700)
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
try{
 const shot=name=>page.screenshot({path:root+name+'.png',timeout:60000})
 await page.keyboard.press('m')
 const tab=d=>page.locator('#decks [data-deck="0'+d+'"]').click()
 const buttons=page.locator('#legend button')
 await tab(4)
 await buttons.nth(1).click()
 await shot('workshop')
 await tab(5)
 assert.equal(await buttons.count(),7)
 await shot('ladder')
 const notes=new Set()
 for(let j=0;j<7;j++){
  await buttons.nth(j).click()
  assert.equal(await buttons.nth(j).getAttribute('aria-pressed'),'true')
  notes.add(await page.locator('#routeNote').innerText())
  if(j<6)await shot('place'+j)
 }
 assert.equal(notes.size,7)
 for(const width of [1120,390]){
  await page.setViewportSize({width,height:width===390?844:700})
  const canvas=page.locator('#plan'),box=await canvas.boundingBox()
  await canvas.click({position:{x:(162-1.755*52)*box.width/324,y:(259-2.19*52)*box.height/510}})
  assert.equal(await buttons.first().getAttribute('aria-pressed'),'true')
  assert(await page.locator('#mapMenu').evaluate(e=>e.scrollWidth<=e.clientWidth))
  if(width===390)await shot('mobile')
  await tab(3)
  await buttons.nth(0).click()
  assert.match(await page.locator('#routeNote').innerText(),/От вашей позиции/)
  await tab(5)
 }
 await page.keyboard.press('m')
 assert(await page.locator('#mapMenu').isHidden())
 assert.deepEqual(errors,[])
 console.log('Plan · six fixtures, ladder, map route restoration and both widths OK')
}finally{await browser.close()}
