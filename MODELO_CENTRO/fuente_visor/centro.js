import {CatmullRomCurve3,Vector3} from 'three'
import {climate} from './clima.js'
import {flow,crossings,lamps,pedestrian,carModel} from './transito.js'
import {circuit,avenue} from './ciudad.js'

const clamp=(n,a,b)=>Math.min(b,Math.max(n,a))
function finite(...a){if(!a.every(Number.isFinite))throw new TypeError('Se requieren números finitos')}
export function crearCentro(d,config={}){
 if(d.version!==1||d.traj?.length!==545||d.length!==1088)throw Error('Datos incompatibles')
 const path=new CatmullRomCurve3(d.traj.map(p=>new Vector3(...p)))
 const [minX,maxX,minZ,maxZ]=d.limites
 const grid=new Map(),key=(x,z)=>x+z*1024
 const polygons=d.walls.slice()
 // Expand the diagonal local basis of futuro.js back to world coordinates.
 for(const [s,S,b,B,lo,hi] of d.blocks){
  polygons.push([lo,hi,[[s,b],[s,B],[S,B],[S,b]].map(([a,c])=>[a+.079*c,c-.079*a])])
 }
 polygons.forEach(([lo,hi,p],i)=>{
  const xs=p.map(v=>v[0]),zs=p.map(v=>v[1])
  for(let x=Math.floor(Math.min(...xs)/20);x<=Math.floor(Math.max(...xs)/20);x++)
   for(let z=Math.floor(Math.min(...zs)/20);z<=Math.floor(Math.max(...zs)/20);z++){
    const k=key(x,z);if(!grid.has(k))grid.set(k,[])
    grid.get(k).push(i)
   }
 })
 function punto(m,lateral=0,altura=14){
  finite(m,lateral,altura)
  const t=clamp(m/d.length,0,1),p=path.getPoint(t),v=path.getTangent(t)
  const a=Math.atan2(v.z,v.x)
  return {x:p.x-Math.sin(a)*lateral,y:p.y+altura,z:p.z+Math.cos(a)*lateral,rumbo:a,metros:t*d.length}
 }
 // A vertical cylinder centred on p. No ground or dynamic bodies.
 function choque({x,y,z},radio=1.2,semialto=.85){
  finite(x,y,z,radio,semialto)
  if(radio<0||semialto<0)throw RangeError('Dimensiones negativas')
  if(x-radio<minX||x+radio>maxX||z-radio<minZ||z+radio>maxZ)return 'limite'
  for(let u=Math.floor((x-radio)/20);u<=Math.floor((x+radio)/20);u++)
   for(let v=Math.floor((z-radio)/20);v<=Math.floor((z+radio)/20);v++)
    for(const id of grid.get(key(u,v))||[]){
     const [lo,hi,q]=polygons[id]
     if(y+semialto<lo||y-semialto>hi)continue
     let inside=false
     for(let i=0,j=q.length-1;i<q.length;j=i++){
      const [a,b]=q[i],[c,e]=q[j],dx=c-a,dz=e-b
      if((b>z)!=(e>z)&&x<a+(z-b)*dx/dz)inside=!inside
      const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1)
      if((x-a-dx*t)**2+(z-b-dz*t)**2<=radio*radio)return 'obstaculo'
     }
     if(inside)return 'obstaculo'
    }
  return null
 }
 function barrido(a,b,radio=1.2,semialto=.85){
  finite(a.x,a.y,a.z,b.x,b.y,b.z)
  const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)/.25))
  if(n>20000)throw RangeError('Dividí el recorrido en tramos más cortos')
  for(let i=0;i<=n;i++){
   const t=i/n,p={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t}
   const motivo=choque(p,radio,semialto)
   if(motivo)return {motivo,t,...p}
  }
  return null
 }
 let cars,t=0
 const campo=climate(d.length,d.traj)
 function reiniciar(opts=config){
  config={seed:2115,mode:'dynamic',rain:false,...opts}
  if(!['manual','dynamic','random'].includes(config.mode)||!Number.isInteger(config.seed))throw Error('Configuración de clima inválida')
  campo.reset(config);cars=flow(d);t=0
 }
 reiniciar()
 function avanzar(segundos){
  finite(segundos)
  if(segundos<t||segundos-t>600)throw RangeError('Avanzá en orden, como máximo 600 segundos por paso')
  t=segundos;campo.advance(t)
  const vehiculos=cars.at(t).map((c,i)=>{
   const p=circuit(d,c.position,2.85)
   if(p[3]<-2){
    const k=clamp((Math.abs(p[0]-201)-10)/15,0,1),delta=.87*(1-k*k*(3-2*k))
    p[0]+=Math.sin(p[3])*delta;p[2]-=Math.cos(p[3])*delta
   }
   return {modelo:carModel(i),x:p[0],y:p[1]+.34+.04*Math.sin(t*2+i),z:p[2],rumbo:p[3],velocidad:c.speed}
  })
  for(let i=0;i<17;i++){
   const [x,y,z,rumbo]=circuit(d,20.2*t+(2*(d.length-26+Math.PI*3.5))*i/17+61,3.5)
   vehiculos.push({modelo:'aerotaxi',x,y:y+21.6+.31*Math.sin(t*1.4+i),z,rumbo,velocidad:20.2})
  }
  const cruces=crossings.map(j=>({...j,...lamps(t,j),peatones:[0,1].map(k=>{
   const a=pedestrian(t,j,k),[x,y,z,r]=avenue(d,a.s,a.side)
   return {...a,x,y,z,rumbo:r+a.heading}
  })}))
  return {segundos,vehiculos,cruces}
 }
 function clima({x,z}){finite(x,z);return {lluvia:campo.sample(x,z),humedad:campo.humidityAt(x,z),nubes:campo.sample(x,z,1)}}
 return {longitud:d.length,punto,choque,barrido,reiniciar,avanzar,clima}
}
