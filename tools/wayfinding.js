import {mkdirSync} from 'node:fs'
import {begin} from './browser.js'
import {strict as assert} from 'node:assert'
import {stops} from '../src/routes.js'
import {decks} from '../src/standard.js'
mkdirSync("views/10",{recursive:true})
const {browser,page}=await begin(1120,700)
try{
 await page.keyboard.press('m')
 const note=page.locator('#routeNote')
 await page.locator('#mapMenu[open]').waitFor()
 const canvas=page.locator('#plan')
 for(const [d,deck] of decks.entries()){
  await page.locator('#decks [data-deck="'+deck+'"]').click()
  const items=page.locator('#legend button')
  assert.equal(await items.count(),stops[d].length)
  for(const [j] of stops[d].entries()){
   await items.nth(j).click()
   assert.match(await note.innerText(),d===0?/От вашей позиции/:new RegExp('От трапа на палубе '+deck))
   assert.equal(await items.nth(j).getAttribute('aria-pressed'),'true')
  }
 }
 for(const [deck,id,px,py] of [['03',2,162-.73*29,290-7.42*29],['05',0,162-1.755*52,252-2.19*52]]){
  await page.locator('#decks [data-deck="'+deck+'"]').click()
  for(const width of [1120,390]){
   await page.setViewportSize({width,height:width===390?844:700})
   const box=await canvas.boundingBox()
   await canvas.click({position:{x:px*box.width/324,y:py*box.height/510}})
   assert.equal(await page.locator('#legend button').nth(id).getAttribute('aria-pressed'),'true')
   assert.match(await note.innerText(),deck==='03'?/От вашей позиции/:/От трапа на палубе 05/)
   assert(await page.locator('#mapMenu').evaluate(e=>e.scrollWidth<=e.clientWidth))
   await page.screenshot({path:'views/10/map-'+deck+'-'+width+'.png'})
  }
 }
 console.log(stops.flat().length+' destinations and direct map selection at both widths OK')
}finally{await browser.close()}
