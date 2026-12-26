// Orthographic depth from eye level up. Static hull only, floor datum in metres.
import {readGeometry} from '../src/geometry.js'
import {canStand} from '../src/passages.js'
import {decks,heights,hullLayers,pitch,eye} from '../src/standard.js'
import {readFileSync as read, writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const meta=JSON.parse(read('public/manifest.json'))
const raw=gunzipSync(read('public/hull.bin'))
const chunks=readGeometry(meta,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))
const data=[]
for(const [d,layer] of hullLayers.entries()){
 const samples=new Map()
 for(const [k,g] of chunks){
  if(k!==layer)continue
  const p=g.attributes.position,idx=g.index
  const v=i=>{
   const j=idx?idx.getX(i):i
   return [p.getX(j)*10,p.getZ(j)*10,p.getY(j)-heights[d]]
  }
  for(let i=0;i<(idx?.count??p.count);i+=3){
   const [x,z,y]=v(i),[a,b,c]=v(i+1),[u,w,h]=v(i+2)
   if(Math.max(y,c,h)<eye||Math.min(y,c,h)>pitch)continue
   const det=(a-x)*(w-z)-(u-x)*(b-z)
   if(det<=1e-8)continue // downward-facing surfaces
   for(let j=Math.ceil(Math.min(x,a,u));j<=Math.max(x,a,u);j++)
    for(let l=Math.ceil(Math.min(z,b,w));l<=Math.max(z,b,w);l++){
     const r=((j-x)*(w-z)-(l-z)*(u-x))/det,s=((l-z)*(a-x)-(j-x)*(b-z))/det
     if(r< -1e-6||s< -1e-6||r+s>1.000001)continue
     const val=y+r*(c-y)+s*(h-y)
     if(val<eye||val>pitch||!canStand(meta.passages,d,j/10,l/10))continue
     const id=(l+100)*120+j+60
     samples.set(id,Math.min(samples.get(id)??Infinity,Math.round(val*1000)))
    }
  }
 }
 const freq={},runs=[]
 for(const [id,h] of [...samples].sort(([i],[j])=>i-j)){
  freq[h]=(freq[h]||0)+1
  const last=runs.at(-1),cm=Math.round(h/10)
  if(last&&last[0]+last[1]===id&&last[2]===cm)last[1]++
  else runs.push([id,1,cm])
 }
 const ranked=Object.keys(freq).sort((a,b)=>freq[b]-freq[a])
 const mode=Number(ranked[0])
 const area=meta.passages.levels[d].reduce((n,row)=>n+row.reduce((t,x,i)=>t+(i%2?x:-x),0),0)/meta.passages.scale**2
 console.log(decks[d],samples.size,area,ranked.slice(0,5),Math.min(...samples.values()),runs.length)
 assert(samples.size>area*85&&mode>2700&&mode<3100)
 data.push({mode,area:+area.toFixed(2),runs})
}
const file='src/headroom.json'
if(process.argv.includes('--check'))assert.equal(read(file,'utf8')===JSON.stringify(data),true,'Rebuild headroom with node tools/headroom.js')
else writeFileSync(file,JSON.stringify(data))
