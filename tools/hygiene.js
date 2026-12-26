import {begin} from './browser.js'
import {controls} from './controls.js'
import assert from 'node:assert/strict'
const {browser,page}=await begin(...(process.env.QUICK?[384,240]:[960,600]))
try{
 const {tick,show:capture,check,story}=await controls(page)
 const show=process.env.QUICK?async()=>{}:capture
 const read=async title=>{
  await page.keyboard.press('g')
  await story(title)
  await page.keyboard.press('g')
 }
 const area=async name=>assert.equal(await page.locator('#area').innerText(),name)
 const run=async(...steps)=>page.evaluate(list=>{
  for(const [code,duration] of list){
   window.dispatchEvent(new KeyboardEvent('keydown',{code}))
   window.advance(duration)
   window.dispatchEvent(new KeyboardEvent('keyup',{code}))
  }
 },steps)
 const here=async(x,z)=>{
  const p=await page.evaluate(()=>window.eye())
  console.log(p.map(t=>t.toFixed(3)))
  assert(Math.hypot(p[0]-x,p[2]-z)<.064,'Not at '+[x,z])
 }
 const e=['KeyE',920],go=(k,m)=>['Key'+k,m*1000/1.947],w=m=>go('W',m),a=m=>go('A',m),s=m=>go('S',m),d=m=>go('D',m)
 const turn=['ArrowRight',1732.8],left=['ArrowLeft',866.4],right=['ArrowRight',866.4]
 await tick(1);await show('galley75')
 await run(['ArrowRight',120.96],a(1.136),w(1.68),['ArrowLeft',336],['ArrowDown',266])
 await show('table75')
 await run(['ArrowUp',266],['ArrowRight',336],s(1.68),d(1.916),w(6.82))
 await check('Проверить давление')
 await run(e,['Digit2',6500]);await area('Жилая палуба')
 await run(d(1.32),w(1.45),right);await show('wash-entry')
 await run(w(1.38),left);await here(4.35,-3.51);await area('Прачечная')
 await check('Открыть дверь гальюна');await show('head-closed')
 await run(w(1.42));await here(4.35,-4.31)
 await check('Открыть дверь гальюна')
 await run(e,w(1.18));await area('Гальюн');await here(4.35,-5.49)
 await run(d(.27),turn);await check('Закрыть дверь гальюна')
 await run(e);await check('Открыть дверь гальюна')
 await run(turn,['ArrowLeft',215],['ArrowDown',229]);await show('head02')
 await run(['ArrowRight',215],['ArrowUp',229],w(2.69))
 await here(4.62,-8.18);await area('Душевая')
 await run(s(.59),['ArrowDown',83]);await show('shower')
 await run(['ArrowUp',83],w(.59),turn);await area('Душевая')
 await page.keyboard.press('g');await story('Душ под тягой');await page.keyboard.press('g')
 await page.keyboard.press('m');await show('map75');await page.keyboard.press('m')
 await run(w(2.68),d(.27));await check('Открыть дверь гальюна')
 await run(e,w(1.35),['ArrowDown',241]);await area('Прачечная');await show('laundry')
 await run(['ArrowUp',241],w(.63),d(1.38),w(1.46),d(1.32),turn)
 await here(1.65,-2.06)
 await run(a(1.29),s(4.56),left)
 await check('Закрыть дверь каюты Амоса')
 await run(e,w(2.34));await here(-.71,2.50);await check('Открыть дверь каюты Амоса');await show('amos-closed')
 await run(e,w(.83));await area('Каюта Амоса');await read('Что Амос')
 await run(turn,w(1.80));await check('Закрыть дверь каюты Алекса')
 await run(e,w(1.32));await here(.71,2.50)
 await run(e,w(.80));await area('Каюта Алекса');await read('Личное небо')
 await run(s(1.15),left,w(4.63),d(1.29),e,e)
 await area('Лестница');await tick(5600);await area('Жилой отсек')
 await run(turn,w(.20),a(2.13),w(3.64),d(1.07));await here(.59,-5.90)
 await check('Закрыть дверь каюты')
 await run(e);await check('Открыть дверь каюты')
 await run(e,w(1.4));await area('Каюта Холдена и Наоми')
 await run(w(.45),a(1.06));await read('Два адреса')
 await run(d(1.06),s(1.85),right);await check('Закрыть дверь гальюна')
 await run(e);await check('Открыть дверь гальюна')
 await run(e,w(1.51));await area('Гальюн')
 console.log('Both heads, wash aisle, shower, five sliding doors and return OK')
}finally{await browser.close()}
