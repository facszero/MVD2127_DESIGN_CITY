import * as T from 'three'
import {W,H,X,Z,step,smooth,randomSequence} from './clima.js'

// Procedural, prelit cloud billboards. The ragged edge and light both follow
// the same density field. Only the textured layers are drawn each frame.
function texture(seed,curtain=false){
 const rnd=randomSequence(seed),values=Float32Array.from({length:256*256},()=>rnd())
 function noise(x,y){
  let i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j)
  const get=(a,b)=>values[(a&255)+((b&255)<<8)]
  return (1-v)*(get(i,j)*(1-u)+u*get(i+1,j))+v*(get(i,j+1)*(1-u)+u*get(i+1,j+1))
 }
 const data=new Uint8Array(256*128*4),blobs=[]
 for(let n=0;n<25;n++){
  const x=(rnd()-.5)*1.53,h=1-x*x
  blobs.push([x,.29+rnd()*.29*h,.11+.17*rnd(),(.13+.19*rnd())*h])
 }
 for(let j=0,k=0;j<128;j++)for(let i=0;i<256;i++,k+=4){
  const x=(i-128)/128,y=j/127
  let l,a
  if(curtain){
   const u=x-y*.045
   l=.42+.25*noise(u*39,y*2)+.15*noise(u*155,y*4)
   a=(.26+.52*noise(u*11,y*1.8)+.2*noise(u*65,y*2))*smooth((1-Math.abs(x))/.47)*smooth((1-y)/.26)*smooth(y/.22)
  }else{
   const f=noise(x*6,y*3)*.48+noise(x*15,y*7)*.26+noise(x*31,y*16)*.14+noise(x*65,y*32)*.08+noise(x*111,y*55)*.04-.5
   let d=1-(x/.85)**2-((y-.32)/.196)**2
   for(const [u,v,r,h] of blobs)d=Math.max(d,1-((x-u)/r)**2-((y-v)/h)**2)
   a=smooth((d+f*1.67+.22)/.52)*smooth((1-Math.abs(x))/.14)*smooth((1-y)/.13)*smooth(y/.16)
   l=.3+.62*smooth((y-.19+f*.27)/.58)-.13*x+.24*f+.12*(1-smooth(d))
  }
  data[k]=Math.min(255,246*l);data[k+1]=Math.min(255,233*l+19);data[k+2]=Math.min(255,215*l+45);data[k+3]=a*255
 }
 const tex=new T.DataTexture(data,256,128)
 tex.colorSpace=T.SRGBColorSpace;tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}
