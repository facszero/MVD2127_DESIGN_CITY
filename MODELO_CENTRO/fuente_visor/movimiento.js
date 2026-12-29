import * as T from 'three'
const {sin,cos,PI}=Math
const ease=x=>T.MathUtils.smoothstep(x,0,1)
// Integrate a trapezoidal velocity profile so gait phase is distance-based.
// The two halves match both in position and in heading at the loop boundary.
export function shuttle(time,length,speed=1.32,wait=1.65){
 const ramp=.39,turn=1.16,travel=length/speed+ramp,half=travel+wait+turn
 const t=((time%(2*half))+2*half)%(2*half),back=t>=half,u=t%half
 const v=Math.min(u,travel),r=travel-v
 const d=v<ramp?speed*v*v/(2*ramp):r<ramp?length-speed*r*r/(2*ramp):speed*(v-ramp*.5)
 const f=T.MathUtils.clamp((u-travel-wait)/turn,0,1)
 const walking=ease(Math.min(v,r)/ramp)
 const pivot=ease(Math.min(f,1-f)*6)
 return {along:back?length-d:d,heading:PI*((back?1:0)+ease(f)),meters:d+(back?length:0),
  walk:walking,pivot,turn:f,idle:time,back}
}
export function makeActor(levels){
 const {rig,clips}=levels[0]
 const root=rig.bones[0].clone(true)
 const skeleton=new T.Skeleton(rig.bones.map(b=>root.getObjectByName(b.name)),rig.boneInverses)
 const mixer=new T.AnimationMixer(root)
 const actions=clips.map(clip=>mixer.clipAction(clip).play())
 const mesh=new T.SkinnedMesh(levels[0].g,levels[0].mat)
 mesh.bindMode=T.DetachedBindMode;mesh.bind(skeleton,new T.Matrix4())
 mesh.frustumCulled=false
 mesh.userData.live=mesh.userData.imported=true
 function sample(pose,t){
  const {meters=0,walk=0,pivot=0,turn=0,idle=t}=pose||{}
  const walkTime=(meters/levels[0].stride)%1
  const times=[walkTime,(idle%4.2+4.2)%4.2,turn*1.1]
  const weights=[walk,1-walk-pivot,pivot]
  for(let i=0;i<3;i++){
   actions[i].time=times[i];actions[i].setEffectiveWeight(weights[i])
  }
  mixer.update(0)
  if(pose?.chat){
   const beat=.5+.5*Math.sin(t*2.32+pose.chat)
   root.getObjectByName('Head').rotateY(.13*Math.sin(t*1.5+pose.chat))
   root.getObjectByName('RightArm').rotateZ(.13+beat*.11)
   root.getObjectByName('RightForearm').rotateZ(.16+.57*beat)
  }
  root.updateMatrixWorld(true);skeleton.update()
 }
 return {mesh,sample}
}
// Same inverse bind matrices as WebGL. Used only by the software rasterizer.
export function deformed(mesh,positions){
 const a=mesh.geometry.attributes
 const out=mesh.userData.scratch?.length===positions.length?mesh.userData.scratch:(mesh.userData.scratch=new Float32Array(positions.length))
 if(mesh.isSkinnedMesh){
  const b=mesh.skeleton.boneMatrices,indices=a.skinIndex.array,weights=a.skinWeight.array
  for(let i=0,k=0;i<positions.length;i+=3,k+=4){
   const x=positions[i],y=positions[i+1],z=positions[i+2]
   let u=0,v=0,w=0
   for(let j=k;j<k+4;j++){
    const wt=weights[j];if(!wt)break
    const p=indices[j]*16
    u+=wt*(b[p]*x+b[p+4]*y+b[p+8]*z+b[p+12])
    v+=wt*(b[p+1]*x+b[p+5]*y+b[p+9]*z+b[p+13])
    w+=wt*(b[p+2]*x+b[p+6]*y+b[p+10]*z+b[p+14])
   }
   out[i]=u;out[i+1]=v;out[i+2]=w
  }
 }else{
  const {gust,ripple,across}=mesh.userData.wind,flex=a.flex.array
  for(let i=0,j=0;i<positions.length;i+=3,j+=2){
   let delta=flex[j]*(gust+flex[j+1]*ripple)
   out[i]=positions[i]+delta;out[i+1]=positions[i+1];out[i+2]=positions[i+2]+delta*across
  }
 }
 return out
}
export function foliage(g,mat){
 const pos=g.attributes.position.array,flex=new Float32Array(pos.length/3*2)
 g.computeBoundingBox()
 for(let i=0,j=0;i<pos.length;i+=3,j+=2){
  const h=pos[i+1]/g.boundingBox.max.y
  flex[j]=ease((h-.18)/.82)*h
  flex[j+1]=sin(pos[i]*3.6+pos[i+2]*2.1+pos[i+1]*4.3)
 }
 g.setAttribute('flex',new T.BufferAttribute(flex,2))
 if(mat.userData.windUniform)return
 mat.userData.windUniform={value:new T.Vector3()}
 mat.onBeforeCompile=shader=>{
  shader.uniforms.breeze=mat.userData.windUniform
  shader.vertexShader='attribute vec2 flex; uniform vec3 breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   transformed.xz+=vec2(1.,breeze.z)*flex.x*(breeze.x+flex.y*breeze.y);
  `)
 }
 mat.customProgramCacheKey=()=>'MVD11_foliage'
}
// MeshStandardMaterial uniforms can be cached across consecutive draws. A single
// clock is enough for all trees; world coordinates give each crown a different phase.
export function weather(mesh,p,time,rain){
 const phase=p[0]*.091+p[2]*.042
 const force=.104+.151*rain
 const t=time
 const gust=force*(.76*sin(1.48*t+phase)+.31*sin(t*2.7+phase*2)+.13*cos(t*4.3))
 const ripple=force*.31*sin(4.9*t+phase)
 const across=.38+.21*cos(t+phase)
 mesh.userData.wind={gust,ripple,across}
 mesh.material.userData.windUniform.value.set(gust,ripple,across)
}
