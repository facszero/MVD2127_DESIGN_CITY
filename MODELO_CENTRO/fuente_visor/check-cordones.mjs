import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const d=JSON.parse(readFileSync('fuente_visor/dsF.json'))
const glb=readFileSync('centro_terreno_calles.glb')
const size=glb.readUInt32LE(12), doc=JSON.parse(glb.subarray(20,20+size))
function read(i,dim){
 const a=doc.accessors[i],view=doc.bufferViews[a.bufferView]
 const C={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
 return new C(glb.buffer,glb.byteOffset+28+size+(view.byteOffset||0)+(a.byteOffset||0),a.count*dim)
}
import * as T from 'three'
import {relief,pavement} from './cordones.js'
import {installStreet} from './esquinas.js'
import {avenue} from './ciudad.js'
import {crossings} from './transito.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
for(const step of [2,1]){
 const root=new T.Group(),ground=new T.Group()
 ground.userData.relief=relief(read(doc.meshes[0].primitives[0].attributes.POSITION,3),step)
 for(const i of [1,3]){
  const p=doc.meshes[i].primitives[0],f=read(p.indices,1),v=read(p.attributes.POSITION,3),pos=new Float32Array(f.length*3)
  f.forEach((j,k)=>pos.set(v.subarray(3*j,3*j+3),3*k))
  const g=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(new Uint8Array(pos.length),3,true))
  const m=new T.Mesh(g,new T.MeshStandardMaterial())
  m.userData[i===1?'aceras':'marks']=true;ground.add(m)
 }
 const pav=pavement(d,ground,root),kit=installStreet(d,root,pav,Array.from({length:8},()=>new T.Group()))
 const cam=new T.PerspectiveCamera(66,1.63,.1,1500),planes=new T.Frustum()
 let peak=0,walls=0,slopes=0,full=0
 const checked=new Set()
 function view([label,p,q]){
  cam.position.fromArray(p);cam.lookAt(...q);cam.updateMatrixWorld()
  planes.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  pav.update(cam,planes,step===2,step===2);kit.update(cam,planes,step===2,step===2,true);kit.lights(5)
  let cost=0,closest=Infinity
  for(const tile of pav.records){
   const m=tile.fine?.visible?tile.fine:tile.far?.visible?tile.far:null
   if(!m)continue
   const {position:v,color:c}=m.geometry.attributes
   cost+=v.count/3
   if(m!==tile.fine)continue
   closest=Math.min(closest,tile.box.distanceToPoint(cam.position))
   if(checked.has(tile.id))continue
   checked.add(tile.id)
   assert(v.array.every(Number.isFinite))
   for(let i=0;i<v.count;i+=3)if(c.array[3*i]===54){
    const x=v.getX(i+2),z=v.getZ(i+2),h=v.getY(i+2)-pav.height(x,z)
    assert(Math.abs(h-pav.rise(x,z))<.0001)
    if(h>.0999)full++
    if(h<.0201)slopes++
    walls++
   }
  }
  if(root.visible)assert(closest<=20,label)
  peak=Math.max(peak,cost)
 }
 kit.cameras.forEach(view)
 for(let s=120;s<1040;s+=25)view([s,avenue(d,s,0).slice(0,3),avenue(d,s+20,0).slice(0,3)])
 for(const j of crossings)for(const a of [-.57,.57])for(const k of [-1,1]){
  const [x,,z]=avenue(d,j.s+a,k*(j.edge+.78))
  assert(pav.paved(x,z)&&!kit.solid(x,z,pav.surface(x,z)+1.45),j.north)
 }
 for(const {p:[x,y,z]} of kit.crowd)assert(pav.paved(x,z)&&!kit.solid(x,z,y+1.45))
 for(const {x,z} of kit.hits)assert(pav.paved(x,z))
 console.log({step,peak,walls,full,slopes,furniture:kit.hits.length,people:kit.crowd.length})
 assert(full>500&&slopes>12)
 root.visible=false;view(kit.cameras[0]);assert(ground.children.every(m=>m.visible))
}
