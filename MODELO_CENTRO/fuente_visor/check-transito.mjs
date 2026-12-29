import {crossings,lamps,flow,pedestrian,phase} from './transito.js'
import assert from 'node:assert/strict'
const model=flow({length:1088})
let gap=Infinity,margin=Infinity,stops=0,maxBrake=0,last=[],red=0,conflict=0
for(let i=0;i<25*480;i++){
 const t=i/25,fleet=model.at(t)
 for(const [j,c] of fleet.entries()){
  const b=fleet[(j+1)%fleet.length]
  gap=Math.min(gap,(model.lap+b.position-c.position)%model.lap-c.half-b.half)
  if(c.speed<.01)stops++
  if(i)maxBrake=Math.max(maxBrake,(last[j]-c.speed)*25)
  last[j]=c.speed
  for(const site of model.sites){
   const clear=Math.abs(c.position-site.at)-c.half
   if(clear>6)continue
   const state=lamps(t,site.j)
   if(state.walk){
    margin=Math.min(clear,margin)
    if(clear<1.5)conflict++
   }
   if(clear<0&&state.car===2&&c.position<site.at)red++
  }
 }
}
console.log({gap,margin,stops,maxBrake,red,conflict})
assert(gap>1&&margin>1.5&&stops>100&&red===0&&conflict===0&&maxBrake<4)
for(const j of crossings)for(let i=0;i<8000;i++){
 const t=i/100
 for(const k of [0,1]){
  const p=pedestrian(t,j,k)
  if(Math.abs(p.side)<j.edge)assert(lamps(t,j).walk)
 }
}
