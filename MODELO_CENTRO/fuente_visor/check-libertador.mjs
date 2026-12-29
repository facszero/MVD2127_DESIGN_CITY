import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {frontage,streetContact,blocks,spillTexture,installLibertador} from './libertador.js'
import {allowance} from './presupuesto.js'
const d=JSON.parse(readFileSync('fuente_visor/dsF.json'))
function floor(x,z){
 const u=(x+360)/4,v=(z+360)/4,i=Math.floor(u)+421*Math.floor(v)
 const row=j=>d.floor[j]*(1-u%1)+d.floor[j+1]*(u%1)
 return (row(i)*(1-v%1)+row(i+421)*(v%1))*.01+.17
}
const layout=frontage(d,floor),{batches,faces}=layout,collision=streetContact(d)
let triangles=0,span=0,minHeight=100
for(const f of faces){
 const {position:[x,y,z],dx,dz,L}=f
 assert(collision(x,z,y+1.68))
 assert(!collision(x-dz*1.4,z+dx*1.4,y+1.68))
 span+=L
 for(let j=0;j<=10;j++){
  const offset=(L-.46)*(j/10-.5)
  const h=y-floor(x+offset*dx,z+offset*dz)
  minHeight=Math.min(h,minHeight)
  assert(h>.09,JSON.stringify(f))
 }
}
for(const m of batches.values()){
 const n=m.v.length/3
 assert(m.v.every(Number.isFinite)&&m.u.every(x=>x>=0&&x<=1))
 assert(m.c.length===3*n&&m.u.length===2*n)
 assert(m.ix.every(i=>i>=0&&i<n))
 triangles+=m.ix.length/3
}
assert(triangles<40000)
assert(batches.size<=8)
const spill=spillTexture(faces)
assert(spill.image.data.some(x=>x>0))
for(let z=-145;z>=-339;z--)for(const l of [-5,0,5])assert(!collision(375-.39*z+l,z,1.68+floor(375-.39*z,z)))
const context=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}})
globalThis.document={createElement:()=>({getContext:()=>context})}
const root=new T.Group(),update=installLibertador(root,d,floor,layout)
const frustum={intersectsBox:()=>true},cam={position:new T.Vector3(477,3,-263)}
for(const mode of [true,false]){
 update(cam,frustum,mode,true,true,true)
 const cost=allowance(true,true,[root])
 assert(cost.triangles>=218000-triangles&&cost.triangles<218000)
 assert(root.children.every(c=>c.material.map?.image.width===2048))
}
cam.position.set(-150,1,0);update(cam,frustum,false,false,true,true)
assert(!root.children.some(m=>m.visible))
console.log({buildings:new Set(blocks.map(r=>r[0])).size,fronts:blocks.length,span,shopWindows:faces.filter(f=>f.shop!==-1).length,entrances:faces.filter(f=>f.shop===-1).length,signs:new Set(faces.filter(f=>f.shop>=0).map(f=>f.name)).size,styles:new Set(blocks.map(r=>r[3])).size,triangles,minHeight})
