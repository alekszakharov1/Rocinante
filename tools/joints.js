import {begin} from './browser.js'
import {controls} from './controls.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir='views/joints/'+process.argv[2]
fs.mkdirSync(dir,{recursive:true})
const {browser,page}=await begin(960,540)
try{
 const {tick}=await controls(page)
 const poses={}
 const run=(...steps)=>page.evaluate(list=>{
  for(const [code,duration] of list){
   window.dispatchEvent(new KeyboardEvent('keydown',{code}))
   window.advance(duration)
   window.dispatchEvent(new KeyboardEvent('keyup',{code}))
  }
 },steps)
 const step=(f,b,m)=>['Key'+(m>=0?f:b),Math.abs(m)*1000/1.947]
 const x=m=>step('D','A',m),z=m=>step('S','W',m)
 const rot=m=>[m<0?'ArrowLeft':'ArrowRight',Math.abs(m)*866.4]
 const e=['KeyE',130],asc=['Digit2',6380]
 const capture=async (name,...steps)=>{
  await run(...steps)
  poses[name]=await page.evaluate(()=>[...eye(),...viewMatrix()].map(n=>Number(n.toFixed(5))))
  console.log(name,poses[name].slice(0,3))
  await page.screenshot({path:dir+'/'+name+'.png',timeout:60000})
 }
 await tick(1)
 await capture('lift03',['ArrowRight',120.96],x(.78),z(-6.726),x(-1.06),rot(-.81))
 await capture('wash',rot(.81),x(1.06),z(-.197),e,asc,x(1.32),z(-1.45),rot(1.36))
 await capture('post',rot(-1.36),z(1.45),x(-2.61),z(3.9),rot(-.72))
 await capture('landing',rot(.72),z(-1.52),rot(-.43))
 await capture('lift02',rot(.43),z(-2.94),rot(-1.29))
 for(const [name,x,z] of [['post',.36,1.837],['wash',2.97,-3.513],['lift03',.59,-2.063],['lift02',.36,-2.623]]){
  assert(Math.hypot(poses[name][0]-x,poses[name][2]-z)<.02,name)
 }
 assert.equal(await page.locator('#level').innerText(),'ПАЛУБА 02')
 fs.writeFileSync(dir+'/poses.json',JSON.stringify(poses,null,1))
}finally{await browser.close()}
