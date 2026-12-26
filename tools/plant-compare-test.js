import {chromium} from 'playwright-core'
import {browserPath} from './browser.js'
import {readFileSync as file} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:browserPath(),args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 await page.context().setOffline(true)
 await page.setContent(file('dist/compare/9.3/index.html','utf8'))
 const buttons=page.locator('nav button')
 assert.equal(await buttons.count(),12)
 assert(await page.evaluate(()=>[...document.images].every(p=>p.complete&&p.naturalWidth===1120)))
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:820})
  for(let i=0;i<12;i++){
   await buttons.nth(i).click()
   assert(await page.locator('section').nth(i).isVisible())
   await page.keyboard.press('ArrowRight')
   assert(await page.locator('section').nth((i+1)%12).isVisible())
  }
  await page.locator('input').press('Home')
  assert.equal(await page.locator('input').inputValue(),'0')
  await page.locator('input').press('End')
  assert.equal(await page.locator('input').inputValue(),'100')
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 console.log('12 views, two slider comparisons and mobile width OK')
}finally{await browser.close()}
