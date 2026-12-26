import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {browserPath} from './browser.js'
import fs from 'node:fs'
import {doors} from '../src/privacy.js'
import {canStand} from '../src/passages.js'
import {heights,eye,stops} from '../src/standard.js'
import {strict as assert} from 'node:assert'
const ver=process.argv[2],motion=Boolean(process.env.MOTION)
assert(ver&&/^\d+(?:\.\d+)+$/.test(ver),'Specify the version')
const closeup=Boolean(process.env.FINISH)
const soft=Boolean(process.env.SOFT)
const root=soft?'views/soft/'+ver:closeup?'views/finish/'+ver:process.env.ONLY?'/tmp/rib/'+ver:process.env.AUDIT?'views/audit/'+ver:process.env.RIB?'views/arch/'+ver:process.env.OPTIC?'views/optic/'+ver:process.env.CREW?'views/crew/'+ver:process.env.WATCH?'views/watch/'+ver:process.env.CORNER?'views/corner/'+ver:'views/materials/'+ver
fs.mkdirSync(root,{recursive:true})
const grid=JSON.parse(fs.readFileSync((process.env.SOURCE||'.')+'/public/manifest.json')).passages
const poses={}
 
for(const [name,d,x,z,yaw,pitch,cover=0,zoom=1] of process.env.STORAGE?[["closed113",0,.87,3.8,Math.PI,-.21],["food113",0,.87,3.8,Math.PI,-.21],["drawer113",0,.87,3.8,Math.PI,-.96],["rail113",1,-2.16,-2.48,1.57,.14],["line113",0,2.1,-1.23,-1.57,.13]]:process.env.REVIEW11?[
 ['locker',1,-2.16,-2.48,1.57,.20],['table',0,-.266,2.983,.600,-.502],['bay',1,1.74,1.73,-1.57,.14,1],['owners',0,-1.72,-6.76,0,.026],['amos',2,-1.76,2.77,2.83,-.32],['alex',2,1.76,2.77,-2.83,-.32],['plant',3,.62,-3.515,0,-.2],['ward',2,-.71,-6.99,1.1,-.49]
]:soft?[
 ['rail',0,-1.675,-3.45,.94,-.245,0,2.7],
 ['logo',0,.162,1.562,.76,.08,0,1.45],
 ['bay04',1,1.74,1.73,-1.57,.289,1,1.85],
 ['berths',0,-1.675,-3.45,1.56,-.56,0,2.5],
 ['pillow',0,-1.675,-3.45,1.385,-.555,0,4],
 ['fold',0,-1.675,-3.45,1.81,-.565,0,3.3],
 ['owners',0,-1.72,-6.76,.295,-.686,0,1.3],
 ['amos',2,-2.64,1.91,1.96,-.495,0,1.52],
 ['alex',2,2.93,2.78,-1.20,-.61,0,2],
 ['ward',2,-.71,-6.99,1.1,-.49,0,2],
 ['seat',0,.162,1.562,1.17,-.41,0,2.8],
 ['corner',0,-2.16,3.415,.238,-.402,0,2],
 ['galley',0,.87,4.663,.2193,-.14]
]:closeup?[
 ['seat',0,.162,1.562,1.17,-.41,0,2.8],
 ['berths',0,-1.675,-3.45,1.56,-.56,0,2.5],
 ['grip',0,.54,3.968,2.69,-.745,0,4],
 ['metal',1,-2.16,-.71,1.72,-.14,0,2.6],
 ['weld',0,.52,1.562,1.53,-.966,0,4],
 ['seal',0,1.65,-4.94,Math.PI,-.505,0,2.4],
 ['hold',1,-2.075,-.524,3.32,-.40,0,2.5],
 ['ward',2,-.71,-6.99,1.1,-.49,0,2],
 ['plant',3,.62,-3.515,.53,-.2,0,2.3],
 ['galley',0,.87,4.663,.2193,-.14]
]:process.env.AUDIT?[
 ['wash',2,4.35,-3.51,0,-.25],
 ['slide',2,4.35,-3.51,0,-.25],
 ['shower',2,4.35,-3.51,0,-.25],
 ['owners',0,.6,-5.89,0,-.13],
 ['amos',2,.06,2.52,1.57,.14],
 ['alex',2,.06,2.52,-1.57,-.25],
 ['hab',0,1.63,-1.96,-1.54,.72],
 ['cargo',1,-2.16,-.71,1.72,.87],
 ['clinic',2,-.71,-6.99,1.1,.64],
 ['plant',3,.62,-3.515,-.92,.59],
 ['exam',2,1.56,-.27,-1.31,-.37],
 ['shop',1,-.28,-6.61,1.57,.59]
]:process.env.RIB?[
 ['pipes',1,-2.16,-.71,1.72,-.14],
 ['side',1,-2.24,-1.92,2.38,-.16],
 ['ladder',0,1.63,-1.96,-1.54,-.076],
 ['drive',1,1.32,-4.93,-2.65,.066],
 ['face',1,1.65,-4.95,Math.PI,-.018],
 ['partial',1,1.65,-4.95,Math.PI,-.018],
 ['open',0,1.65,-4.94,Math.PI,-.027],
 ['doorway',2,.06,2.52,1.57,.14],
 ['jamb',2,.06,2.52,1.57,.14],
 ['ceiling',1,1.2,-1.93,2.77,.69],
 ['clinic',2,0,-3.3,.16,.41],
 ['galley',0,.87,4.663,.2193,.42]
]:process.env.OPTIC?[
 ['ladder',0,1.63,-1.96,-1.54,-.076],
 ['hold',1,-2.16,-.71,1.72,-.14],
 ['port',1,1.36,4.52,1.52,-.193],
 ['lock',1,1.25,5.67,0,-.096],
 ['workshop',1,-.28,-6.61,1.57,-.12],
 ['ward',2,-.71,-6.99,1.1,-.49],
 ['plant',3,.62,-3.515,0,-.2],
 ['galley',0,.87,4.663,.2193,-.14],
 ['table',0,-.266,2.983,.600,-.502]
]:process.env.CREW?[
 ['owners',0,-1.72,-6.76,0,.026],
 ['amos',2,-1.76,2.77,2.83,-.52],
 ['alex',2,1.76,2.77,-2.83,-.52],
 ['bench',1,0,-6.95,0,-.24],
 ['tools',1,-1.29,-7.65,.09,-.586],
 ['tins',1,1.35,-7.65,-.05,-.65]
]:process.env.WATCH?[
 ['galley',0,.87,4.663,.2193,-.14],
 ['table',0,-.266,2.983,.600,-.502],
 ['bunk',0,-1.675,-3.45,1.56,-.56],
 ['ladder',0,1.63,-1.96,-1.54,-.076],
 ['hold',1,1.65,-2.063,2.82,-.21],
 ['lock',1,1.25,5.67,0,-.096],
 ['ward',2,-.71,-6.99,1.1,-.49],
 ['plant',3,.62,-3.515,0,-.2]
]:process.env.CORNER?[
 ['corner',0,.162,1.562,1.22,-.369],
 ['reverse',0,-2.16,3.415,.238,-.402],
 ['logo',0,-1.19,3.249,0,.043],
 ['panel',0,1.65,-4.94,Math.PI,-.027],
 ['moving',0,1.65,-4.94,Math.PI,-.027],
 ['open',0,1.65,-4.94,Math.PI,-.027],
 ['door',1,1.25,1.84,Math.PI,-.15],
 ['slide',1,1.25,1.84,Math.PI,-.15],
 ['lock',1,1.25,5.67,0,-.096]
]:[
 ['galley',0,.87,4.663,.2193,-.14],
 ['table',0,-.266,2.983,.600,-.502],
 ['mugs',0,.162,1.562,1.617,-.747],
 ['seat',0,-2.16,3.415,.52,-.72],
 ['pantry',0,.54,3.968,2.825,-.745],
 ['coffee',0,1.65,3.043,-1.677,-.268],
 ['counter',0,1.94,1.456,-1.425,-.795],
 ['berths',0,-1.675,-3.45,1.56,-.56],
 ['bed',0,-1.881,-3.78,1.486,.017],
 ['hold',1,-2.075,-.524,3.32,-.40],
 ['lock',1,1.25,5.67,0,-.096],
 ['ward',2,-.71,-6.99,1.1,-.49]
]){
 assert(canStand(grid,d,x,z),name+' is outside the walking mask')
 poses[name]={slot:({food113:1,drawer113:6,rail113:11,line113:10})[name],extension:1,...((closeup||soft)?{zoom}:{}),x,y:heights[d]+eye,z,yaw,pitch,door:name==="door"?0:name==="slide"?.35:1,privacy:doors.map((_,i)=>process.env.AUDIT?([({slide:.56,shower:1})[name]||0,.79,.53,.76,0][i]):name==='jamb'&&i===1?.59:0),
  platform:stops[d],gates:[0,0,0],hatch:0,upperHatch:0,cover,drive:[name==="moving"?.22:name==="open"?1:0,name==='partial'?.45:['drive','face'].includes(name)?1:0]}
}
const sourceRoot=process.env.SOURCE||'.'
const js=await build({entryPoints:[sourceRoot+'/src/render.js'],nodePaths:[process.cwd()+'/node_modules'],bundle:true,format:'iife',globalName:'Tour',write:false})
let source=js.outputFiles[0].text
for(const [file,mime] of Object.entries({'manifest.json':'application/json','hull.bin':'application/octet-stream','finishes.bin':'application/octet-stream','mark.svg':'image/svg+xml','probes.png':'image/png','light.png':'image/png'})){
 source=source.replaceAll('"/'+file+'"','"data:'+mime+';base64,'+fs.readFileSync(sourceRoot+'/public/'+file).toString('base64')+'"')
}
const browser=await chromium.launch({executablePath:browserPath(),args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport:motion?{width:440,height:240}:{width:1100,height:600}})
 await page.context().setOffline(true)
 const fonts=[['Russo One','russo-one',400],['IBM Plex Mono','ibm-plex-mono',500]].map(([family,id,weight])=>{
  const data=fs.readFileSync('node_modules/@fontsource/'+id+'/files/'+id+'-latin-'+weight+'-normal.woff2')
  return '@font-face{font-family:"'+family+'";font-weight:'+weight+';src:url(data:font/woff2;base64,'+data.toString('base64')+')}'
 })
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.setContent('<style>'+fonts.join('')+'</style><canvas></canvas>')
 await page.evaluate(()=>{
  const draw=CanvasRenderingContext2D.prototype.fillText
  CanvasRenderingContext2D.prototype.fillText=function(label,...args){
   if(label==null||String(label).includes('undefined'))throw Error('Missing decal text')
   return draw.call(this,label,...args)
  }
 })
 if(process.env.BENCH11)await page.evaluate(()=>{
  const gl=WebGL2RenderingContext.prototype,send=gl.bufferSubData
  window.bytes=0
  gl.bufferSubData=function(target,offset,data,start,length){
   if(target===this.ELEMENT_ARRAY_BUFFER)window.bytes+=length?length*data.BYTES_PER_ELEMENT:data.byteLength
   return send.apply(this,arguments)
  }
 })
 await page.addScriptTag({content:source})
 await page.evaluate(async()=>{
  const canvas=document.querySelector('canvas'),view=await Tour.setup(canvas)
  window.sample=async pose=>{
   view.setQuality('balanced')
   const gl=canvas.getContext('webgl2'),px=new Uint8Array(4)
   const frame=i=>{
    view.render({...pose,yaw:pose.yaw+i*.091})
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
   }
   frame(-1)
   window.bytes=0
   const start=performance.now()
   for(let i=0;i<16;i++)frame(i)
   return {ms:(performance.now()-start)/16,indexBytes:window.bytes}
  }
  let quality
  window.show=(pose,mode)=>{
   if(quality!==mode){view.setQuality(mode);quality=mode}
   view.render(pose)
   return canvas.toDataURL()
  }
 })
 for(const [name,pose] of Object.entries(poses)){
  if(process.env.LABELS&&!["rail","logo"].includes(name))continue
  if(process.env.SEAMS&&!["bay04","amos","alex","fold"].includes(name))continue
  if(process.env.ONLY&&process.env.ONLY!==name)continue
  if(process.env.BENCH11){
   if(name==='table'||name==='bay')console.log(name,await page.evaluate(p=>sample(p),pose))
   continue
  }
  const read=async (p,mode='balanced')=>Buffer.from((await page.evaluate(([v,q])=>show(v,q),[p,mode])).split(',')[1],'base64')
  if(motion){
   if(!(soft?['berths','seat','ward','alex']:closeup?['seat','metal','seal','weld','grip']:process.env.AUDIT?['slide','owners','cargo','plant']:process.env.RIB?['side','drive','jamb','ceiling']:process.env.OPTIC?['port','hold','plant','table']:['table','pantry','berths','hold','lock','ward']).includes(name))continue
   const first=await read(pose)
   assert(first.length>30000,'blank '+name)
   for(const yaw of [-.03,-.01,.01,.03]){
    const next=await read({...pose,yaw:pose.yaw+yaw})
    assert(next.length>30000&&!first.equals(next),'movement '+name)
   }
   for(const profile of ['fast','high']){
    const next=await read(pose,profile)
    assert(next.length>30000,'blank '+profile)
   }
   assert(first.equals(await read(pose)),'non-repeatable render '+name)
   console.log(name,'4 turns, fast, high, return to balanced OK')
   continue
  }
  if(process.env.WATCH&&ver==='10.2'){
   for(const [suffix,watch] of [['-night',1],['-duty',.62]]){
    if(watch===.62&&!['galley','hold'].includes(name))continue
    fs.writeFileSync(root+'/'+name+suffix+'.png',await read({...pose,watch}))
   }
  }
  const pic=await read(pose)
  fs.writeFileSync(root+'/'+name+'.png',pic)
  if(name==='pantry'){
   const delivered=await read({...pose,job:{stage:11,drawer:0}})
   assert(pic.equals(delivered),'freight changed '+name)
  }
  console.log(name,pic.length)
 }
 assert.deepEqual(errors,[])
 if(!motion)fs.writeFileSync(root+'/poses.json',JSON.stringify(poses,null,1))
}finally{await browser.close()}
