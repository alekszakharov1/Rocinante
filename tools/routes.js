import {routes,stops,landing,plantLanding} from '../src/routes.js'
import {canStand} from '../src/passages.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const grid=JSON.parse(readFileSync('public/manifest.json')).passages
for(const [d,places] of stops.entries()){
 let total=0
 const starts=d===0?[...places,[.87,4.663]]:places
 for(const start of starts){
  const tree=routes(grid,d,start)
  assert(tree.fromHere)
  for(const end of places){
   const p=tree.path(end)
   assert.deepEqual(p.at(-1),end)
   for(let j=1;j<p.length;j++){
    const [x,z]=p[j-1],dx=p[j][0]-x,dz=p[j][1]-z
    assert(dx*dz===0)
    const n=Math.round(Math.hypot(dx,dz)*100)
    for(let i=0;i<=n;i++)assert(canStand(grid,d,x+dx*i/n,z+dz*i/n))
   }
   total++
  }
 }
 const fallback=routes(grid,d,[-.96,-1.11])
 assert(!fallback.fromHere)
 assert.deepEqual(fallback.path(places[0])[0],d===3?plantLanding:landing)
 console.log(['03','04','02','05'][d],total,'routes OK')
}
