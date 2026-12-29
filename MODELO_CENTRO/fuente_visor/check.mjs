// Geometry and corridor regression checks. No browser or GPU is needed.
import * as T from 'three'
import {buildFuture,free} from './futuro.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
let data=JSON.parse(readFileSync('fuente_visor/dsF.json'))
const dummy=new Proxy({createLinearGradient(){return {addColorStop(){}}},createImageData(){return {data:new Uint8ClampedArray(2048*2048*4)}}},{get:(t,k)=>k in t?t[k]:()=>{}})
globalThis.document={createElement:()=>({getContext:()=>dummy})}
let scene=new T.Scene(),stage={insertBefore(){},children:[]}
let model=buildFuture(scene,data,{children:[]},stage)
console.log(model.features)
let errors=0,n=0
function check(){
 model.root.updateMatrixWorld(true)
 model.root.traverse(o=>{
 if(!o.isMesh)return
 const g=o.geometry,arr=g.attributes.position
 assert(g.attributes.color.count===arr.count)
 if(g.attributes.uv)assert(g.attributes.uv.count===arr.count)
 let positions=[]
 for(let j=0;j<arr.count;j++){
  let p=new T.Vector3().fromBufferAttribute(arr,j).applyMatrix4(o.matrixWorld)
  assert(Number.isFinite(p.x+p.y+p.z))
  positions.push([(p.x-.079*p.z)/1.006241,(p.z+.079*p.x)/1.006241])
 }
 const faces=g.index.array
 for(let j=0;j<faces.length;j+=3){
  let v=[0,1,2].map(i=>positions[faces[i+j]]),x=v.map(p=>p[0]),z=v.map(p=>p[1])
  let l=Math.min(...x),r=Math.max(...x),a=Math.min(...z),b=Math.max(...z)
  if(!free((l+r)/2,(a+b)/2,(r-l)/2,(b-a)/2)){
   if(errors++<4)console.log('reserved area',l,r,a,b)
  }
  n++
 }
 })
}
model.tick(0);check()
let screenUV=[],proj=[]
model.root.traverse(o=>{if(o.geometry?.attributes.uv)screenUV.push([o.geometry.attributes.uv,o.geometry.attributes.uv.version]);if(o.rotation?.y)proj.push(o.rotation.y)})
model.tick(5);check()
assert(screenUV.some(([attr,v])=>attr.version>v))
assert.equal(errors,0)
let route=new T.CatmullRomCurve3(data.traj.map(v=>new T.Vector3(...v))),samples=0
for(let i=0;i<=2176;i++){
 let p=route.getPoint(i/2176)
 for(let y of [...Array.from({length:23},(_,j)=>8+j),45]){
  assert(!model.solidAt(p.x,p.z,p.y+y),'trayecto '+[i,p.x,p.z,y])
  samples++
 }
}
console.log('triangles per frame (without road)',n/2,'new volume clearance tests',samples)
model.root.visible=false
assert(!model.solidAt(0,0,0))

import {cityLife,circuit} from './ciudad.js'
import {allowance} from './presupuesto.js'
model.root.visible=true
const life=cityLife(model.root,data,()=>0,()=>false)
let maxT=0
for(let i=0;i<=2176;i++){
 const p=circuit(data,i,3.5)
 for(const h of [20.9,22,24])assert(!model.solidAt(p[0],p[2],p[1]+h),'taxi '+p)
}
const cam=new T.PerspectiveCamera(80,1.67,.1,5000)
cam.position.set(165,6,-13);cam.lookAt(220,12,-18)
for(let t=0;t<33;t+=.4){
 const {triangles,drawn}=life.tick(t,cam,{rain:t%2>1})
 assert(drawn>1&&triangles<=16600)
 assert(life.mesh.geometry.attributes.position.array.slice(0,triangles*9).every(Number.isFinite))
 maxT=Math.max(maxT,triangles)
}
assert(life.tick(4,cam,{people:false,traffic:false}).triangles===0)
console.log('peak animated triangles in street test',maxT,'mobile remaining before terrain',allowance(true,false,[model.root]))

// Check the near edges of the corridor as well as its centre.
let edgeTests=0
for(let i=0;i<=2176;i++){
 const t=i/2176,p=route.getPoint(t),v=route.getTangent(t)
 for(const offset of [-5.75,-3,3,5.75]){
  for(let h=8;h<=30;h++){
   assert(!model.solidAt(p.x-v.z*offset,p.z+v.x*offset,p.y+h),'lateral '+[i,offset,h])
   edgeTests++
  }
 }
}
console.log('lateral samples',edgeTests)
const rendererCaps=allowance(true,false,[model.root])
assert.equal(rendererCaps.triangles,250000-n/2-16600)
assert.equal(allowance(false,false,[model.root]).triangles,rendererCaps.triangles+350000)
assert.equal(allowance(true,true,[model.root]).triangles,rendererCaps.triangles-32000)
for(const dir of [-1,1]){
 for(let i=0;i<=1088;i+=8){
  const p=route.getPoint(i/1088),v=route.getTangent(i/1088).multiplyScalar(dir)
  cam.position.copy(p).addScaledVector(v,-8.45);cam.position.y+=16.36
  cam.lookAt(p.x+v.x*7,p.y+13.48,p.z+v.z*7)
  const state=life.tick(i/20,cam,{rain:true,rider:[p.x,p.y+13.14,p.z,Math.atan2(v.z,v.x),.17]})
  assert(state.drawn>=1&&state.triangles<=16600)
  maxT=Math.max(maxT,state.triangles)
 }
}
console.log('peak batch with taxi and rain',maxT)

// The approach from Fabini must stay clear of the skyline and its colliders.
const libertador=[[421.61,-141.89],[462.11,-226.16],[471.05,-247.35],[505.12,-338.36]]
for(let j=1;j<libertador.length;j++){
 const [x,z]=libertador[j-1],dx=libertador[j][0]-x,dz=libertador[j][1]-z
 for(let k=0;k<=100;k++)for(const lateral of [-4,0,4]){
  const X=x+dx*k/100+lateral,Z=z+dz*k/100
  const eye=data.floor[Math.round((X+360)/4)+421*Math.round((Z+360)/4)]*.01+1.85
  assert(!model.solidAt(X,Z,eye),'Obstrucción sobre Libertador en '+[X,Z])
 }
}