export function atmosphere(root,field){
 const group=new T.Group(),rainMap=texture(901,true),maps=[texture(11),texture(93),texture(536)]
 const g=new T.PlaneGeometry(1,1);g.setAttribute('color',new T.BufferAttribute(new Uint8Array(12).fill(255),3,true))
 root.add(group)
 const layers=Array.from({length:3},(_,i)=>Array.from({length:5},(_,j)=>{
  const material=new T.MeshBasicMaterial({map:j<3?rainMap:maps[(i+j)%3],transparent:true,depthWrite:false,fog:false,toneMapped:false})
  const m=new T.Mesh(g,material)
  m.userData.live=m.userData.cloud=true;m.visible=false
  group.add(m);return m
 }))
 const tex=new T.DataTexture(field.pixels,W,H)
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 const enabled={value:0},attached=new WeakSet()
 // Chain lighting and skinning hooks without sharing an incompatible shader program.
 function attach(obj){
  if(!obj.isMesh||obj.userData.cloud||obj.userData.contact)return
  const mat=obj.material
  if(!mat||mat.isShaderMaterial||attached.has(mat))return
  attached.add(mat)
  const old=mat.onBeforeCompile,key=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>key+'-clima12'
  mat.onBeforeCompile=function(shader,renderer){
   old.call(this,shader,renderer)
   shader.uniforms.wxField={value:tex};shader.uniforms.wxOn=enabled
   shader.vertexShader='varying vec3 wxPosition;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    wxPosition=(modelMatrix*vec4(transformed,1.)).xyz;`)
   shader.fragmentShader='varying vec3 wxPosition; uniform sampler2D wxField; uniform float wxOn;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(wxOn>0.){
     vec4 wxData=texture2D(wxField,(wxPosition.xz-vec2(${X}.0,${Z}.0))/vec2(${W*step}.0,${H*step}.0));
     vec3 wSample=wxData.rgb;
     float wSampleHeight=wxData.a*17.-1.;
     float wxDay=step(1.5,wxOn);
     outgoingLight*=mix(vec3(1.),mix(vec3(.84,.87,.96),vec3(.46,.55,.69),wxDay),wSample.g);
     float bend=7.*(1.-smoothstep(11.,35.,abs(wxPosition.x-671.)));
     float streetZ=abs(wxPosition.z+.079*wxPosition.x-bend);
     float floorY=wSampleHeight;
     float pavement=wSample.b*(1.-smoothstep(6.,10.,streetZ))*(1.-smoothstep(.35,1.05,abs(wxPosition.y-floorY)));
     float highlight=pow(1.-abs(normalize(cameraPosition-wxPosition).y),5.);
     outgoingLight=outgoingLight*(1.-.37*pavement)+vec3(.28,.41,.54)*highlight*pavement*(.22+.54*wxDay);
    }
    #include <opaque_fragment>`)
  }
  mat.needsUpdate=true
 }
 function update(camera,night,active,changed){
  if(changed)tex.needsUpdate=true
  enabled.value=active?(night?1:2):0
  layers.forEach((row,i)=>{
   const q=field.cells[i]
   row.forEach((m,j)=>{
    m.visible=!!q&&active
    if(!m.visible)return
    const dx=camera.position.x-q.x,dz=camera.position.z-q.z,d=Math.max(1,Math.hypot(dx,dz))
    const rx=Math.hypot(q.rx*dx/d,q.rz*dz/d),width=Math.hypot(q.rz*dx/d,q.rx*dz/d)
    const curtain=j<3,offset=curtain?(j-1)*rx*.55:j===3?-rx*.31:rx*.27
    const x=q.x+offset*dx/d,z=q.z+offset*dz/d
    const height=95+7*i
    const alpha=curtain?smooth((d-offset-16)/42)*q.strength*.62:.98
    m.visible=alpha>.001
    m.position.set(x,curtain?height*.44:height+(j===3?10:0),z)
    m.scale.set(width*(curtain?(j===1?2:1.7):j===3?3.1:2.7),curtain?height*1.34:j===3?109:92,1)
    m.lookAt(camera.position.x,curtain?m.position.y:camera.position.y,camera.position.z)
    m.material.opacity=alpha
    m.material.color.setHex(night?(curtain?0x8cb7ec:0x495b84):0xffffff)
    m.renderOrder=curtain?6:5
   })
  })
 }
 return {update,attach,enabled,group}
}

// Depth reconstruction for the compatible renderer, including cached geometry.
export function shadeCPU(field,pix,depth,w,h,eye,world,pr,night,cover){
 const data=field.pixels
 for(let y=0,i=0;y<h;y++){
  const v=(1-2*y/h)/pr[5],u=v*world[4]-world[8],vz=v*world[6]-world[10],vy=v*world[5]-world[9]
  for(let x=0;x<w;x++,i++){
   if(depth[i]<.0009){
    if(cover>0){
     const j=4*i,t=cover*.87
     pix[j]+=((night?50:133)-pix[j])*t
     pix[j+1]+=((night?61:151)-pix[j+1])*t
     pix[j+2]+=((night?98:169)-pix[j+2])*t
    }
    continue
   }
   const dx=(2*x/w-1)/pr[0],dist=1/depth[i]
   const xx=eye.x+dist*(u+dx*world[0]),zz=eye.z+dist*(vz+dx*world[2])
   const k=4*(Math.max(0,Math.min(W-1,(xx-X)/step|0))+W*Math.max(0,Math.min(H-1,(zz-Z)/step|0)))
   const shade=data[k+1]/255*(night?.34:1),wet=data[k+2]/255
   if(!shade&&!wet)continue
   let a=0,light=0
   const lateral=Math.abs(zz+.079*xx-7*smooth((35-Math.abs(xx-671))/24))
   if(wet&&lateral<10){
    const ry=vy+dx*world[1],yy=eye.y+dist*ry
    a=wet*smooth((1.05-Math.abs(yy-(data[k+3]/15-1)))/.7)*smooth((10-lateral)*.25)
    light=a*Math.max(0,1-Math.abs(ry))**5*(night?21:51)
   }
   const j=4*i
   pix[j]=pix[j]*(1-.32*shade-.23*a)+light*.62
   pix[j+1]=pix[j+1]*(1-.24*shade-.21*a)+light*.81
   pix[j+2]=pix[j+2]*(1-.15*shade-.16*a)+light
  }
 }
}
