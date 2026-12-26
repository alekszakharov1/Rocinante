import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {browserPath} from './browser.js'
import fs from 'node:fs'
import {doors} from '../src/privacy.js'
import {canStand} from '../src/passages.js'
import {heights,eye,stops} from '../src/standard.js'
import {strict as assert} from 'node:assert'
const ver=process.argv[2],root='views/service/'+ver
fs.mkdirSync(root,{recursive:true})
const grid=JSON.parse(fs.readFileSync('public/manifest.json')).passages
const poses={}
for(const [name,d,x,z,yaw,pitch,cover=0] of [
 ['pantry',0,.91,1.76,2.904,-.069],
 ['ladder',0,1.63,-1.96,-1.54,-.076],
 ['hold',1,-2.16,-.71,1.72,-.14],
 ['bay',1,1.19,1.72,-1.57,-.14,1],
 ['closed',1,1.19,1.72,-1.57,-.14],
 ['lock',1,1.25,5.67,0,-.096],
 ['port',1,1.36,4.52,1.52,-.193],
 ['starboard',1,1.14,4.52,-1.52,-.193],
 ['workshop',1,-.28,-6.61,1.57,-.12],
 ['table',0,.87,4.663,.2193,-.14]
]){
 assert(canStand(grid,d,x,z),name+' is outside the walking mask')
 poses[name]={x,y:heights[d]+eye,z,yaw,pitch,door:1,privacy:doors.map(()=>0),
  platform:stops[d],gates:[0,0,0],hatch:0,upperHatch:0,cover,drive:[0,0]}
}
if(process.env.POSITIONS)process.exit()
const js=await build({entryPoints:['src/render.js'],bundle:true,format:'iife',globalName:'Tour',write:false})
let source=js.outputFiles[0].text
for(const [file,mime] of Object.entries({'manifest.json':'application/json','hull.bin':'application/octet-stream','finishes.bin':'application/octet-stream','mark.svg':'image/svg+xml','probes.png':'image/png','light.png':'image/png'})){
 source=source.replaceAll('"/'+file+'"','"data:'+mime+';base64,'+fs.readFileSync('public/'+file).toString('base64')+'"')
}
const browser=await chromium.launch({executablePath:browserPath(),args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport:{width:960,height:486}})
 await page.context().setOffline(true)
 await page.setContent('<canvas></canvas>')
 await page.evaluate(()=>{
  const draw=CanvasRenderingContext2D.prototype.fillText
  CanvasRenderingContext2D.prototype.fillText=function(label,...args){
   if(label==null||String(label).includes('undefined'))throw Error('Missing decal text')
   return draw.call(this,label,...args)
  }
 })
 await page.addScriptTag({content:source})
 await page.evaluate(async()=>{
  const canvas=document.querySelector('canvas'),view=await Tour.setup(canvas)
  window.show=(pose,mode)=>{
   view.setQuality(mode)
   view.render(pose)
   return canvas.toDataURL()
  }
 })
 for(const [name,pose] of Object.entries(poses)){
  const read=async (p,mode='balanced')=>Buffer.from((await page.evaluate(([v,q])=>show(v,q),[p,mode])).split(',')[1],'base64')
  const pic=await read(pose)
  fs.writeFileSync(root+'/'+name+'.png',pic)
  if(['pantry','ladder'].includes(name)){
   const delivered=await read({...pose,job:{stage:11,drawer:0}})
   assert(pic.equals(delivered),'freight changed '+name)
  }
  console.log(name,pic.length)
 }
 fs.writeFileSync(root+'/poses.json',JSON.stringify(poses,null,1))
}finally{await browser.close()}
