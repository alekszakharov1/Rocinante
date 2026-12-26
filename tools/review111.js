import {begin} from './browser.js'
import assert from 'node:assert/strict'
const {browser,page}=await begin(1280,800)
try{
 await page.keyboard.press('m')
 await page.waitForSelector('#mapMenu[open]')
 const snap=name=>page.locator('#mapMenu').screenshot({path:'/tmp/'+name+'.jpg',quality:90})
 if(process.env.BEFORE)await snap('before111')
 else{
  await page.click('#survey')
  for(const d of ['02','03','04','05']){
   await page.click('#levels [data-deck="'+d+'"]')
   assert.equal(await page.locator('#levels [aria-pressed=true]').getAttribute('data-deck'),d)
   await snap('deck'+d)
  }
  await page.click('#levels [data-deck="03"]')
  await page.locator('#plan').click({position:{x:13,y:14}})
  assert.match(await page.innerText('#reading'),/нет замера/i)
  await page.setViewportSize({width:390,height:844})
  await snap('mobile111')
  assert(await page.locator('#mapMenu').evaluate(e=>e.scrollWidth<=e.clientWidth))
  await page.click('#survey')
  await page.click('#legend button:first-child')
  assert.match(await page.innerText('#routeNote'),/позиции/)
  await page.keyboard.press('m')
  await page.waitForSelector('#mapMenu',{state:'hidden'})
  console.log('Map mode, four decks, mobile and route OK')
 }
}finally{await browser.close()}
