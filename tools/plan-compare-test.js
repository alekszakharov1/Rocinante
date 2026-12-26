import {chromium} from 'playwright-core'
import {browserPath} from './browser.js'
import {readFileSync as file} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:browserPath(),args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 await page.context().setOffline(true)
 await page.setContent(file('dist/compare/9.2/index.html','utf8'))
 const buttons=page.locator('nav button')
 assert.equal(await buttons.count(),8)
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:820})
  for(let i=0;i<8;i++){
   await buttons.nth(i).click()
   assert(await page.locator('img').nth(i).isVisible())
   await page.keyboard.press('ArrowRight')
   assert(await page.locator('img').nth((i+1)%8).isVisible())
  }
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 const link=await page.locator('a').getAttribute('href')
 assert(file('dist/compare/9.2/plan.pdf').equals(Buffer.from(link.split(',')[1],'base64')))
 console.log('Eight plan views, keyboard and PDF attachment OK')
}finally{await browser.close()}
