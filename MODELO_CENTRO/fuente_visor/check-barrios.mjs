import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {frontage,blocks} from './libertador.js'
import {districts} from './barrios.js'
import {free} from './futuro.js'
import rows from './tramos.json'
const d=JSON.parse(readFileSync('fuente_visor/dsF.json'))
function floor(x,z){
 const u=T.MathUtils.clamp((x+360)/4,0,419.99),v=T.MathUtils.clamp((z+360)/4,0,159.99),i=Math.floor(u)+421*Math.floor(v)
 const row=j=>d.floor[j]*(1-u%1)+d.floor[j+1]*(u%1)
 return (row(i)*(1-v%1)+row(i+421)*(v%1))*.01+.17
}
const area=districts(d,floor),layers=[0,1,2].map(()=>({visible:true}))
const known=new Set(blocks.map(([id,e])=>id+'/'+e)),issues=new Set(),roofs=new Set()
let metres=0,minHeight=100,units=0
for(const r of rows){
 const [id,e,zone,style,shops,kit]=r,key=id+'/'+e
 assert(!known.has(key));known.add(key)
 if(kit){assert(!roofs.has(id));roofs.add(id)}
 const {batches,faces}=frontage(d,floor,[r])
 assert(faces.length===shops.length)
 for(const {position:[x,y,z],dx,dz,L} of faces){
  metres+=L;units++
  assert(area.solid(x,z,y+1.68,layers))
  if(area.solid(x-dz*1.4,z+dx*1.4,y+1.68,layers))issues.add(key+' passage')
  for(let j=0;j<=10;j++){
   const u=(L-.46)*(j/10-.5)
   const h=y-floor(x+u*dx,z+u*dz)
   minHeight=Math.min(h,minHeight)
   if(h<=.08)issues.add(key+' floor')
  }
 }
 for(const m of batches.values()){
  const n=m.v.length/3
  assert(m.v.every(Number.isFinite)&&m.u.every(x=>x>=0&&x<=1))
  assert(m.c.length===3*n&&m.u.length===2*n&&m.ix.every(i=>i>=0&&i<n))
  for(let j=0;j<m.v.length;j+=3){
   const x=m.v[j],z=m.v[j+2]
   if(!free((x-.079*z)/1.006241,(z+.079*x)/1.006241,0,0))issues.add(key+' protected')
  }
 }
}
console.log({issues,fronts:rows.length,buildings:new Set(rows.map(r=>r[0])).size,streets:new Set(rows.map(r=>r[7])).size,metres,minHeight,units,shops:area.faces.filter(f=>f.shop>=0).length,doors:area.faces.filter(f=>f.shop===-1).length,housing:area.faces.filter(f=>f.shop===-2).length,roofs:roofs.size,cells:area.cells.size})
assert.equal(issues.size,0)
const root=new T.Group(),update=area.install(root,new T.MeshBasicMaterial())
const cam=new T.PerspectiveCamera(74,1.66,.1,800),planes=new T.Frustum()
for(const [low,eco,limit,calls] of [[true,true,18500,23],[true,false,31000,33],[false,false,61000,49]]){
 let peak=0,draws=0
 for(const [i,f] of area.faces.entries()){
  if(i%31)continue
  const {position:[x,y,z],dx,dz}=f
  cam.position.set(x-8*dz,y+2,z+8*dx)
  cam.lookAt(x+dx*6,y+4,z+dz*6);cam.updateMatrixWorld()
  planes.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  assert(update(cam,planes,low,eco,layers))
  const visible=root.children.filter(m=>m.visible)
  const count=visible.reduce((n,m)=>n+m.geometry.index.count/3,0)
  assert(visible.length<=calls&&count<=limit&&root.children.length<=(low?92:152))
  assert(visible.some(m=>m.geometry.boundingBox.distanceToPoint(new T.Vector3(x,y,z))<1))
  peak=Math.max(peak,count);draws=Math.max(draws,visible.length)
 }
 console.log({low,eco,peak,draws})
}
for(const l of layers)l.visible=false
assert(!update(cam,planes,true,true,layers))
assert(!root.children.some(m=>m.visible))
