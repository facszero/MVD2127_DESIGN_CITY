// Meters on the XZ plane. Weather is a function of simulation time, never of camera movement.
const clamp=x=>Math.min(1,Math.max(0,x))
export const smooth=x=>clamp(x)**2*(3-2*clamp(x))
export function randomSequence(seed){
 let s=Math.imul(seed>>>0,2654435761)^0xa1c39d8
 return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}
}
export function zones(seed,length=1088){
 const rnd=randomSequence(seed),count=1+Math.floor(3*rnd()),span=length/count
 return Array.from({length:count},(_,i)=>{
  const width=100+150*rnd(),edge=25+25*rnd(),margin=width*.5+36
  const center=span*i+margin+(span-2*margin)*rnd()
  return {center,width,edge,amplitude:Math.min(143,Math.min(span*(i+1)-center,center-i*span)-width*.5-12),
   phase:rnd()*6.283,rate:.009+.007*rnd(),power:.65+.35*rnd(),offset:rnd()*20-10}
 })
}
export function atTime(zones,t,dynamic){
 return zones.map(q=>{
  const phase=q.phase+(dynamic?t*q.rate:0)
  const x=q.center+q.amplitude*Math.sin(phase)
  const z=-.079*x+q.offset+17*Math.cos(phase*1.5)
  return {...q,x,z,rx:q.width/2,rz:q.width*.29+39,
   strength:q.power*(dynamic ? .85+.15*Math.sin(.051*t+q.phase):1)}
 })
}
// Three-meter grid. RGB = rain, cloud shade, residual wetness. Keep the previous
// peak minus linear evaporation, even after the camera and cloud have moved on.
export const W=448,H=160,X=-128,Z=-288,step=3
export function climate(length=1088,traj=null){
 const pixels=new Uint8Array(W*H*4),wet=new Float32Array(W*H)
 const state={pixels,cells:[],tick:-1}
 // Alpha stores road elevation at each easting in 1/15 meter steps.
 if(traj){
  let n=0
  for(let k=0;k<W;k++){
   const x=X+(k+.5)*step
   while(n<traj.length-2&&traj[n+1][0]<x)n++
   const a=traj[n],b=traj[n+1],y=a[1]+clamp((x-a[0])/(b[0]-a[0]))*(b[1]-a[1])
   for(let i=k*4+3;i<pixels.length;i+=W*4)pixels[i]=Math.round(15*(y+1))
  }
 }
 let mode,profile,constant,evaporating
 function reset(config,retainWater=false){
  mode=config.mode;profile=zones(config.seed,length);constant=mode==='manual'&&config.rain
  evaporating=retainWater&&!constant
  state.tick=-1
  if(!retainWater)wet.fill(0)
  advance(0)
 }
 function advance(seconds){
  const tick=Math.floor(seconds*4)
  if(state.tick===tick)return false
  const dynamic=mode==='dynamic'
  if(state.tick>=0&&!dynamic&&!evaporating)return false
  for(let frame=state.tick+1;frame<=tick;frame++){
   state.cells=mode==='manual'?[]:atTime(profile,frame/4,dynamic)
   for(let j=0,i=0;j<wet.length;j++,i+=4){
    pixels[i]=pixels[i+1]=constant?255:0
   }
   for(const cell of state.cells){
    const {x,z,rx,rz,edge,strength}=cell
    const left=Math.max(0,Math.floor((x-X-rx-50)/step)),right=Math.min(W,Math.ceil((x-X+rx+50)/step))
    const top=Math.max(0,Math.floor((z-Z-rz-60)/step)),bottom=Math.min(H,Math.ceil((z-Z+rz+60)/step))
    for(let j=top;j<bottom;j++){
     const b=((Z+(j+.5)*step-z)/rz)**2
     for(let k=left;k<right;k++){
      const i=(j*W+k)*4
      const dist=(1-Math.sqrt(((X+(k+.5)*step-x)/rx)**2+b))*rx
      pixels[i]=Math.max(pixels[i],Math.round(255*smooth(dist/edge)*strength))
      pixels[i+1]=Math.max(pixels[i+1],Math.round(255*smooth((dist+36)/55)*(.74+.26*strength)))
     }
    }
   }
   for(let j=0,i=0;j<wet.length;j++,i+=4){
    wet[j]=Math.max(wet[j]-1/720,Math.min(1,pixels[i]/142))
    pixels[i+2]=Math.round(255*wet[j])
   }
  }
  if(tick>=720)evaporating=false
  state.tick=tick
  return true
 }
 function sample(x,z,channel=0){
  const u=clamp(((x-X)/step-.5)/(W-1.001))*(W-1.001),v=clamp(((z-Z)/step-.5)/(H-1.001))*(H-1.001)
  const i=4*((v|0)*W+(u|0))+channel,a=u%1,b=v%1
  return ((pixels[i]*(1-a)+pixels[i+4]*a)*(1-b)+(pixels[i+W*4]*(1-a)+pixels[i+4+W*4]*a)*b)/255
 }
 return Object.assign(state,{reset,advance,sample,humidityAt:(x,z)=>sample(x,z,2)})
}
