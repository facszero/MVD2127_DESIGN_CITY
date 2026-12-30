import * as T from 'three'
export function read(raw){
 const len=new DataView(raw).getUint32(12,true),g=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,20,len)))
 function arr(i){
  const a=g.accessors[i],v=g.bufferViews[a.bufferView],F=({5126:Float32Array,5121:Uint8Array,5123:Uint16Array,5125:Uint32Array})[a.componentType]
  return new F(raw,28+len+(v.byteOffset||0),v.byteLength/F.BYTES_PER_ELEMENT)
 }
 return g.meshes.map(m=>{let p=m.primitives[0];return {name:m.name,v:arr(p.attributes.POSITION),c:arr(p.attributes.COLOR_0).filter((_,i)=>i%4!==3),i:arr(p.indices)}})
}
const sky=`
vec3 sky(vec3 dir){
 vec3 light=normalize(vec3(-.55,.72,-.65));
 float glint=max(dot(dir,light),0.);
 float cloud=sin(dir.x*18.+dir.z*4.)*sin(dir.z*27.+dir.x*9.+dir.y*34.)*.036;
 return mix(vec3(.937,.914,.84),vec3(.32,.655,.806),pow(clamp(dir.y*1.45,0.,1.),.55))+vec3(.26,.19,.12)*pow(glint,9.)+cloud*smoothstep(.05,.35,dir.y);
}
`
export function renderEngine(canvas,camera,groups,mobile){
 let context=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
 if(!context)return cpu(canvas,camera,groups)
 let renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:false})
 const scene=new T.Scene(),light=new T.OrthographicCamera(-1650,1650,1520,-1520,5,6000)
 const dir=new T.Vector3(-.55,.72,-.65).normalize(),center=new T.Vector3(-810,3,0)
 light.position.copy(center).addScaledVector(dir,3000);light.lookAt(center);light.updateMatrixWorld()
 let n=Math.min(renderer.capabilities.maxTextureSize,mobile?2048:4096)
 const target=new T.WebGLRenderTarget(n,n,{depthTexture:new T.DepthTexture(n,n,T.UnsignedIntType),minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const uniforms={depth:{value:target.depthTexture},lightMat:{value:new T.Matrix4().multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)},stepUV:{value:1/n},clock:{value:0}}
 const solid=new T.ShaderMaterial({side:T.DoubleSide,uniforms,vertexColors:true,vertexShader:`
 varying vec3 p,col;
 void main(){p=position;col=color;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
 `,fragmentShader:`uniform mat4 lightMat;uniform sampler2D depth; uniform float stepUV;
 varying vec3 p,col;
 float shadow(vec3 normal){
 vec4 v=lightMat*vec4(p+normal*.55,1.);vec3 q=v.xyz*.5+.5;
 if(any(greaterThan(abs(q.xy-.5),vec2(.497))))return 0.;
 float total=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 vec2 u=q.xy+stepUV*vec2(float(i),float(j))*.8;
 total+=step(texture2D(depth,u).x+.000095,q.z);
 }return total/9.;
 }
 void main(){
 vec3 norm=normalize(cross(dFdx(p),dFdy(p)));
 vec3 sun=normalize(vec3(-.55,.72,-.65));
 float ndl=max(dot(norm,sun),0.);
 float sh=shadow(norm);float d=distance(cameraPosition,p);
 vec3 shade=vec3(.606,.692,.761)+.19*max(0.,norm.y)+vec3(.66,.531,.354)*ndl*(1.-sh);
 vec3 c=col*shade;
 c*=1.-.07*sh;
 float g=fract(sin(dot(floor(p.xz*5.),vec2(12.989,78.233)))*413.72);
 c+=(g-.5)*.021*clamp(1.-d/130.,0.,1.);
 float fog=1.-exp(-d*.00033-d*d*.00000014);
 gl_FragColor=vec4(mix(c,vec3(.829,.874,.891),fog),1.);
 }`})
 const water=new T.ShaderMaterial({side:T.DoubleSide,uniforms,vertexShader:`
 varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
 `,fragmentShader:`
 uniform float clock;varying vec3 p;
 ${sky}
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+1.),f.x),f.y);}
 void main(){
 vec3 v=normalize(cameraPosition-p);float r=distance(cameraPosition,p);vec2 q=p.xz;
 float a=noise(q*vec2(.027,.07)+clock*.11);float b=noise(q*vec2(.18,.65)-clock*.4);
 float w=mix(a,b,clamp(.8-r*.00082,.05,.8));
 float f=pow(clamp(1.-v.y,0.,1.),3.);
 vec3 c=mix(vec3(.069,.36,.408),vec3(.28,.58,.616),a*.65+w*.45);
 c=mix(c,sky(reflect(-v,vec3(0,1,0))),f*.69)+.15*(w-.5);
 c+=vec3(1.,.95,.77)*pow(max(w,0.),12.)*.6;
 gl_FragColor=vec4(mix(c,vec3(.82,.88,.89),smoothstep(800.,4300.,r)),1.);
 }`})
 let coast,far=[]
 for(const g of groups){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(g.v,3));geo.setAttribute('color',new T.BufferAttribute(g.c,3,true));geo.setIndex(new T.BufferAttribute(g.i,1))
  geo.computeBoundingSphere()
  let sea=g.name.includes('_agua_')
  const mesh=new T.Mesh(geo,sea?water:solid);mesh.frustumCulled=true;scene.add(mesh)
  if(sea)coast=mesh
  if(g.name.startsWith('ctr_')&&!g.name.includes('_ABC_')&&!g.name.includes('_C_'))far.push(mesh)
 }
 scene.overrideMaterial=new T.MeshBasicMaterial({side:T.DoubleSide})
 renderer.setRenderTarget(target);coast.visible=false;renderer.render(scene,light);coast.visible=true;renderer.setRenderTarget(null);scene.overrideMaterial=null
 const dome=new T.Mesh(new T.SphereGeometry(5700,20,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;'+sky+'void main(){gl_FragColor=vec4(sky(normalize(d)),1.);}'}))
 dome.renderOrder=-1;scene.add(dome)
 return {resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.36:1.65,Math.sqrt((mobile?1250000:2800000)/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false)},
 render(t){dome.position.copy(camera.position);uniforms.clock.value=t;for(let m of far)m.visible=!mobile||m.geometry.boundingSphere.center.distanceTo(camera.position)<(camera.position.y>100?1650:840)
 renderer.render(scene,camera);return renderer.info.render},type:'WebGL 2'}
}
import {cpu} from './software.js'
