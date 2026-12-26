import {airlockTravel} from './standard.js'
// Ranges are half-open in grid space. Reuse the same query in route regression tests.
export function canStand(grid,deck,x,z,door=1){
 const {origin,scale,levels,radius}=grid
 const row=levels[deck][Math.round(z*scale)+origin[1]]
 if(!row)return false
 const col=Math.round(x*scale)+origin[0]
 if(deck===1&&door<1){
  const u=Math.max(0,Math.abs(x-(1.25-airlockTravel*door))-.793)
  const v=Math.max(0,Math.abs(z-3.29)-.135)
  if(u*u+v*v<radius*radius)return false
 }
 for(let i=0;i<row.length;i+=2){
  if(col<row[i])return false
  if(col<row[i+1])return true
 }
 return false
}
