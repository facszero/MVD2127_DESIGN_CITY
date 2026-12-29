import routes from './paseos.json'
import {shuttle} from './movimiento.js'

// Positions are relative to the surveyed street-facing edge, in metres.
export function frame(d,floor,[id,edge]){
 const poly=d.walls[id][2],[x,z]=poly[(edge+1)%poly.length],[X,Z]=poly[edge]
 const L=Math.hypot(X-x,Z-z),u=(X-x)/L,v=(Z-z)/L
 return (s,b,h=0)=>{
  const a=(x+X)*.5+u*s-v*b,c=(z+Z)*.5+v*s+u*b
  return [a,floor(a,c)+h,c,Math.atan2(v,u)]
 }
}
export function stops(d,floor){
 const points=[]
 for(const [i,label] of ['Neon Patch · San José','Neon Shadow · Colonia','Ironclad · Mercedes','Inventor · Ejido','Colossus QX · Río Negro','Desert Tread · Convención'].entries()){
  const row=routes[[0,1,2,3,6,5][i]],at=frame(d,floor,row)
  const eye=i<4?at(5.94,3.17,1.19):at(4.65,row[5]+4.35,1.68)
  const target=i<4?at(1.32,1.56,i===2?.88:.81):at(0,row[5],i===4?.89:1.19)
  points.push([label,eye.slice(0,3),target.slice(0,3)])
 }
 return points
}
export function addWalks(spots,d,floor){
 routes.forEach((row,i)=>{
  const [,,name,half,car,offset]=row,at=frame(d,floor,row)
  const speed=1.18+(i%5)*.052,delay=i<4?half/speed+.19:i*2.73
  const person={name,type:'people',sideStreet:true,step(t){
   const state=shuttle(t+delay,half*2,speed,1.32+.23*(i%5))
   const p=at(state.along-half,1.56,.038)
   p[3]+=state.heading
   this.pose=state;this.p=p
  }}
  person.step(0);spots.push(person)
  if(!car)return
  const p=at(0,offset),level=p[1]
  const parked={name:car,type:'traffic',sideStreet:true,p,step(t){
   p[1]=level+(car==='colossus'?.24:.18)+.035*Math.sin(t*1.9+i)
  }}
  parked.step(0);spots.push(parked)
 })
}
