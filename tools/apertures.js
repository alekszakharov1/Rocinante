// Test-only renderer bundle. Render the same pose twice, with and without
// visibility pruning. No test hooks, exposed camera API or server in the tour.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {browserPath} from './browser.js'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {doors} from '../src/privacy.js'
import {canStand} from '../src/passages.js'
import {heights,eye,stops} from '../src/standard.js'
const root=path.resolve(process.argv[2]||'.')
const out=process.argv[3]||'/tmp/apertures'
fs.mkdirSync(out,{recursive:true})
const manifest=JSON.parse(fs.readFileSync(root+'/public/manifest.json'))
const looks=[]
function pose(name,deck,x,z,yaw,pitch=-.12,extras={}){
 looks.push({name,x,y:heights[deck]+eye,z,yaw,pitch,door:1,privacy:doors.map(()=>1),
  platform:stops[deck],gates:[0,0,0],hatch:0,upperHatch:0,cover:0,drive:[0,0],...extras})
}
const passages=[
 ['mess',0,1.7,0],['corridor',0,-.48,-5.4],['berth',0,-.05,-7.8,1],
 ['workshop',1,0,-5.4],['lock',1,1.25,3.29],['suits',1,-1.84,3.29],
 ['bay',2,-.24,-4.6],['reserve',2,0,4],['storage',2,-2.655,-2.14],
 ['triage',2,1,-.31,1],['laundry',2,3.45,-3.37,1],
 ...doors.map(({x,z,deck,dz},i)=>['sliding'+i,deck,x,z,Math.abs(dz)])
]
for(const [id,d,x,z,side] of passages)for(const sign of [-1,1])for(const offset of [0,-.32,.32]){
 // Find an accessible eye close to this side of the threshold.
 let best,score=Infinity
 for(let l=.34;l<=1.7;l+=.04)for(let w=-.6;w<=.6;w+=.04){
  const u=x+(side?l*sign:w),v=z+(side?w:l*sign)
  const cost=(l-1.08)**2+4*(w-offset)**2
  if(cost>=score||!canStand(manifest.passages,d,u,v))continue
  best=[u,v];score=cost
 }
 assert(best,id+' '+sign)
 const [u,v]=best
 pose(id+'_'+sign+'_'+offset,d,u,v,Math.atan2(u-x,v-z))
}
for(const d of [0,1,2])for(const sign of [-1,1])for(const offset of [0,.16,-.16]){
 const gates=[0,0,0];gates[d]=1
 pose('lift'+d+'_'+sign+'_'+offset,d,sign===1?.46:-.98,-1.11+offset,sign*Math.PI/2,-.08,{riding:true,gates})
}
for(const [name,up,down] of [['hatch',0,1],['upperHatch',2,0]]){
 for(const [d,sign] of [[up,-1],[down,1]])for(const x of [1.65,1.46,1.84]){
  pose(name+'_'+sign+'_'+x,d,x,-2.06,0,sign*.91,{[name]:1})
  pose(name+'Window_'+sign+'_'+x,d,x,-2.06,0,sign*.91)
 }
 for(const i of [-.3,0,.3])pose(name+'Mid'+i,up,1.65,-3.175,0,-1.07,{[name]:1,y:heights[up]+i})
}
function cargoPass(){
 for(let i=0;i<5;i++){
  const off=(i-2)*.08
  pose('freight_case'+i,1,.41,1.59+off,Math.PI/2,-.62,{job:{stage:2,drawer:0}})
  pose('freight_lift'+i,1,-.98,-1.11,-Math.PI/2+off,-1.28,{riding:true,job:{stage:6,drawer:0}})
  pose('freight_tray'+i,2,-3.3,-.573+off,Math.PI/2,-.72,{job:{stage:10,drawer:1}})
 }
}
if(!process.env.MEASURE)cargoPass()
for(const x of [-.11,.04,.16]){
 pose("plantTop"+x,1,x,-6.705,-Math.PI/2,-.92)
 pose("plantRoom"+x,3,x,-6.705,Math.PI,-.17,{platform:1})
 pose("plantRear"+x,3,x,-3.15,0,-.17,{platform:1})
 for(const a of [-.32,-.1,.14,.34])pose("plantMid"+x+"_"+a,1,1.035,-6.705,-Math.PI/2,a>0?-1.24:1.16,{y:-3.2+a,plant:1})
}
const bench=process.env.MEASURE
if(bench&&!process.env.PLANT_BENCH){
 looks.length=0
 for(const [name,d,x,z] of [['mess',0,1.7,3.9],['med',2,-.24,-2.9],['hold',1,1.25,.95]]){
  for(let i=0;i<15;i++)pose(name+i,d,x,z+(d===1?1:-1)*i*.18,d===1?Math.PI:0)
 }
}
if(bench&&process.env.PLANT_BENCH)looks.splice(0,looks.length-21)
if(bench&&process.env.FREIGHT){
 looks.length=0
 cargoPass()
 if(process.env.FREIGHT==='baseline')for(const p of looks)delete p.job
}
if(process.env.POSES){
 const selected=new RegExp(process.env.POSES)
 const matches=looks.filter(p=>selected.test(p.name))
 assert(matches.length,'No matching views')
 looks.splice(0,looks.length,...matches)
}
const js=await build({entryPoints:[root+'/src/render.js'],nodePaths:[path.resolve('node_modules')],bundle:true,format:'iife',globalName:'Tour',write:false,
 plugins:[{name:'reference-view',setup(b){
  b.onLoad({filter:/\/render\.js$/},args=>{
   const code=fs.readFileSync(args.path,'utf8')
   const update='  updateDecks(hatch,upperHatch,riding)'
   assert(code.includes(update))
   const renderCode=process.env.SINGLE_SAMPLE?code.replace('antialias:true','antialias:false'):code
   const contents=renderCode.replace('   indexFacing(mesh)',`   if(mesh.geometry.index)mesh.userData.full=mesh.geometry.index.clone()
   indexFacing(mesh)`).replace(update,`  if(window.reference){
    for(const k of hullLayers){
     // Diagnostic only. Verify suspicious MSAA differences with the same full
     // reference minus the sealed machinery space below the hold (see shaft-rays).
     if(window.isolate&&k===29){layers[k].visible=false;continue}
     layers[k].visible=true
     for(const m of layers[k].children){
      m.visible=true
      if(m.userData.full){
       m.userData.original={index:m.geometry.index,range:{...m.geometry.drawRange}}
       m.geometry.setIndex(m.userData.full);m.geometry.setDrawRange(0,Infinity)
      }
     }
    }
   }else updateDecks(hatch,upperHatch,riding)`).replace('  renderer.render(scene,camera)',`  renderer.render(scene,camera)
   if(window.reference)for(const k of hullLayers)for(const m of layers[k].children){
    const orig=m.userData.original
    if(orig){m.geometry.setIndex(orig.index);m.geometry.setDrawRange(orig.range.start,orig.range.count)}
   }`)
   return {contents}
  })
 }}]})
