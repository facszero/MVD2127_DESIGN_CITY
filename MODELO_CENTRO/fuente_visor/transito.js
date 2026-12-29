// Distances on the 18 de Julio centreline. Timings belong to the fictional city.
export const crossings=[
 [166.22,'Convención','Convención',4],
 [250.93,'Río Branco','W. F. Aldunate',26],
 [353.14,'J. Herrera y Obes','J. Herrera y Obes',14],
 [480.00,'Río Negro','Río Negro',3],
 [558.26,'Paraguay','Paraguay',31],
 [894.05,'Yí','Carlos Quijano',21],
 [973.36,'Yaguarón','A. R. Lanza',8]
].map(([s,north,south,offset],id)=>({id,s,north,south,offset,edge:s>800?8.02:6.69}))
const mod=(x,n)=>((x%n)+n)%n
export const period=40
export const phase=(t,site)=>mod(t+site.offset,period)
export function lamps(t,j){
 const u=phase(t,j)
 return {car:u<18?0:u<21?1:2,walk:u>=23.5&&u<37.5,closing:u>=34&&u<37.5}
}
export function carModel(i){
 if(i%6===2)return 'omnibus'
 if(i%4===1)return 'aerotaxi'
 return ['cohete','colossus','deportivo','carguero','desert','colossus','deportivo'][i%7]
}
const sizes={cohete:7.3,colossus:4.52,deportivo:4.85,carguero:6.9,desert:4.92,aerotaxi:4.7,omnibus:8.55}
export function flow(d){
 const length=d.length-26,arc=Math.PI*2.85,lap=2*(length+arc)
 const sites=crossings.flatMap(j=>[j.s-13,2*length+arc-(j.s-13)].map(at=>({at,j}))).sort((a,b)=>a.at-b.at)
 const count=45,hz=25,dt=1/hz,brake=3.65,cruise=9.2
 const fleet=Array.from({length:count},(_,i)=>({half:sizes[carModel(i)]*.5}))
 let frame
 function reset(){
  frame=-hz*period
  fleet.forEach((c,i)=>Object.assign(c,{at:lap*i/count+19,speed:cruise,pass:-1}))
 }
 reset()
 // Braking distances are measured from the bumper. All cars sample the same instant.
 function step(){
  const t=frame/hz
  for(let i=0;i<count;i++){
   const c=fleet[i],next=fleet[(i+1)%count]
   const dist=mod(next.at-c.at,lap)-c.half-next.half-1.35
   let maxStep=Math.max(0,dist),safe=Math.min(cruise,Math.sqrt((brake*.44)**2+next.speed**2+2*brake*Math.max(0,dist))-brake*.44)
   const front=mod(c.at+c.half,lap)
   const stop=sites.find(s=>s.at>=front)||sites[0],remain=mod(stop.at-front,lap)-3.15
   const u=phase(t,stop.j)
   if(c.pass!==stop.at){
    c.pass=-1
    if(u<18&&remain<.1||u>=18&&u<21&&remain<c.speed*c.speed/(2*brake)+.12*c.speed+.015&&c.speed>.2)c.pass=stop.at
    else if(u>=18){
     maxStep=Math.min(maxStep,Math.max(0,remain))
     safe=Math.min(safe,Math.sqrt((brake*.06)**2+2*brake*Math.max(0,remain))-brake*.06)
    }
   }
   c.target=Math.min(maxStep/dt,c.speed+2.45*dt,safe)
  }
  for(const c of fleet){c.at=mod(c.at+c.target*dt,lap);c.speed=c.target}
  frame++
 }
 return {lap,sites,at(t){
  const goal=Math.floor(t*hz+1e-8)
  if(goal<frame)reset()
  while(frame<goal)step()
  for(const c of fleet)c.position=mod(c.at+(t-frame/hz)*c.speed,lap)
  return fleet
 }}
}
// Opposing walkers use different portions of the zebra. Wait and turn on the pavement.
const soft=x=>{x=Math.min(1,Math.max(x,0));return x*x*(3-2*x)}
export function pedestrian(t,j,k){
 const clock=t+j.offset-23.75-k*.47,elapsed=mod(clock,period)
 const dir=(Math.floor(clock/period)+k)%2===0?1:-1
 const radius=j.edge+.78,span=radius*2,travel=12.4,acc=.38
 const v=span/(travel-acc),a=Math.min(elapsed,travel),b=travel-a
 const along=a<acc?.5*v*a*a/acc:b<acc?span-.5*v*b*b/acc:v*(a-acc*.5)
 const turn=Math.min(1,Math.max(0,(elapsed-travel-.4)/1.16))
 return {s:j.s+(k?.57:-.57),side:dir*(along-radius),heading:Math.PI*(dir*.5+soft(turn)),
  walk:soft(Math.min(a,b)/acc),pivot:soft(Math.min(turn,1-turn)*6),meters:along,turn,idle:t+2*k+j.id}
}
