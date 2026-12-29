// Run from the repository root with node fuente_visor/check-veredas.mjs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const d=JSON.parse(readFileSync('fuente_visor/dsF.json'))
const packed=gunzipSync(readFileSync('fuente_visor/streamF.gz'))
const glb=readFileSync('centro_terreno_calles.glb')
const size=glb.readUInt32LE(12), doc=JSON.parse(glb.subarray(20,20+size))
function read(i,dim){
 const a=doc.accessors[i],view=doc.bufferViews[a.bufferView]
 const C={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
 return new C(glb.buffer,glb.byteOffset+28+size+(view.byteOffset||0)+(a.byteOffset||0),a.count*dim)
}
const surfaces=[]
for(const mesh of doc.meshes){
 if(!/aceras|espacios/.test(mesh.name))continue
 const p=mesh.primitives[0],v=read(p.attributes.POSITION,3),f=read(p.indices,1)
 for(let i=0;i<f.length;i+=3){
  const a=3*f[i],b=3*f[i+1],c=3*f[i+2],x=v[a],z=v[a+2]
  const dx=v[b]-x,dz=v[b+2]-z,ex=v[c]-x,ez=v[c+2]-z,det=dx*ez-dz*ex
  if(Math.abs(det)>1e-6)surfaces.push([x,z,dx,dz,ex,ez,det])
 }
}
function paved(X,Z){
 return surfaces.some(([x,z,dx,dz,ex,ez,det])=>{
  const p=((X-x)*ez-(Z-z)*ex)/det,q=(dx*(Z-z)-dz*(X-x))/det
  return Math.min(p,q,1-p-q)>=-1e-6
 })
}
function floor(x,z){
 const u=(x+360)/4,v=(z+360)/4,i=Math.floor(u)+421*Math.floor(v),g=d.floor
 const row=j=>g[j]*(1-u%1)+g[j+1]*(u%1)
 return (row(i)*(1-v%1)+row(i+421)*(v%1))*.01+.17
}
const trees=[],counts=[0,0]
for(const [zone,key,lod,n,,lo,span,start] of d.meta){
 if(zone>2&&zone!==7)continue
 const xyz=(i,k)=>lo[k]+packed.readUInt16LE(start+6*i+2*k)*span[k]/65535
 for(let i=0;i<n;i++){
  if(zone===7){
   const j=start+10*n+3*i
   if(packed[j]!==49||packed[j+1]!==31||packed[j+2]!==15)continue
   let x=0,z=0
   for(let k=i;k<i+24;k++){x+=xyz(k,0);z+=xyz(k,2)}
   trees.push([x/24,z/24,key]);i+=23
   continue
  }
  const j=start+6*n+4*i,t=Math.floor(packed.readUInt16LE(j)*8/65535)+8*Math.floor(packed.readUInt16LE(j+2)*8/65535)
  if(!(t>=8&&t<=25||[31,42,49,54].includes(t)))continue
  const x=xyz(i,0),z=xyz(i,2)
  if(x< -338||x>1300||z< -339||z>266)continue
  assert(xyz(i,1)>floor(x,z)+.065,'Vidrio bajo rasante en '+[zone,key,lod,i,x,z])
  counts[lod]++
 }
}
assert(counts.every(n=>n>40000))
assert.equal(trees.filter(t=>t[2]==='libertador').length,60)
const segments=JSON.parse(readFileSync('fuente_visor/tramos.json')).map(([id,e])=>{
 const q=d.walls[id][2],[a,b]=q[e],[x,z]=q[(e+1)%q.length]
 return [a,b,x-a,z-b]
})
function clearance(x,z){
 let nearest=Infinity
 for(const [a,b,u,v] of segments){
  const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  nearest=Math.min(nearest,Math.hypot(x-a-t*u,z-b-t*v))
 }
 assert(nearest>1.02,'Tronco en fachada '+[x,z,nearest])
}
for(const [x,z,name] of trees){
 clearance(x,z)
 for(const [dx,dz] of [[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]])assert(paved(x+dx,z+dz),'Tronco en calzada '+[name,x,z])
 assert(d.walls.some(([, ,q])=>q.length===4&&q.every(([a,b])=>Math.hypot(a-x,b-z)<.32)),'Colisión de árbol desplazada')
}
for(const [s,b] of JSON.parse(readFileSync('fuente_visor/arboles.json'))){
 const t=s/d.length*(d.traj.length-1),i=Math.floor(t),[x,,z]=d.traj[i],dx=d.traj[i+1][0]-x,dz=d.traj[i+1][2]-z
 const r=b/Math.hypot(dx,dz)
 clearance(x+dx*(t-i)-r*dz,z+dz*(t-i)+r*dx)
 assert(paved(x+dx*(t-i)-r*dz,z+dz*(t-i)+r*dx),'Árbol importado fuera de la vereda')
}
console.log({troncos:trees.length,verticesDeVentana:counts})
// New short walks and kerbside parking. Test against the terrain triangles.
const paths=JSON.parse(readFileSync('fuente_visor/paseos.json'))
const walls=new Set(JSON.parse(readFileSync('fuente_visor/tramos.json')).map(([id,e])=>id+'/'+e))
let steps=0,vehicles=0
for(const [id,e,actor,half,car,offset,street] of paths){
 assert(walls.has(id+'/'+e))
 const q=d.walls[id][2],[a,b]=q[e],[x,z]=q[(e+1)%q.length],L=Math.hypot(a-x,b-z)
 const u=(a-x)/L,v=(b-z)/L
 const point=(t,r)=>[(x+a)*.5+t*u-r*v,(z+b)*.5+t*v+r*u]
 for(let i=-12;i<=12;i++){
  const [X,Z]=point(i*half/12,1.56)
  assert(paved(X,Z),'Paso fuera de la vereda '+[id,e,street,X,Z])
  assert(trees.every(([s,t])=>Math.hypot(X-s,Z-t)>.72),'Recorrido junto a tronco '+[id,e,street])
  steps++
 }
 if(car){
  vehicles++
  const w=car==='colossus'?2.26:2.46,h=car==='colossus'?1.36:1.29
  for(const s of [-w,0,w])for(const r of [-h,0,h]){
   const [X,Z]=point(s,offset+r)
   assert(!paved(X,Z),'Estacionamiento en vereda '+[id,e,street,X,Z])
  }
 }
}
console.log({walks:paths.length,streets:new Set(paths.map(t=>t[6])).size,steps,vehicles})