let source=js.outputFiles[0].text
for(const [file,mime] of Object.entries({'manifest.json':'application/json','hull.bin':'application/octet-stream','finishes.bin':'application/octet-stream','mark.svg':'image/svg+xml','probes.png':'image/png','light.png':'image/png'})){
 source=source.replaceAll('"/'+file+'"','"data:'+mime+';base64,'+fs.readFileSync(root+'/public/'+file).toString('base64')+'"')
}
const browser=await chromium.launch({executablePath:browserPath(),args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport:bench?{width:640,height:384}:process.env.DETAIL?{width:1152,height:648}:{width:384,height:216}})
 await page.context().setOffline(true)
 await page.setContent('<canvas></canvas>')
 await page.addScriptTag({content:source})
 console.log(await page.evaluate(async(isolate)=>{
  const canvas=document.querySelector('canvas'),view=await Tour.setup(canvas)
  view.setQuality('balanced')
  const gl=canvas.getContext('webgl2')
  let calls=0,tri=0
  for(const name of ['drawElements','drawArrays']){
   const fn=gl[name].bind(gl)
   gl[name]=(...args)=>{calls++;tri+=args[name==='drawElements'?1:2]/3;fn(...args)}
  }
  window.isolate=isolate; window.frame=(pose,ref,measure)=>{
   window.reference=ref;tri=calls=0
   const buf=new Uint8Array(measure?4:innerWidth*innerHeight*4)
   const start=performance.now()
   view.render(pose)
   gl.readPixels(0,0,measure?1:innerWidth,measure?1:innerHeight,gl.RGBA,gl.UNSIGNED_BYTE,buf)
   if(gl.getError()!==0||gl.isContextLost())throw Error('WebGL failure')
   return {tri,calls,ms:performance.now()-start,buf}
  }
  return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 },Boolean(process.env.ISOLATE)))
 const results=[]
 await page.evaluate(p=>frame(p,false,true).ms,looks[0])
 for(const pose of looks){
  const result=await page.evaluate(([p,bench])=>{
   const {buf,tri,calls,ms}=frame(p,false,bench)
   if(bench)return {tri,calls,ms}
   const normal=()=>document.querySelector('canvas').toDataURL()
   const ref=frame(p,true,false).buf
   // Single multisample edge differences must not mask a missing
   // area. Track connected discrepancies separately from total pixels.
   const mask=new Uint8Array(innerWidth*innerHeight)
   const pixels=[];let count=0,black=0,largest=0
   for(let j=0;j<buf.length;j+=4){
    const delta=Math.max(...[0,1,2].map(n=>Math.abs(buf[j+n]-ref[j+n])))
    if(delta>12){pixels.push(j/4);count++;mask[j/4]=1}
    if(delta>20&&Math.max(buf[j],buf[j+1],buf[j+2])<6)black++
   }
   for(let j=0;j<mask.length;j++)if(mask[j]){
    const stack=[j];mask[j]=0
    let size=0
    while(stack.length){
     const n=stack.pop();size++
     for(const m of [n-1,n+1,n-innerWidth,n+innerWidth]){
      if(mask[m]&&Math.abs(n%innerWidth-m%innerWidth)<=1){stack.push(m);mask[m]=0}
     }
    }
    largest=Math.max(largest,size)
   }
   const data={count,black,largest,tri,calls};if(count>42||largest>8)data.pixels=pixels
   if(count>8||black>0){
    data.reference=normal()
    frame(p,false,false)
    data.candidate=normal()
   }
   return data
  },[pose,!!bench])
  for(const label of ['candidate','reference'])if(result[label]){
   fs.writeFileSync(out+'/'+pose.name+'-'+label+'.png',Buffer.from(result[label].split(',')[1],'base64'));delete result[label]
  }
  results.push({pose,...result})
  if(result.count>8||result.black||results.length%15===0)console.log(results.length,pose.name,result)
 }
 fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,1))
 console.log(looks.length,'positions',...['calls','tri','ms','count','black'].map(f=>[f,results.reduce((a,r)=>a+(r[f]||0),0)/looks.length]))
 assert(!results.some(r=>r.count>42||r.largest>8||r.black))
}finally{await browser.close()}
