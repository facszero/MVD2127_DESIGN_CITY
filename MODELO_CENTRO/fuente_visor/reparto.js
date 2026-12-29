import {addWalks} from './paseos.js'
import treesAlong from './arboles.json'
import {makeActor,foliage,weather,shuttle} from './movimiento.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {avenue} from './ciudad.js'

// X points forwards. Every GLB has three independent scenes sharing its textures.
export const files={neon:'Neon Patch',shadow:'Neon Shadow',ironclad:'Ironclad',inventor:'Wasteland Inventor',colossus:'Colossus QX',desert:'Desert Tread',omnibus:'Ómnibus',aerotaxi:'Aerotaxi',deportivo:'Deportivo',carguero:'Carguero verde',cohete:'Camión amarillo',sombrero:'Sombrero',viajera:'Viajera',n7:'N7',cy7x:'CY-7X',centinela:'Centinela',pino:'Pino',abedul:'Abedul'}
const trees=new Set(['pino','abedul']), vehicles=new Set(['omnibus','aerotaxi','deportivo','carguero','cohete','colossus','desert'])
export function fixtures(d,floor){
 const spots=[]
 function street(name,s,b,turn,raise=0){
  const p=avenue(d,s,b)
  p[1]=floor(p[0],p[2])+raise;p[3]+=turn
  spots.push({name,p,type:vehicles.has(name)?'traffic':'people'})
 }
 // A stopped bus has its own strip between the traffic lane and the pavement.
 street('omnibus',202.2,-5.72,Math.PI,.27)
 street('sombrero',199.1,-7.58,3.63,.032)
 street('viajera',200.58,-8.65,3.32,.032)
 const pad=(name,x,b,turn)=>spots.push({name,p:[x+.079*b,34.046,b-.079*x,turn-.079],type:'people'})
 pad('centinela',373.9,-29.32,.41)
 pad('cy7x',379.1,-35.35,1.32)
 pad('n7',378.7,-32.78,1.31)
 // Local park coordinates use the normalized avenue basis, unlike the landing pads.
 for(const [name,s,b] of [['pino',384,-31.4],['abedul',390,-20.8],['abedul',403.5,-34.6],['pino',414.5,-25.3],['abedul',433,-32.4],['pino',444,-20],['pino',442,-54],['abedul',433,-66]]){
  let x=(s+.079*b)/1.003116,z=(b-.079*s)/1.003116
  spots.push({name,p:[x,floor(x,z)+.025,z,s*2.43],type:'parks'})
 }
 // The five short routes are independent of the camera and of LOD selection.
 const tracks=[
  [205.7,-7.58,1.27,10.3],[206.3,-8.65,1.23,9.2],
  [378.1,-29.32,1.36,1.05],[374.6,-35.35,1.37,3.1],[378.7,-30.65,1.08,2.95]
 ]
 tracks.forEach(([s,b,speed,offset],i)=>{
  const spot=spots[i+1],start=spot.p.slice(),high=i>=2
  const end=high?[s+.079*b,34.046,b-.079*s]:avenue(d,s,b)
  const dx=end[0]-start[0],dz=end[2]-start[2],length=Math.hypot(dx,dz)
  spot.step=t=>{
   const state=shuttle(t+offset,length,speed,1.8+.12*i)
   const x=start[0]+dx*state.along/length,z=start[2]+dz*state.along/length
   spot.p=[x,high?34.046:floor(x,z)+.038,z,Math.atan2(dz,dx)+state.heading]
   spot.pose=state
  }
 })
 for(const [name,l,r,b,offset] of [['cy7x',211.7,219.6,8.02,11.2],['centinela',212.8,219.6,9.23,9.9]]){
  const spot={name,type:'people',patrol:true}
  spot.step=t=>{
   const state=shuttle(t+offset,r-l,1.38,1.66)
   const p=avenue(d,l+state.along,b);p[1]=floor(p[0],p[2])+.053;p[3]+=state.heading
   spot.pose=state;spot.p=p
  }
  spot.step(0);spots.push(spot)
 }
 for(const [s,b,name] of treesAlong){
  const p=avenue(d,s,b);p[1]=floor(p[0],p[2])-.028;p[3]+=s*1.73
  spots.push({name,p,type:'parks',avenue:true})
 }
 addWalks(spots,d,floor)
 return spots
}
export function cast(root,d,floor,redraw,mobile,cpu,notify){
 const loader=new GLTFLoader(),group=new T.Group(),assets=new Map(),pending=new Set(),failed=new Map()
 const shadows=contactShadows(group,floor)
 const actors=new Map(),waiting=[],pool=[],spots=fixtures(d,floor)
 let clock=0,rain=false,running=0,limit=0,left=0,used=0,cap=0,night=false,eco=false
 group.name='Montevideo 2127 · Modelos';root.add(group)
 function requested(name){
  if(assets.has(name)||pending.has(name)||performance.now()<(failed.get(name)||0))return
  pending.add(name);waiting.push(name);pump()
 }
 function pump(){
  while(waiting.length&&running<2){
   const name=waiting.shift()
   running++
   loader.loadAsync('./modelos/'+name+'.glb').then(gltf=>{
    const levels=gltf.scenes.map(scene=>{
     const m=scene.children.find(o=>o.isMesh),g=m.geometry,mat=m.material
     g.computeBoundingSphere()
     if(cpu){
      const colors=new Uint8Array(g.attributes.position.count*3).fill(255)
      g.setAttribute('color',new T.BufferAttribute(colors,3,true))
     }
     mat.userData.future=mat.userData.imported=true
     mat.map.anisotropy=mobile?2:4
     if(!mat.userData.tinted){
      mat.userData.tinted=true
      mat.userData.originalEmission=!!mat.emissiveMap
      if(!mat.emissiveMap)mat.emissiveMap=mat.map
      if(mobile||cpu){mat.normalMap=null;mat.roughnessMap=null;mat.metalnessMap=null;mat.metalness=.11;mat.roughness=.64}
      else mat.metalness*=.64
     }
     if(trees.has(name))foliage(g,mat)
     return {g,mat,count:g.index.count/3,rig:m.skeleton,clips:gltf.animations,stride:gltf.parser.json.asset.extras?.stride}
    })
    if(levels.length!==3)throw Error('Faltan niveles de detalle')
    assets.set(name,levels);failed.delete(name)
   }).catch(err=>{
    console.warn('No se pudo cargar '+name,err)
    failed.set(name,performance.now()+30000)
   }).finally(()=>{running--;pending.delete(name);notify(assets.size,pending.size,[...failed.keys()]);redraw();pump()})
  }
 }
 function budget(saving){
  return {triangles:saving?24000:cpu?34000:mobile?46000:105000,calls:saving?11:cpu?15:mobile?18:32}
 }
 function begin(saving,dark,time=0,wet=false){
  clock=time;rain=wet
  for(const list of actors.values()){
   list.n=0;for(const actor of list)actor.mesh.visible=false
  }
  for(const spot of spots)spot.step?.(clock)
  shadows.reset();night=dark;eco=saving
  const b=budget(saving)
  left=limit=b.triangles-64;cap=b.calls-1;used=0
  for(const m of pool)if(m)m.visible=false
 }
 function show(name,p,dist,pose=null){
  const tree=trees.has(name),car=vehicles.has(name)
  if(dist>(tree?115:car?135:58)*(eco?.65:1)||used>=cap)return false
  requested(name)
  const levels=assets.get(name)
  if(!levels)return false
  const factor=(tree?.61:car?1:.47)*(eco?.66:mobile||cpu?.9:1.33)
  let level=dist<16*factor?0:dist<48*factor?1:2
  // Keep space for the rest of an approaching group.
  const headroom=dist>=0&&dist<13&&used<3?Math.min(5400,(3-used)*1700):0
  while(level<2&&levels[level].count>left-headroom)level++
  if(levels[level].count>left)return false
  if(level===3)return false
  const {g,mat,count}=levels[level]
  let mesh
  if(levels[0].rig){
   if(!actors.has(name)){const list=[];list.n=0;actors.set(name,list)}
   const list=actors.get(name)
   if(!list[list.n]){
    const actor=makeActor(levels);list.push(actor);group.add(actor.mesh)
   }
   const a=list[list.n++];a.sample(pose,clock);mesh=a.mesh
  }else mesh=pool[used]
  if(!mesh){
   mesh=new T.Mesh(g,mat);mesh.userData.live=mesh.userData.imported=true
   group.add(mesh);pool[used]=mesh
  }
  mesh.geometry=g;mesh.material=mat;mesh.visible=true;mesh.name=name
  if(tree){
   const cached=mesh.userData.leaves??=new Map()
   if(!cached.has(mat)){
    const copy=mat.clone()
    copy.userData.windUniform={value:new T.Vector3()}
    copy.onBeforeCompile=shader=>{
     mat.onBeforeCompile(shader)
     shader.uniforms.breeze=copy.userData.windUniform
    }
    copy.customProgramCacheKey=mat.customProgramCacheKey
    cached.set(mat,copy)
   }
   mesh.material=cached.get(mat)
   weather(mesh,p,clock,rain?.sample?rain.sample(p[0],p[2]):rain)
  }else mesh.userData.wind=null
  mesh.position.fromArray(p)
  mesh.rotation.set(-(p[4]||0),-p[3],0,'YXZ')
  if(mat.userData.originalEmission)mat.emissive.setScalar(night?1.5:.35)
  else mat.emissive.setRGB(...(night?(tree?[.11,.18,.23]:[.46,.49,.63]):[.095,.095,.1]))
  if(tree)mesh.material.emissive.copy(mat.emissive)
  if(dist<34){
   if(!car&&!tree){
    const onPad=p[1]>30&&Math.abs(p[1]-34.046)<.08
    shadows.add(p,.5,.68,onPad?34.053:p[1]+.013,onPad?0:.024)
   }else if((name==='colossus'||name==='desert')&&p[1]-floor(p[0],p[2])<1.8){
    shadows.add(p,3.35,1.82,floor(p[0],p[2])-.075,0,true)
   }else if(name==='aerotaxi'&&Math.abs(p[1]-34.49)<.32&&Math.abs(p[0]-373.47)<.4){
    shadows.add(p,3.45,1.82,34.055,0)
   }else if(name==='omnibus'&&spots[0].p===p)shadows.add(p,5.1,1.78,p[1]-.31,.026)
  }
  left-=count;used++
  return true
 }
 function block(x,z,h,enabled){
  if(!root.visible)return false
  for(const {name,p,type} of spots){
   if(type==='people'||!enabled[type]||!assets.has(name)||h<p[1]-.15||h>p[1]+(type==='traffic'?4.6:type==='parks'?4.1:3.4))continue
   const a=x-p[0],b=z-p[2]
   if(type==='traffic'){
    const c=Math.cos(p[3]),s=Math.sin(p[3])
    const [w,r]=name==='colossus'?[2.47,1.51]:name==='desert'?[2.65,1.47]:[4.48,1.61]
    if(Math.abs(a*c+b*s)<w&&Math.abs(b*c-a*s)<r)return true
   }else if(a*a+b*b<.22)return true
  }
  return false
 }
 async function preload(){
  const names=Object.keys(files)
  names.forEach(requested)
  while(pending.size)await new Promise(done=>setTimeout(done,40))
  return names.filter(n=>!assets.has(n))
 }
 return {show,begin,budget,spots,block,preload,info:()=>({triangles:limit-left,calls:used})}
}
// Contact shadows are integrated in one transparent draw, independently of the sun map.
function contactShadows(root,floor){
 const texels=new Uint8Array(64*64*4)
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  const k=(x+64*y)*4,r=((x-31.5)**2+(y-31.5)**2)/1024
  texels.set([6,10,22,Math.round(169*Math.max(0,1-r)**2)],k)
 }
 const tex=new T.DataTexture(texels,64,64)
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 const g=new T.BufferGeometry(),v=new Float32Array(32*18),uv=new Float32Array(32*12)
 for(let i=0;i<32;i++)uv.set([0,0,1,0,1,1,0,0,1,1,0,1],12*i)
 g.setAttribute('position',new T.BufferAttribute(v,3).setUsage(T.DynamicDrawUsage))
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 g.setAttribute('color',new T.BufferAttribute(new Uint8Array(v.length).fill(255),3,true))
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 mat.userData.future=true
 const m=new T.Mesh(g,mat)
 m.frustumCulled=false;m.userData.live=m.userData.batch=m.userData.imported=m.userData.contact=true;root.add(m)
 let cursor=0
 return {
  reset(){cursor=0;m.visible=false;g.setDrawRange(0,0)},
  add(p,w,h,y,slope,road=false){
   const c=Math.cos(p[3]),s=Math.sin(p[3])
   for(const [a,b] of [[-w,-h],[w,-h],[w,h],[-w,-h],[w,h],[-w,h]]){
    v[cursor++]=p[0]+c*a-s*b;v[cursor++]=y+slope*(c*a-s*b);v[cursor++]=p[2]+s*a+c*b
   }
   if(road)for(let j=cursor-18;j<cursor;j+=3)v[j+1]=floor(v[j],v[j+2])-.075
   g.setDrawRange(0,cursor/3);g.attributes.position.needsUpdate=true;m.visible=true
  }
 }
}
