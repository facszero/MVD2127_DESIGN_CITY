import * as T from 'three'
import streets from './tramos.json'
import {frontage} from './libertador.js'

// Fixed layouts, indexed in world space. Only visible nearby cells allocate GPU buffers.
const cellSize=36
const key=(x,z)=>Math.floor(x/cellSize)+128*Math.floor(z/cellSize)
export function districts(d,floor){
 const cells=new Map(),collisions=new Map(),faces=[]
 for(const row of streets){
  const [id,edge,zone,,units]=row,[,top,pts]=d.walls[id]
  const [x,z]=pts[(edge+1)%pts.length],[X,Z]=pts[edge]
  const L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L
  const group=key((x+X)/2,(z+Z)/2)*4+zone
  if(!cells.has(group))cells.set(group,{zone,rows:[],box:new T.Box3(),last:0,meshes:null})
  const cell=cells.get(group)
  cell.rows.push(row)
  cell.box.expandByPoint(new T.Vector3(x,floor(x,z)-1,z))
  cell.box.expandByPoint(new T.Vector3(X,floor(X,Z)-1,Z))
  cell.box.max.y=Math.max(cell.box.max.y,top+5)
  const segment=[x,z,dx,dz,L,top,zone]
  for(let a=Math.floor((Math.min(x,X)-1)/cellSize);a<=Math.floor((Math.max(x,X)+1)/cellSize);a++)
   for(let b=Math.floor((Math.min(z,Z)-1)/cellSize);b<=Math.floor((Math.max(z,Z)+1)/cellSize);b++){
    const k=a+128*b
    if(!collisions.has(k))collisions.set(k,[])
    collisions.get(k).push(segment)
   }
  const span=L/units.length
  for(let i=0;i<units.length;i++){
   const u=(i+.5)*span,a=x+u*dx-.51*dz,b=z+u*dz+.51*dx
   faces.push({shop:units[i],position:[a,floor(a,b)+.17,b],dx,dz,L:span})
  }
 }
 for(const cell of cells.values())cell.box.expandByScalar(2.5)
 function solid(x,z,h,visible){
  const candidates=collisions.get(key(x,z))
  if(!candidates)return false
  return candidates.some(([a,b,u,v,len,top,zone])=>{
   if(h>top+1.55||!visible[zone].visible)return false
   const s=Math.min(len,Math.max(0,(x-a)*u+(z-b)*v))
   return (x-a-s*u)**2+(z-b-s*v)**2<.86
  })
 }
 function install(parent,material){
  const cached=new Set()
  let turn=0
  function load(cell){
   const {batches}=frontage(d,floor,cell.rows)
   cell.meshes=[]
   for(const batch of batches.values()){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(batch.v,3))
    g.setAttribute('color',new T.Uint8BufferAttribute(batch.c,3,true))
    g.setAttribute('uv',new T.Float32BufferAttribute(batch.u,2))
    g.setIndex(batch.ix);g.computeBoundingBox();g.computeBoundingSphere()
    const mesh=new T.Mesh(g,material)
    mesh.visible=false;mesh.name=cell.rows[0][7]+(batch.near?' · detalles':' · fachadas')
    parent.add(mesh);cell.meshes.push({mesh,near:batch.near,cost:batch.ix.length/3})
   }
   cached.add(cell)
  }
  return (cam,planes,low,eco,layers)=>{
   turn++
   for(const c of cached)for(const {mesh} of c.meshes)mesh.visible=false
   const queue=[],limit=eco?102:low?134:190,close=eco?38:low?59:84
   let calls=eco?23:low?33:49,remaining=eco?18500:low?31000:61000,active=false
   if(parent.visible)for(const cell of cells.values()){
    if(!layers[cell.zone].visible||!planes.intersectsBox(cell.box))continue
    const dist=cell.box.distanceToPoint(cam.position)
    if(dist>limit)continue
    queue.push({cell,dist})
   }
   queue.sort((a,b)=>a.dist-b.dist)
   // First paint the complete block; add railings, canopies and equipment at close range.
   const extras=[]
   function take({mesh,cost}){
    if(calls<=0||remaining<cost)return false
    calls--;remaining-=cost;mesh.visible=true;active=true
    return true
   }
   for(const {cell,dist} of queue){
    if(remaining<200||calls<1)break
    if(!cell.meshes)load(cell)
    cell.last=turn
    const core=cell.meshes.find(b=>!b.near)
    if(!take(core))continue
    if(dist<close)for(const m of cell.meshes)if(m.near){
     if(dist<25)take(m)
     else extras.push(m)
    }
   }
   for(const m of extras)take(m)
   const maxCache=low?46:76
   if(cached.size>maxCache){
    const expired=Array.from(cached).filter(c=>!c.meshes.some(m=>m.mesh.visible)).sort((a,b)=>a.last-b.last)
    for(const c of expired){
     if(cached.size<=maxCache)break
     for(const {mesh} of c.meshes){parent.remove(mesh);mesh.geometry.dispose()}
     c.meshes=null;cached.delete(c)
    }
   }
   return active
  }
 }
 return {install,faces,cells,solid}
}
