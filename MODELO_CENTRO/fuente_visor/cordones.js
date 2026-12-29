import * as T from 'three'
import {crossings} from './transito.js'
import {avenue} from './ciudad.js'

// Same triangle split and stride as the visible terrain, including the mobile mesh.
export function relief(p,step){
 const side=209,scale=10*step,x0=p[0],z0=p[2]
 function height(x,z){
  const u=T.MathUtils.clamp((x-x0)/scale,0,208/step-.00001),v=T.MathUtils.clamp((z0-z)/scale,0,134/step-.00001)
  const i=(Math.floor(u)+side*Math.floor(v))*3*step+1,a=u%1,b=v%1,k=3*step
  return a+b<=1?p[i]*(1-a-b)+p[i+k]*a+p[i+k*side]*b:p[i+k*(1+side)]*(a+b-1)+p[i+k]*(1-b)+p[i+k*side]*(1-a)
 }
 return {height,x0,z0,scale}
}
// Split a polygon along a planar cut. Two-point segments use the same cuts as the deck.
function split(all,fn){
 const out=[]
 for(const poly of all){
  const ds=poly.map(fn)
  if(Math.min(...ds)>-1e-6||Math.max(...ds)<1e-6){out.push(poly);continue}
  const left=[],right=[]
  for(let i=0;i<poly.length;i++){
   const j=(i+1)%poly.length,a=poly[i],b=poly[j],d=ds[i],e=ds[j]
   if(d<=0)left.push(a)
   if(d>=0)right.push(a)
   if(d*e<0&&(poly.length>2||i===0)){
    const t=d/(d-e),v=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
    left.push(v);right.push(v)
   }
  }
  out.push(left,right)
 }
 return out
}
export function pavement(d,ground,root){
 const {height,x0,z0,scale}=ground.userData.relief
 const source=ground.children.find(m=>m.userData.aceras)
 const ramps=crossings.map(j=>{
  const [x,,z,a]=avenue(d,j.s),u=Math.cos(a),v=Math.sin(a)
  return {x,z,s:p=>(p[0]-x)*u+(p[1]-z)*v,b:p=>(p[1]-z)*u-(p[0]-x)*v,w:j.edge}
 })
 function rise(x,z){
  for(const r of ramps){
   if(Math.abs(x-r.x)>5||Math.abs(z-r.z)>13)continue
   const p=[x,z],b=Math.abs(r.b(p))
   if(b<r.w+1.8)return .02+.08*T.MathUtils.clamp(Math.max((Math.abs(r.s(p))-1.12)/.77,(b-r.w-.28)/1.35),0,1)
  }
  return .10
 }
 // Each road marking in the reference GLB is a box with its upper face first.
 // Use just that face on the future road, leaving space for the new zebra stripes.
 const oldPaint=ground.children.find(m=>m.userData.marks)
 if(oldPaint){
  const src=oldPaint.geometry.attributes,pts=[],colors=[]
  for(let i=0;i<src.position.count;i+=36){
   const mid=[0,0]
   for(let j=i;j<i+6;j++){mid[0]+=src.position.getX(j)/6;mid[1]+=src.position.getZ(j)/6}
   if(ramps.some(r=>Math.abs(r.s(mid))<4.65&&Math.abs(r.b(mid))<10))continue
   for(let j=i;j<i+6;j++){
    const x=src.position.getX(j),z=src.position.getZ(j)
    pts.push(x,height(x,z)+.014,z);colors.push(...src.color.array.subarray(3*j,3*j+3))
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  g.computeVertexNormals()
  const paint=new T.Mesh(g,oldPaint.material)
  paint.name='Marcas 2127';root.add(paint)
 }
 const tiles=new Map(),grid=new Map(),a=source.geometry.attributes.position.array
 const key=(x,z)=>Math.floor(x/22)+Math.floor(z/22)*256
 for(let i=0;i<a.length;i+=9){
  const pts=[[a[i],a[i+2]],[a[i+3],a[i+5]],[a[i+6],a[i+8]]], [p,q,r]=pts
  const x=(p[0]+q[0]+r[0])/3,z=(p[1]+q[1]+r[1])/3
  if(x< -480||x>1480||z< -490||z>430)continue
  const id=Math.floor(x/135)+64*Math.floor(z/135)
  if(!tiles.has(id))tiles.set(id,{polys:[],box:new T.Box3(),id})
  const tile=tiles.get(id)
  let shape=pts
  // Extrusion uses two wall triangles per edge. Keep only the ordered top pair.
  if(p[0]===r[0]&&p[1]===r[1])shape=[r,q]
  else if(q[0]===r[0]&&q[1]===r[1]||p[0]===q[0]&&p[1]===q[1])continue
  else{
   const dx=q[0]-p[0],dz=q[1]-p[1],ex=r[0]-p[0],ez=r[1]-p[1],det=dx*ez-dz*ex
   if(Math.abs(det)<1e-6)continue
   const tri=[p[0],p[1],dx,dz,ex,ez,det]
   for(let b=Math.floor(Math.min(p[1],q[1],r[1])/22);b<=Math.floor(Math.max(p[1],q[1],r[1])/22);b++)
    for(let j=Math.floor(Math.min(p[0],q[0],r[0])/22);j<=Math.floor(Math.max(p[0],q[0],r[0])/22);j++){
     const k=j+b*256;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(tri)
    }
  }
  tile.polys.push(shape)
  for(const [X,Z] of shape)tile.box.expandByPoint(new T.Vector3(X,height(X,Z),Z))
 }
 function paved(x,z){
  for(const [a,b,u,v,m,n,den] of grid.get(key(x,z))||[]){
   const p=((x-a)*n-(z-b)*m)/den,q=((z-b)*u-(x-a)*v)/den
   if(p>=-1e-5&&q>=-1e-5&&p+q<=1.00001)return true
  }
  return false
 }
 const surface=(x,z)=>height(x,z)+(paved(x,z)?rise(x,z):0)
 function cuts(poly){
  const xx=poly.map(p=>p[0]),zz=poly.map(p=>p[1])
  const x=Math.min(...xx),X=Math.max(...xx),z=Math.min(...zz),Z=Math.max(...zz)
  let parts=[poly]
  for(const r of ramps){
   if(r.x+4<x||r.x-4>X||r.z+12<z||r.z-12>Z)continue
   for(const k of [-1.89,-1.12,1.12,1.89])parts=split(parts,p=>r.s(p)-k)
   for(const k of [-r.w-1.63,-r.w-.28,r.w+.28,r.w+1.63])parts=split(parts,p=>r.b(p)-k)
  }
  for(const [lo,hi,base,fn] of [[x,X,x0,p=>p[0]],[z,Z,z0,p=>p[1]],[x-Z,X-z,x0-z0,p=>p[0]-p[1]]]){
   for(let k=base+scale*Math.ceil((lo-base)/scale);k<hi;k+=scale)parts=split(parts,p=>fn(p)-k)
  }
  return parts
 }
 const mat=source.material;mat.side=T.DoubleSide
 function build(tile,fine){
  const pos=[],col=[]
  const tri=(a,b,c,t)=>{pos.push(...a,...b,...c);col.push(...t,...t,...t)}
  const quad=(a,b,c,d,t)=>{tri(a,b,c,t);tri(a,c,d,t)}
  const top=([x,z],offset=0)=>[x,height(x,z)+rise(x,z)+offset,z]
  for(const shape of tile.polys){
   const edge=shape.length===2
   const pieces=fine?cuts(shape):[shape]
   if(!edge){
    for(const f of pieces)for(let i=2;i<f.length;i++)tri(top(f[0]),top(f[i-1]),top(f[i]),[96,102,102])
    continue
   }
   const [p,q]=shape,dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz)
   if(len<.001)continue
   const u=dx/len,v=dz/len
   const sign=paved((p[0]+q[0])/2-v*.12,(p[1]+q[1])/2+u*.12)?1:-1
   const inward=([x,z],s)=>[x-v*s*sign,z+u*s*sign]
   const base=([x,z])=>[x,height(x,z)-.055,z]
   for(const [A,B] of pieces){
    const a=top(A),b=top(B)
    quad(base(A),base(B),b,a,[54,59,62])
    if(!fine)continue
    const cap=([x,z],s)=>top(inward([x,z],s),.005)
    quad(cap(A,0),cap(B,0),cap(B,.21),cap(A,.21),[168,164,148])
    quad(cap(A,.21),cap(B,.21),cap(B,.235),cap(A,.235),[45,50,54])
    quad(cap(A,.24),cap(B,.24),cap(B,.88),cap(A,.88),Math.abs(p[0])%3<1.5?[115,109,99]:[88,98,109])
    const m=Math.floor(Math.hypot(B[0]-A[0],B[1]-A[1])/1.45)
    for(let j=1;j<=m;j++){
     const t=j/(m+1),a=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],b=[a[0]+u*.024,a[1]+v*.024]
     const joint=(p,s)=>top(inward(p,s),.009)
     quad(joint(a,0),joint(b,0),joint(b,.88),joint(a,.88),[58,62,63])
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Uint8BufferAttribute(col,3,true))
  g.computeVertexNormals();g.computeBoundingSphere()
  const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;mesh.visible=false;mesh.name='Veredas '+tile.id
  root.add(mesh);return mesh
 }
 const records=[...tiles.values()]
 function update(cam,planes,low,eco){
  source.visible=!root.visible
  if(oldPaint)oldPaint.visible=!root.visible
  const queue=[]
  for(const t of records){
   if(t.fine)t.fine.visible=false
   if(t.far)t.far.visible=false
   if(t.fine&&t.box.distanceToPoint(cam.position)>360){
    root.remove(t.fine);t.fine.geometry.dispose();t.fine=null
   }
   if(!root.visible||!planes.intersectsBox(t.box))continue
   t.dist=t.box.distanceToPoint(cam.position)
   if(t.dist<(low?480:830))queue.push(t)
  }
  let left=eco?34000:low?46000:95000,calls=low?16:30
  for(const t of queue.sort((a,b)=>a.dist-b.dist)){
   if(!calls||left<100)break
   const detailed=t.dist<(eco?60:low?96:145)
   let m=detailed?(t.fine??=build(t,true)):(t.far??=build(t,false))
   if(m.geometry.attributes.position.count/3>left)m=t.far??=build(t,false)
   const cost=m.geometry.attributes.position.count/3
   if(cost>left)continue
   m.visible=true;left-=cost;calls--
  }
 }
 return {paved,surface,height,rise,update,records}
}
