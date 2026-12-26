import {chromium} from 'playwright-core'
import {browserPath} from './browser.js'
import {readFile,mkdir} from 'node:fs/promises'
import path from 'node:path'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:browserPath(),args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
const host='https://roci.test',base=path.resolve('dist')
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:980,height:680}})
 await page.context().setOffline(true)
 page.on('pageerror',err=>errors.push(err.message))
 page.on('response',resp=>{if(resp.status()!==200)errors.push(resp.url())})
 await page.route(host+'/**',async route=>{
  const url=new URL(route.request().url()),rel=url.pathname
  const p=path.join(base,rel,rel.endsWith('/')?'index.html':'')
  assert(p.startsWith(base+'/'))
  try{await route.fulfill({path:p})}catch(err){errors.push(err.message);await route.abort()}
 })
 const fits=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)
 if(!process.env.DOCS_ONLY){
  await page.goto(host+'/',{timeout:90000})
  await page.waitForSelector('#loading',{state:'hidden',timeout:90000})
  assert.equal(await page.locator('#area').innerText(),'Камбуз')
  await page.locator('#journal').click()
  assert(await page.locator('#revisions').isVisible())
  await page.locator('#itinerary summary').click()
  assert.equal(await page.locator('#itinerary li').count(),4)
  assert.equal(await page.locator('#stories details').count(),31)
  for(const name of ["Ящик без краски","Два адреса и одна просьба"])assert.equal(await page.locator("#stories summary",{hasText:name}).count(),1)
  await mkdir('views/soft/10.9',{recursive:true})
  await page.screenshot({path:'views/soft/10.9/journal.png'})
  for(const width of [980,390]){
   await page.setViewportSize({width,height:800})
   assert(await page.locator('#itinerary').evaluate(e=>e.scrollWidth<=e.clientWidth))
  }
  const links=await page.locator('#revisions a').evaluateAll(a=>a.map(e=>new URL(e.href).pathname))
  for(const ext of ['','plan.pdf','report.html'])assert(links.includes('/compare/10.0/'+ext))
  assert(links.includes('/compare/10.9/'))
  console.log('Vite distribution loaded offline, 31 stories and four stops in journal, links OK')
 }
 if(!process.env.SCENE_ONLY){
  for(const ext of ['','report.html']){
   await page.goto(host+'/compare/10.0/'+ext)
   const imgs=await page.evaluate(()=>[...document.images].filter(el=>el.complete&&el.naturalWidth===1120).length)
   assert.equal(imgs,ext?8:24)
   assert(await page.locator('a[href="plan.pdf"]').isVisible())
   for(const width of [1120,390,320]){
    await page.setViewportSize({width,height:800})
    assert(await fits(),ext+' width '+width)
   }
  }
  assert.equal((await readFile('dist/compare/10.0/plan.pdf')).subarray(0,4).toString(),'%PDF')
  console.log('Gallery and report in hosted mode, plan, 1120/390/320 OK')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
