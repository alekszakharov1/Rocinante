import {begin} from './browser.js'
import assert from 'node:assert/strict'
const {browser,page}=await begin(1100,770)
try{
 await page.keyboard.press('m')
 await page.click('#wiring')
 const snap=name=>page.locator('#mapMenu').screenshot({path:'/tmp/'+name+'.jpg',quality:90})
 await snap('heat112')
 const count=await page.evaluate(()=>{
  let n=0
  for(const d of ['02','03','04','05']){
   document.querySelector('#decks [data-deck="'+d+'"]').click()
   for(let i=0;i<3;i++){
    document.querySelector('#networks').children[i].click()
    const branches=document.querySelector('#branches')
    for(let j=0;j<branches.children.length;j++){
     branches.children[j].click()
     document.querySelector('#inspect').click()
     if(!document.querySelector('#legend [aria-pressed=true]')||!document.querySelector('#routeNote').textContent.includes('осмотра'))throw Error(d+' '+i+' '+j)
     n++
     document.querySelector('#wiring').click()
    }
   }
  }
  return n
 })
 assert.equal(count,25)
 await snap('air112')
 await page.click('#networks button:nth-child(2)')
 await page.setViewportSize({width:390,height:844})
 await snap('power112')
 assert(await page.locator('#mapMenu').evaluate(e=>e.scrollWidth<=e.clientWidth))
 await page.click('#survey')
 await page.waitForSelector('#levels button')
 await page.click('#wiring')
 await page.click('#inspect')
 await page.waitForSelector('#legend button')
 console.log(count,'nodes OK')
}finally{await browser.close()}
