import {stops} from './paseos.js'
import {deformed,shuttle} from './movimiento.js'
import * as T from 'three'
import {cast,files} from './reparto.js'
import {cityLife,avenue} from './ciudad.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const d=JSON.parse(readFileSync('fuente_visor/dsF.json'))
globalThis.self=globalThis
globalThis.ProgressEvent=class{}
globalThis.createImageBitmap=async blob=>{assert(blob.size>0);return {width:512,height:512}}
const original=globalThis.fetch
globalThis.fetch=async req=>{
 const url=req.url||req
 if(url.startsWith('blob:'))return original(req)
 const bytes=readFileSync('dist/'+new URL(url).pathname.slice(1))
 return new Response(bytes,{status:200})
}
T.DefaultLoadingManager.setURLModifier(url=>url.startsWith('./modelos/')?'https://localhost/'+url.slice(2):url)
// Full trip in both directions including deceleration, dwell, pivot and restart.
const seq=Array.from({length:2401},(_,i)=>shuttle(i/100,7,1.32,1.65))
assert(seq.some(p=>p.walk===0&&p.pivot===0&&p.along===7))
assert(seq.some(p=>p.pivot===1&&Math.abs(p.heading-Math.PI/2)<.04))
assert(seq.some(p=>p.back&&p.walk===1&&p.along<3))
for(const [i,p] of seq.entries()){
 assert(p.along>=0&&p.along<=7&&p.walk+p.pivot<=1)
 if(i){
  assert(Math.abs(p.along-seq[i-1].along)<.01321)
  assert(Math.cos(p.heading-seq[i-1].heading)>.998)
 }
}
let observed=new Set()
for(const [mobile,cpu] of [[true,false],[false,true],[false,false]]){
 const root=new T.Group(),floor=(x,z)=>0
 let done
 const loaded=new Promise(resolve=>done=resolve)
 const actors=cast(root,d,floor,()=>{},mobile,cpu,(count,pending,errors)=>{
  if(!pending)done([count,errors])
 })
 actors.begin(false,true)
 for(const name in files)actors.show(name,[0,0,0,0],2)
 const [total,errors]=await loaded
 assert.deepEqual(errors,[]);assert.equal(total,18)
 for(const name of ['cy7x','centinela','sombrero','viajera','n7','neon','shadow','inventor','ironclad']){
  function pose(meters,dist){
   actors.begin(false,true,0,false)
   assert(actors.show(name,[0,0,0,0],dist,{meters,walk:1}))
   let mesh
   root.traverseVisible(m=>{if(m.isSkinnedMesh)mesh=m})
   assert.equal(mesh.skeleton.bones.length,16)
   const position=deformed(mesh,mesh.geometry.attributes.position.array).slice()
   assert(position.every(Number.isFinite))
   const x=key=>mesh.skeleton.bones.find(b=>b.name===key).matrixWorld.elements[12]
   return {position,hands:x('RightHand')-x('LeftHand'),feet:x('RightFoot')-x('LeftFoot')}
  }
  for(const dist of [2,9,44]){
   const a=pose(0,dist),b=pose(.265,dist)
   assert(a.position.some((v,i)=>Math.abs(v-b.position[i])>.1),name)
   assert((b.hands-a.hands)*(b.feet-a.feet)<-.04,name)
   assert.deepEqual(b,pose(.265,dist))
  }
 }
 for(const name of ['pino','abedul']){
  function crown(t,rain){
   actors.begin(false,true,t,rain)
   assert(actors.show(name,[0,0,0,0],2))
   let m
   root.traverseVisible(o=>{if(o.name===name)m=o})
   const a=m.geometry.attributes.position.array,b=deformed(m,a)
   let delta=0
   for(let i=0;i<a.length;i+=3){
    if(a[i+1]<.4)assert.equal(b[i],a[i])
    delta=Math.max(delta,Math.abs(b[i]-a[i]))
   }
   return delta
  }
  assert.equal(crown(0,true),crown(0,true))
  assert(crown(0,true)>crown(0,false))
  assert.notEqual(crown(0,true),crown(1,true))
 }
 const life=cityLife(root,d,floor,()=>false)
 for(const eco of [true,false]){
  const bounds=actors.budget(eco)
  let peak=0,calls=0
  for(const aspect of [.46,1.87]){
   const cam=new T.PerspectiveCamera(77,aspect,.1,5000)
   const views=[[[193,5,-26],[201,5,-22]],[[380,36,-57],[374,35,-62]],[[389,11,-41],[385,12,-57]]]
   for(const [label,eye,target] of stops(d,floor))views.push([eye,target])
   for(let j=0;j<110;j++){
    const p=avenue(d,j*9.8)
    views.push([[p[0],p[1]+(j%2?3.5:16),p[2]],[p[0]+43,p[1]+7,p[2]-3]])
   }
   for(const [index,[eye,target]] of views.entries()){
    cam.position.fromArray(eye);cam.lookAt(...target)
    const activity=life.tick(index*1.11,cam,{detail:actors,night:index%3!==0,rain:true,eco})
    assert(activity.triangles<=16600)
    let n=0,k=0
    root.traverseVisible(m=>{
     if(!m.userData.imported)return
     if(!m.userData.contact)observed.add(m.name)
     const g=m.geometry
     assert.equal(g.attributes.position.count,g.attributes.uv.count)
     n+=Math.min(g.drawRange.count,g.index?.count??g.attributes.position.count)/3;k++
    })
    assert(n<=bounds.triangles&&k<=bounds.calls)
    peak=Math.max(peak,n);calls=Math.max(calls,k)
   }
   life.tick(5,cam,{traffic:false,people:false,parks:false,detail:actors})
   assert.equal(actors.info().calls,0)
  }
  console.log({mobile,cpu,eco,peak,calls})
 }
}
assert.deepEqual([...observed].sort(),Object.keys(files).sort())
console.log('Models verified',observed.size)
