import {chromium} from 'playwright-core'
import {browserPath} from './browser.js'
import assert from 'node:assert/strict'
import path from 'node:path'
const browser=await chromium.launch({executablePath:browserPath(),args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport:{width:915,height:508}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.context().setOffline(true)
 await page.route('https://roci.test/**',r=>{
  const file=new URL(r.request().url()).pathname
  return r.fulfill({path:path.resolve('dist'+(file==='/'?'/index.html':file))})
 })
 const ready=()=>page.waitForSelector('#loading',{state:'hidden',timeout:90000})
 const mode=async value=>assert.equal(await page.inputValue('#lighting'),value)
 await page.goto('https://roci.test/')
 await ready()
 await mode('day')
 await page.locator('#lamp').click()
 await mode('duty')
 await page.keyboard.press('l')
 await mode('night')
 await page.reload()
 await ready()
 await mode('night')
 for(const width of [1440,1024,891,800,550,390,320]){
  await page.setViewportSize({width,height:700})
  assert(await page.evaluate(()=>document.querySelector('nav').getBoundingClientRect().right<=innerWidth),'nav '+width)
 }
 await page.locator('#journal').click()
 await page.selectOption('#lighting','day')
 await mode('day')
 assert.equal(await page.evaluate(()=>localStorage.getItem('roci.lighting')),'day')
 assert.deepEqual(errors,[])
 console.log('Button, L, reload, seven widths and journal OK')
}finally{await browser.close()}
