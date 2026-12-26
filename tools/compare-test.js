import {chromium} from 'playwright-core'
import {browserPath} from './browser.js'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const version=process.argv[2]||'8.2'
const previous={'8.2':'8.1','8.3':'8.2','8.4':'8.3','8.5':'8.4','9.0':'8.2','9.0.1':'9.0','9.1.1':'9.0.1','9.1.2':'9.1.1','9.1.4':'9.1.3','10.0':'9.3','10.0.1':'10.0','10.1':'10.0.1','10.1.1':'10.1','10.2':'10.1.1','10.3':'10.2.1','10.4':'10.3','10.5':'10.4','10.6':'10.5','10.8':'10.7','10.9':'10.8'}[version]
const browser=await chromium.launch({executablePath:browserPath(),args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 await page.context().setOffline(true)
 await page.setContent(await readFile('dist/compare/'+version+'/index.html','utf8'))
 const names=await page.locator('nav button').allTextContents()
 assert.equal(names.length,['10.0.1','10.8','10.9'].includes(version)?10:['10.0','10.1','10.2','10.5','10.6'].includes(version)?12:['10.3','9.1.3'].includes(version)?6:version==='9.1.2'?11:['9.0','10.1.1','10.4'].includes(version)?9:5)
 const size=['10.1','10.1.1','10.2','10.3','10.4','10.5','10.6','10.8','10.9'].includes(version)?[1100,600]:version==='10.0.1'?[960,486]:version==='8.2'?[1440,900]:['9.0.1','9.1.1'].includes(version)?[960,540]:[1120,700]
 assert(await page.evaluate(([n,w,h])=>document.images.length===n*2&&[...document.images].every(p=>p.complete&&p.naturalWidth===w&&p.naturalHeight===h),[names.length,...size]))
 for(const [width,height] of [[1366,920],[390,844]]){
  await page.setViewportSize({width,height})
  for(const [i,name] of names.entries()){
   const button=page.getByRole('button',{name})
   await button.click()
   assert.equal(await button.getAttribute('aria-pressed'),'true')
   assert(await page.locator('section').nth(i).isVisible())
   const slider=page.getByRole('slider')
   for(const [label,value] of [[version==='9.1.3'?'До действия':'Только '+previous,'100'],[version==='9.1.3'?'После действия':'Только '+version,'0'],['Сравнить','50']]){
    await page.getByRole('button',{name:label,exact:true}).click()
    assert.equal(await slider.inputValue(),value)
   }
   await slider.press('Home')
   assert.equal(await slider.inputValue(),'0')
   await slider.press('End')
   assert.equal(await slider.inputValue(),'100')
   await slider.press('ArrowLeft')
   assert.equal(await slider.inputValue(),'99')
   const box=await slider.boundingBox()
   await page.mouse.click(box.x+box.width*.42,box.y+box.height*.52)
   const f=Number(await slider.inputValue())
   assert(Math.abs(f-42)<3)
   assert((await page.locator('section:visible img').nth(1).evaluate(el=>getComputedStyle(el).clipPath)).includes(f+'%'))
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   if(i===1)await page.screenshot({path:'/tmp/comparison'+version+'-'+width+'.png'})
  }
 }
 console.log('All source frames loaded offline. All views, 3 presets, keyboard, mouse, split and viewport checks OK.')
}finally{await browser.close()}
