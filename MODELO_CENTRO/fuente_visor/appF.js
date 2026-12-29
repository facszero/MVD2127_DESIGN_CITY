import {benchmark} from './prueba.js'
import {relief,pavement} from './cordones.js'
import {installStreet} from './esquinas.js'
import {stops} from './paseos.js'
import {districts} from './barrios.js'
import {installLibertador,streetContact,frontage,spillTexture} from './libertador.js'
import {climate,smooth} from './clima.js'
import {atmosphere,shadeCPU} from './atmosfera.js'
import {weatherPanel} from './panel-clima.js'
import {deformed} from './movimiento.js'
import {cast,files} from './reparto.js'
import {avenue} from './ciudad.js'
import {ambience} from './ambiente.js'
import {cityLife} from './ciudad.js'
import {allowance} from './presupuesto.js'
import {buildFuture} from './futuro.js'
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const $=id=>document.getElementById(id),num=n=>n==null?'—':n.toFixed(2).replace('.',','),listen=(id,f)=>$(id).onclick=f;
const unzip=async str=>new Response(new Blob([Uint8Array.from(atob(str),s=>s.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<800;let d,renderProfile,photo=new Image,redraw,selected=0;
function info(){
 const table=(h,rows)=>'<table><thead><tr>'+h.map(q=>'<th>'+q+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(q=>'<td>'+q+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 $('modelos').innerHTML=table(['Edificio o frente','Padrón','Cornisa¹','Niveles²','Triángulos','Referencia'],d.pilot.map((p,i)=>[p.nombre,p.padron,num(p.altura_frente_m)+' m',p.pisos_sobre_pb,p.triangulos,p.fuente_ficha?'Ficha IM · pág. '+p.fuente_ficha:p.padron===5844?'IMPO · 1144/996':[5123,5120].includes(p.padron)?'Foto parcial':'Estimación']))
 $('tabla').innerHTML=table(['Tramo','Calzada','Mín. de 3','Inventario','Entre huellas','Diferencia'],d.widths.map(r=>[r.desde+' – '+r.hasta,num(r.calzada_m),r.calzada_m?num(Math.min(...r.secciones.map(q=>q.calzada_m))):'—',num(r.suma_inventario_m),num(r.entre_huellas_m),r.calzada_m?num(r.calzada_m-r.suma_inventario_m):'—']))
 $('files').innerHTML=table(['GLB','Triángulos','MB','Mat.'],d.files.map(r=>[r.archivo.replace('centro_',''),r.triangulos.toLocaleString('es-UY'),num(r.bytes/1e6),r.materiales]))
 const map=$('ortho'),sites=[['Corredor',760,79,1650],['Toda el área',850,150,2080],['Plaza Independencia',101,35,380],['Palacio Salvo',225,15,150],['Andes y Convención',305,48,170],['Lapido',441,54,170],['Fabini',612,110,255],['London París',695,71,180],['Cagancha',875,95,255],['Yí',1082,110,176],['Palacio Díaz',1244,144,174],['Intendencia',1352,42,300]]
 $('alturas').innerHTML=table(['Referencia','Modelo','P68 IM','P68 IDE','P99 IM','P99 IDE','Máx. IM','Máx. IDE'],d.checks.map(r=>[r[0],...r.slice(2,9).map(num)]))
 d.sites=sites.slice(2)
 $('site').innerHTML=sites.map((q,i)=>'<option value="'+i+'">'+q[0]+'</option>').join('')
 let sx,sy,span=1500,mag,ox,oy;const paths=[d.outlines,d.axes,d.secs].map((lines,k)=>{let p=new Path2D;for(let a of lines){p.moveTo(...a[0]);for(let q of a.slice(1))p.lineTo(...q);if(!k)p.closePath()}return p})
 function loc(x,y,w){sx=(190+x)*2;sy=(830-y)*2;span=w;redraw()}
 function go(){let [,x,y,w]=sites[+$('site').value];loc(x,y,w)}
 const size=c=>{let s=Math.min(2,devicePixelRatio);c.width=c.clientWidth*s;c.height=c.clientHeight*s;return c.getContext('2d')}
 redraw=()=>{let ctx=size(map),w=map.width,h=map.height;mag=w/(span*2);if($('site').value==='1'&&span===2080)mag=Math.min(mag,h/2680);ox=w*.5-mag*sx;oy=h*.5-mag*sy;ctx.setTransform(mag,0,0,mag,ox,oy);if(photo.naturalWidth)ctx.drawImage(photo,0,0)
 for(let [k,id] of ['fp','axes','xs'].entries())if($(id).checked){ctx.strokeStyle=['#57e5e2','#ffd271','#ff775f'][k];ctx.lineWidth=(k==0?.85:k==1?1.5:2.5)*w/map.clientWidth/mag;ctx.globalAlpha=k==0?.78:1;ctx.stroke(paths[k])}
 ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;let b=span>900?100:span>260?50:10;let a=b*2*mag;ctx.fillStyle='#112932ed';ctx.fillRect(14,h-56,a+48,48);ctx.fillStyle='white';ctx.fillRect(27,h-23,a,3);ctx.font='14px system-ui';ctx.fillText(b+' m',27,h-32)}
 $('site').onchange=go;for(let k of ['fp','axes','xs'])$(k).onchange=redraw
 listen('photo',()=>{let checked=['fp','axes','xs'].some(k=>$(k).checked);for(let k of ['fp','axes','xs'])$(k).checked=!checked;$('photo').textContent=checked?'Ver capas':'Solo foto';redraw()})
 let zoom=f=>{span=Math.max(70,Math.min(2300,span*f));redraw()};listen('less',()=>zoom(1.45));listen('more',()=>zoom(.68));map.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?1.18:.84)}
 let drag;map.onpointerdown=e=>{drag=[e.clientX,e.clientY];map.setPointerCapture(e.pointerId)}
 map.onpointermove=e=>{if(!drag)return;let f=map.width/map.clientWidth/mag;sx=Math.min(4160,Math.max(0,sx-(e.clientX-drag[0])*f));sy=Math.min(2680,Math.max(0,sy-(e.clientY-drag[1])*f));drag=[e.clientX,e.clientY];redraw()};map.onpointercancel=map.onpointerup=()=>drag=null
 $('site').value='2';photo.onload=go;photo.src=photoURL;go()
 document.querySelectorAll('#tabla tbody tr').forEach((tr,i)=>{if(i===9)tr.className='flag';tr.style.cursor='pointer';tr.onclick=()=>{let p=d.widths[i].secciones[1].utm;$('site').value='0';loc(p[0]-573000,p[1]-6137000,175);$('mapa').scrollIntoView()}})
 renderProfile=()=>{const el=$('profile'),ctx=size(el),w=el.width,h=el.height,p=w/el.clientWidth;ctx.scale(p,p);const W=w/p-55,H=h/p-62;ctx.font='12px system-ui';for(let i=0;i<=120;i+=30){let y=H+32-i*H/130;ctx.fillStyle='#e4e9e8';ctx.fillRect(38,y,W,1);ctx.fillStyle='#465b62';ctx.fillText(i+'',8,y+3)}
 for(let i=0;i<1001;i+=200)ctx.fillText(i+' m',34+i*W/1086,H+53)
 for(let [k,col,n] of [[2,'#14756f','Norte'],[3,'#c1632f','Sur'],[1,'#283b54','Terreno']]){ctx.fillStyle=ctx.strokeStyle=col;ctx.fillText(n,40+(k%3)*90,20);ctx.beginPath();for(let row of d.prof)ctx.lineTo(38+row[0]*W/1086,H+32-row[k]*H/130);ctx.lineWidth=1.6;ctx.stroke()}}
 renderProfile();window.addEventListener('resize',()=>{redraw();renderProfile()})
}
function decode(buffer){
 let n=new DataView(buffer).getUint32(12,true),g=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,n))),off=n+28
 const read=i=>{let a=g.accessors[i],v=g.bufferViews[a.bufferView],Type=({5126:Float32Array,5121:Uint8Array,5123:Uint16Array,5125:Uint32Array})[a.componentType];return new Type(buffer,off+v.byteOffset,v.byteLength/Type.BYTES_PER_ELEMENT)}
 let groups=new Map,terrain;
 for(let mesh of g.meshes){let p=mesh.primitives[0],pos=read(p.attributes.POSITION),c=read(p.attributes.COLOR_0),faces=read(p.indices),key=mesh.name.includes('zona')?'z':Math.floor(pos[0]/260)+','+Math.floor(pos[2]/260)
 if(mesh.name.includes('relieve')){key='relief';terrain=relief(pos,mobile||cpuMode?2:1)}
 if(mesh.name.includes('aceras'))key='aceras'
 if(mesh.name.includes('marcas'))key='marcas'
 if((mobile||cpuMode)&&mesh.name.includes('relieve')){
   let idx=[]
   for(let j=0;j<134;j+=2)for(let i=0;i<208;i+=2){let a=j*209+i;idx.push(a,a+2,a+418,a+418,a+2,a+420)}
   faces=idx
 }
 if(!groups.has(key))groups.set(key,[]);groups.get(key).push([pos,c,faces])}
 let obj=new T.Group();obj.userData.relief=terrain
 for(let [groupID,list] of groups){
  let n=list.reduce((s,row)=>s+row[2].length,0),pos=new Float32Array(n*3),rgb=new Uint8Array(n*3),j=0
  for(let [v,c,ii] of list)for(let i of ii)for(let k=0;k<3;k++){pos[j]=v[i*3+k];rgb[j++]=c[i*4+k]}
  let geom=new T.BufferGeometry;geom.setAttribute('position',new T.BufferAttribute(pos,3));geom.setAttribute('color',new T.BufferAttribute(rgb,3,true));geom.computeVertexNormals()
  let mesh=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,flatShading:true}));mesh.castShadow=mesh.receiveShadow=true;mesh.userData.aceras=groupID==='aceras';mesh.userData.marks=groupID==='marcas';mesh.userData.relief=groupID==="relief";obj.add(mesh)
 }return obj
}
// Rasterización en CPU para navegadores sin WebGL 2. Mismos GLB, materiales y cámaras.
let cpuMode=false;function software(){cpuMode=true;
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false}),cache=new WeakMap,info={render:{}}
 let still,w,h,dst,zbuf,wetMask,pix,albedo,emission,extra=0,paint=null;const sheets=new WeakMap
 function texture(tex,dim=2048){let t=document.createElement('canvas');t.width=t.height=dim;let c=t.getContext('2d');c.drawImage(tex.image,0,0,dim,dim);return c.getImageData(0,0,dim,dim).data}
 let reduced=false,priorA,priorB
 function setSize(a,b){
  priorA=a;priorB=b
  let k=Math.min(1,930/Math.max(a,b),Math.sqrt(475000/(a*b)))*($('quality').value==='eco'?.8:1)*(reduced?.56:1)
  still=null;w=canvas.width=Math.round(a*k);h=canvas.height=Math.round(b*k)
  dst=ctx.createImageData(w,h);pix=dst.data;zbuf=new Float32Array(w*h);wetMask=new Uint8Array(w*h)
 }
 function batch(mesh){
  const key=mesh.userData.imported?mesh.geometry:mesh
  if(cache.has(key)&&!mesh.userData.batch&&cache.get(key).f===mesh.geometry.index?.array)return cache.get(key)
  let g=mesh.geometry,att=g.attributes,N=mesh.userData.batch?g.drawRange.count:att.position.count,col=att.color.array,stride=att.color.itemSize,n=att.normal?.array,c=new Uint8Array(3*N),tex=!!att.uv
  if(tex&&!mesh.userData.cloud&&!mesh.material.userData.future&&!albedo){albedo=texture(mesh.material.map);emission=texture(mesh.material.emissiveMap)}
  for(let i=0;i<N;i++){
   let a=3*i,l=!n?1:.78+.38*Math.max(0,-.65*n[a]+.61*n[a+1]-.45*n[a+2])+.06*n[a+1]
   if(mesh.material.userData.imported)l=.64+.36*Math.max(0,.45*n[a]+.74*n[a+1]+.47*n[a+2]);else if(mesh.material.userData.future)l=1;for(let j=0;j<3;j++)c[a+j]=Math.min(255,l*255*Math.pow(col[i*stride+j]/255,.4545))
  }
  let result={v:att.position.array.subarray(0,N*3),f:g.index?.array,uv:att.uv?.array,c,t:new Float32Array(3*N)}
  cache.set(key,result);return result
 }
 function render(scene,camera){
  const fast=!!scene.userData.travel&&!camera.isOrthographicCamera&&$('quality').value!=='fine'
  if(fast!==reduced&&priorA){reduced=fast;setSize(priorA,priorB)}
  scene.updateMatrixWorld();camera.updateMatrixWorld()
  let ortho=!!camera.isOrthographicCamera,night=scene.children.some(q=>q.isDirectionalLight&&q.intensity<1),proj=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  let eye=camera.position,world=camera.matrixWorld.elements,pr=camera.projectionMatrix.elements
  let frustum=new T.Frustum().setFromProjectionMatrix(proj)
  let out=info.render;out.calls=out.triangles=0
  const mist=scene.userData.mist&&!ortho, amount=mist?2.35:1+(ortho?0:(scene.userData.rainDensity||0)*1.35)
  const reuse=still&&!ortho&&scene.userData.reuse
  if(reuse){pix.set(still.p);zbuf.set(still.z);Object.assign(out,still.count)}
  else{
  zbuf.fill(0);wetMask.fill(0)
  let g=ctx.createLinearGradient(0,0,0,h)
  if(night&&scene.userData.future){
   g.addColorStop(0,'#070e23');g.addColorStop(.5,mist?'#785479':'#453555');g.addColorStop(1,'#23344f')
  }else g.addColorStop(0,night?'#0b152d':'#6998bf');g.addColorStop(.68,night?'#344665':'#d7e5e9');g.addColorStop(1,night?'#152438':'#b5c8d4');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
  pix.set(ctx.getImageData(0,0,w,h).data)
  }
  let cloudOpacity,cloudColor
  function raster(x0,y0,v0,u0,t0,x1,y1,v1,u1,t1,x2,y2,v2,u2,t2,R,G,B,tex){
   let a=w*.5*(1+x0/v0),b=h*.5*(1-y0/v0),c=w*.5*(1+x1/v1),d=h*.5*(1-y1/v1),e=w*.5*(1+x2/v2),f=h*.5*(1-y2/v2)
   let left=Math.max(0,Math.ceil(Math.min(a,c,e))),right=Math.min(w-1,Math.floor(Math.max(a,c,e)))
   if(left>right)return
   let top=Math.max(0,Math.ceil(Math.min(b,d,f))),bottom=Math.min(h-1,Math.floor(Math.max(b,d,f)))
   if(top>bottom)return
   let det=(c-a)*(f-b)-(e-a)*(d-b)
   if(Math.abs(det)<.035)return
   let dx=(f-b)/det,dy=(a-e)/det,ex=(b-d)/det,ey=(c-a)/det
   let q0=1/v0,q1=1/v1,q2=1/v2
   // Bound large triangles by their scanlines, especially near-plane terrain.
   const narrow=(right-left)*(bottom-top)>350
   for(let y=top;y<=bottom;y++){
    let m=(left-a)*dx+(y-b)*dy,n=(left-a)*ex+(y-b)*ey
    let lo=0,hi=right-left
    if(narrow){
     if(dx>0)lo=Math.max(lo,(-.000001-m)/dx)
     if(dx<0)hi=Math.min(hi,(-.000001-m)/dx)
     if(ex>0)lo=Math.max(lo,(-.000001-n)/ex)
     if(ex<0)hi=Math.min(hi,(-.000001-n)/ex)
     if(dx+ex<0)lo=Math.max(lo,(1.000001-m-n)/(dx+ex))
     if(dx+ex>0)hi=Math.min(hi,(1.000001-m-n)/(dx+ex))
     if(lo>hi)continue
     lo=Math.floor(lo);hi=Math.ceil(hi)
     m+=lo*dx;n+=lo*ex
    }
    for(let x=left+lo,i=y*w+x;x<=left+hi;x++,i++,m+=dx,n+=ex){
     let l=1-m-n
     if(l<-.000001||m<-.000001||n<-.000001)continue
     let s=l*q0,t=m*q1,u=n*q2,z=s+t+u
     if(z<=zbuf[i])continue
     let r=R,gg=G,bb=B,ix=4*i,j=0
     if(tex){
      let U=(u0*s+u1*t+u2*u)*2048/z|0,V=(t0*s+t1*t+t2*u)*2048/z|0
      if(extra===5){
       const k=(Math.min(127,Math.max(0,V>>4))*256+Math.min(255,Math.max(0,U>>3)))*4
       const alpha=paint[k+3]*cloudOpacity
       if(alpha>0){
        for(let ch=0;ch<3;ch++)pix[ix+ch]+=(paint[k+ch]*cloudColor[ch]-pix[ix+ch])*alpha
       }
       continue
      }
      if(extra===4){
       const k=((V>>5)*64+(U>>5))*4
       const opacity=(paint[k+3]||0)/255
       for(let channel=0;channel<3;channel++)pix[ix+channel]*=1-opacity
       continue
      }
      if(extra===3){
       j=(Math.min(767,Math.max(0,V*3>>3))*768+Math.min(767,Math.max(0,U*3>>3)))*4
       if(night){r*=.82;gg*=.87;bb*=1.06}
      }else if(extra===2){if(V<=0||V>=2047)continue;U=U&2047}if(extra!==3)j=(V*2048+U)*4;if(paint[j+3]<117)continue
      r*=paint[j]/255;gg*=paint[j+1]/255;bb*=paint[j+2]/255
     }
     if(night&&!extra){r*=.26;gg*=.34;bb*=.48;if(tex){r+=emission[j]*1.4;gg+=emission[j+1]*1.4;bb+=emission[j+2]*1.4}}
     if(scene.userData.future&&!ortho){
       let haze=Math.min(.93,amount/(z*z*(night?184000:365000)))
       r+=( (night?(mist?98:55):182)-r)*haze;gg+=((night?(mist?76:58):209)-gg)*haze;bb+=((night?(mist?106:91):222)-bb)*haze
     }
     wetMask[i]=extra===2?1:0;zbuf[i]=z;pix[ix]=r;pix[ix+1]=gg;pix[ix+2]=bb
    }
   }
  }
  function draw(mesh){
   if(!mesh.isMesh||mesh.material.isShaderMaterial||(mesh.frustumCulled&&!frustum.intersectsObject(mesh)))return
   let M=new T.Matrix4().multiplyMatrices(proj,mesh.matrixWorld).elements
   let {v,f,uv,c,t}=batch(mesh);
   if(mesh.isSkinnedMesh||mesh.userData.wind)v=deformed(mesh,v)
   extra=mesh.material.userData.future?(mesh.material.userData.road?2:1):0;paint=albedo
   if(mesh.userData.imported)extra=3
   if(mesh.userData.cloud){
    extra=5;paint=mesh.material.map.image.data
    cloudOpacity=mesh.material.opacity/255
    cloudColor=mesh.material.color.clone().convertLinearToSRGB().toArray()
   }else if(mesh.userData.contact){extra=4;paint=mesh.material.map.image.data}
   else if(extra&&uv){let map=mesh.material.map;if(!sheets.has(map))sheets.set(map,texture(map,extra===3?768:2048));paint=sheets.get(map)}
   out.calls++
   for(let i=0;i<v.length;i+=3){
    let x=v[i],y=v[i+1],z=v[i+2]
    t[i]=M[0]*x+M[4]*y+M[8]*z+M[12];t[i+1]=M[1]*x+M[5]*y+M[9]*z+M[13]
    t[i+2]=ortho?1+M[2]*x+M[6]*y+M[10]*z+M[14]:M[3]*x+M[7]*y+M[11]*z+M[15]
    if(ortho){t[i]*=t[i+2];t[i+1]*=t[i+2]}
   }
   let limit=Math.min(mesh.geometry.drawRange.count,f?f.length:v.length/3)
   for(let i=0;i<limit;i+=3){
    let a=f?f[i]:i,b=f?f[i+1]:i+1,k=f?f[i+2]:i+2
    let A=a*3,B=b*3,C=k*3,za=t[A+2],zb=t[B+2],zc=t[C+2]
    if(Math.max(za,zb,zc)<.10)continue
    if((t[A]>za&&t[B]>zb&&t[C]>zc)||(t[A]<-za&&t[B]<-zb&&t[C]<-zc)||
       (t[A+1]>za&&t[B+1]>zb&&t[C+1]>zc)||(t[A+1]<-za&&t[B+1]<-zb&&t[C+1]<-zc))continue
    if(Math.min(za,zb,zc)<.10){
     let verts=[a,b,k].map(j=>[t[j*3],t[j*3+1],t[j*3+2],uv?uv[2*j]:0,uv?uv[2*j+1]:0]),q=[]
     for(let j=0;j<3;j++){
      let p=verts[j],r=verts[(j+1)%3]
      if(p[2]>=.1)q.push(p)
      if((p[2]>=.1)!=(r[2]>=.1))q.push(p.map((x,h)=>x+(r[h]-x)*(.1-p[2])/(r[2]-p[2])))
     }
     for(let j=2;j<q.length;j++)raster(...q[0],...q[j-1],...q[j],c[A],c[A+1],c[A+2],!!uv)
    }else{
     raster(t[A],t[A+1],za,uv?uv[2*a]:0,uv?uv[2*a+1]:0,t[B],t[B+1],zb,uv?uv[2*b]:0,uv?uv[2*b+1]:0,t[C],t[C+1],zc,uv?uv[2*k]:0,uv?uv[2*k+1]:0,c[A],c[A+1],c[A+2],!!uv)
    }
    out.triangles++
   }
  }
  if(!reuse){
  scene.traverseVisible(m=>{if(!m.userData.live)draw(m)})
  if(night&&scene.userData.future&&!ortho){
   for(let y=0;y<h;y++){
    let dy=(1-2*y/h)/pr[5],u=dy*world[4]-world[8],v=dy*world[5]-world[9],wz=dy*world[6]-world[10]
    for(let x=0,i=y*w;x<w;x++,i++){
     if(zbuf[i]<.006)continue
     let dx=(2*x/w-1)/pr[0],dist=1/zbuf[i],xx=eye.x+dist*(u+dx*world[0])
     if(xx<60||xx>1340)continue
     if(wetMask[i]&&Math.abs(world[9])<.55){
      const horizon=.5*h*(1-pr[5]*world[9]/Math.max(.1,world[5]))
      const rand=((i*7937^(y*3343))%73)/73
      const hitY=(2*horizon-y+rand*11-4)|0,hitX=(x+rand*5-2)|0
      if(hitY>1&&hitY<y-1&&hitX>=0&&hitX<w){
       const sample=4*(hitY*w+hitX),intensity=(.14+rand*.24)*Math.min(1,18/dist)
       for(let k=0;k<3;k++)pix[4*i+k]+=intensity*Math.max(0,pix[sample+k]-60)
      }
     }
     let zz=eye.z+dist*(wz+dx*world[2])+.079*xx,yy=eye.y+dist*(v+dx*world[1])-Math.min(11,.024*(xx-36))-1.3
     if(scene.userData.showSpill&&xx>60&&xx<1340){
      const zRaw=zz-.079*xx
      if(zRaw> -360&&zRaw<280){
       const slot=4*(Math.floor(xx-60)+1280*Math.floor(zRaw+360)),data=scene.userData.spill
       if(data[slot+3]&&Math.abs(eye.y+dist*(v+dx*world[1])-(data[slot+3]/5-20))<.8)
        for(let k=0;k<3;k++)pix[i*4+k]+=.39*data[slot+k]
      }
     }
     if(xx<62||xx>1026||xx>570&&xx<835)continue
     let rr=(Math.abs(zz)-10)**2+yy*yy
     if(rr>41)continue
     let power=(1-Math.sqrt(rr)/6.41)*(.56+.4*Math.cos(xx*.39)),j=i*4
     let col=xx<340?(zz<0?[92,42,10]:[93,18,38]):xx<570?(zz<0?[0,72,95]:[0,94,65]):(zz<0?[55,30,103]:[93,9,65])
     pix[j]+=power*col[0];pix[j+1]+=power*col[1];pix[j+2]+=power*col[2]
    }
   }
  }
  if(!ortho&&!reduced){
   still??={p:pix.slice(),z:zbuf.slice()}
   still.p.set(pix);still.z.set(zbuf);still.count={...out}
  }
  }
  scene.traverseVisible(m=>{if(m.userData.live&&!m.userData.cloud)draw(m)})
  if(!ortho&&scene.userData.future&&scene.userData.climate){
   shadeCPU(scene.userData.climate,pix,zbuf,w,h,eye,world,pr,night,scene.userData.cover)
   const clouds=scene.userData.atmosphere.children.filter(m=>m.visible)
   clouds.sort((a,b)=>b.position.distanceToSquared(eye)-a.position.distanceToSquared(eye))
   for(const m of clouds)draw(m)
  }
  ctx.putImageData(dst,0,0)
 }
 return {domElement:canvas,soft:true,shadowMap:{},setPixelRatio(){},setSize,render,info,capabilities:{getMaxAnisotropy(){return 1}}}
}
function streetLighting(material,enabled,spill,showSpill){
 material.onBeforeCompile=shader=>{
  shader.uniforms.nightStreet=enabled
  shader.vertexShader='varying vec3 streetPosition;\n'+shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n streetPosition=(modelMatrix*vec4(transformed,1.)).xyz;')
  shader.fragmentShader='varying vec3 streetPosition; uniform float nightStreet;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 p=streetPosition;
   float lane=p.z+.079*p.x;
   float h=p.y-min(11.,.024*(p.x-36.));
   float spread=1.-smoothstep(0.,6.4,length(vec2(abs(lane)-10.,h-1.3)));
   if(nightStreet>.5 && p.x>62. && p.x<1026. && (p.x<570.||p.x>835.)){
    vec3 glow=p.x<340.?(lane<0.?vec3(.35,.09,.01):vec3(.33,.02,.07)):p.x<570.?(lane<0.?vec3(.004,.21,.32):vec3(.01,.28,.13)):(lane<0.?vec3(.14,.03,.34):vec3(.31,.01,.13));
    outgoingLight+=glow*spread*(.48+.38*cos(p.x*.39))*sqrt(diffuseColor.rgb);
   }
   #include <opaque_fragment>`)
  if(spill){
   shader.uniforms.shopLight={value:spill}
   shader.uniforms.showSpill=showSpill
   shader.fragmentShader='uniform sampler2D shopLight; uniform float showSpill;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(showSpill>.5 && p.x>60. && p.x<1340. && p.z> -360. && p.z<280.){
      vec4 illumination=texture2D(shopLight,(p.xz-vec2(60.,-360.))/vec2(1280.,640.));
      outgoingLight+=illumination.rgb*.31;
    }
    #include <opaque_fragment>`)
  }
 }
}
function createRenderer(){
 const canvas=document.createElement('canvas')
 let context=canvas.getContext('webgl2',{antialias:!mobile,alpha:false,powerPreference:'high-performance'})
 if(!context){$('sun').checked=false;$('sun').disabled=true;return software()}
 return new T.WebGLRenderer({canvas,context,antialias:!mobile,alpha:false})
}

async function world(){
 const stage=$('stage'),renderer=createRenderer()
 stage.prepend(renderer.domElement);const scene=new T.Scene,camera=new T.PerspectiveCamera(48,1,.105,15000),ct=new OrbitControls(camera,renderer.domElement)
 ct.maxPolarAngle=Math.PI*.494;ct.minDistance=2;ct.maxDistance=9300;ct.screenSpacePanning=false
 const haze=0xbad1df;scene.background=new T.Color(haze);scene.fog=new T.FogExp2(haze,.00165)
 const hemi=new T.HemisphereLight(0xe3eeff,0xcbc1b9,1.65);scene.add(hemi)
 const sun=new T.DirectionalLight(0xffe7c7,2.16);scene.add(sun,sun.target)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true;sun.shadow.mapSize.set(innerWidth<780?1024:2048,innerWidth<780?1024:2048);Object.assign(sun.shadow.camera,{left:-112,right:112,top:112,bottom:-112,near:2,far:1550});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.000042;sun.shadow.normalBias=.045
 const layers=Array.from({length:8},()=>new T.Group)
 const [groundData,buff,textures]=await Promise.all([unzip(terrainFile),unzip(cityFile),Promise.all(textureFiles.map(s=>new T.TextureLoader().loadAsync('data:image/webp;base64,'+s)))])
 layers[3]=decode(groundData);scene.add(...layers)
 for(const tex of textures){tex.flipY=false;tex.anisotropy=Math.min(mobile?4:8,renderer.capabilities.getMaxAnisotropy())}
 textures[0].colorSpace=textures[3].colorSpace=T.SRGBColorSpace
 const mat=new T.MeshStandardMaterial({map:textures[0],normalMap:textures[1],normalScale:new T.Vector2(.55,.55),metalnessMap:textures[2],roughnessMap:textures[2],roughness:1,metalness:1,emissiveMap:textures[3],emissive:0xffffff,emissiveIntensity:0,vertexColors:true,side:T.DoubleSide,alphaTest:.46})
 const F=T.MathUtils.clamp
 const barrios=districts(d,floor),layout=frontage(d,floor),spill=spillTexture(layout.faces.concat(barrios.faces))
 scene.userData.spill=spill.image.data
 const nightStreet={value:0},showSpill={value:0}
 streetLighting(mat,nightStreet);for(const m of layers[3].children)streetLighting(m.material,nightStreet,spill,showSpill)
 mat.shadowSide=T.FrontSide;renderer.shadowMap.autoUpdate=false
 const families=new Map()
 for(const [zone,key,lod,n,count,lo,span,off] of d.meta){
  const bits=new Uint16Array(buff,off,n*3),rawUV=new Uint16Array(buff,off+n*6,n*2),color=new Uint8Array(buff,off+10*n,n*3),ii=new (n<65536?Uint16Array:Uint32Array)(buff,(off+13*n+3)&~3,count)
  const pos=new Float32Array(n*3),uv=new Float32Array(2*n)
  for(let i=0;i<pos.length;i++)pos[i]=lo[i%3]+bits[i]*span[i%3]/65535
  for(let i=0;i<uv.length;i++)uv[i]=rawUV[i]/65535
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(color,3,true));g.setIndex(new T.BufferAttribute(ii,1));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
  let mesh=new T.Mesh(g,mat);mesh.castShadow=zone!==4;mesh.receiveShadow=true;layers[zone].add(mesh);mesh.visible=false;mesh.userData.faces=count/3
  let k=zone+'/'+key
  if(!families.has(k))families.set(k,{zone,key,box:new T.Box3()})
  let f=families.get(k);f[lod]=mesh;f.box.union(g.boundingBox)
 }
 const quality=$('quality')
 function optimize(cam=camera){
  cam.updateMatrixWorld()
  const planes=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)),queue=[]
  const eco=quality.value==='eco'||!!(renderer.soft&&scene.userData.travel&&quality.value==='auto'),low=mobile||renderer.soft||eco
  showSpill.value=scene.userData.showSpill=Number(dark&&future.root.visible&&layers[0].visible&&layers[1].visible&&layers[2].visible)
  updateShops(cam,planes,dark,eco,layers[0].visible,layers[1].visible,low,layers)
   pav.update(cam,planes,low,eco)
  streetKit.update(cam,planes,low,eco,$('mobi').checked)
  const available=allowance(low,eco,[layers[3],sky,future.root])
  const reserve=future.root.visible?detail.budget(eco):{triangles:0,calls:0}
  let budget=available.triangles-reserve.triangles,calls=available.calls-reserve.calls
  layers[5].visible=layers[6].visible=layers[0].visible
  for(let f of families.values()){
   const {zone,key,box}=f
   for(let m of [f[0],f[1]])if(m)m.visible=false
   if(!layers[zone].visible||(!cam.isOrthographicCamera&&key==='mob'&&!$('mobi').checked))continue
   const dist=box.distanceToPoint(cam.position)
   if(!planes.intersectsBox(box)&&(low||dist>110))continue
   // Keep the blocks around the visitor ahead of the distant 18 de Julio skyline.
   const local=zone===1||zone===2
   f.distance=dist
   f.priority=dist+(local?(dist<100?2:dist<205?40:165):zone===4?75:0)
   if(zone===4&&selected>=54&&selected<=58)f.priority=-100
   queue.push(f)
  }
  queue.sort((a,b)=>a.priority-b.priority)
  for(let f of queue){
   if(calls<=0)break
   const near=f.distance<(f.zone===1?125:f.zone===2?100:190)*(eco?.75:1)
   const best=(!low&&f.zone!==2||near?f[0]:f[1])||f[0]||f[1]
   const chosen=best.userData.faces<=budget?best:f[1]
   if(!chosen||chosen.userData.faces>budget)continue
   chosen.visible=true;budget-=chosen.userData.faces;calls--
  }
 }
 const sky=new T.Mesh(new T.SphereGeometry(11800,14,8),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{night:{value:0},mist:{value:0},shade:{value:0}},vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 ray;uniform float night;uniform float mist;uniform float shade;
 void main(){vec3 n=normalize(ray);float k=smoothstep(-0.06,0.64,n.y);vec3 c=mix(mix(vec3(.66,.76,.80),vec3(.106,.353,.636),k),mix(vec3(.061,.071,.136),vec3(.003,.008,.028),k),night);float glow=pow(max(0.,1.-abs(n.y)*2.),4.);
 c+=night*glow*vec3(.048,.001,.025);c+=glow*mist*vec3(.045,.026,.051);
 c=mix(c,mix(vec3(.37,.44,.52),vec3(.036,.053,.094),night),shade*.72);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}))
 scene.add(sky)
 
 let rider=null
 const ride=$('ride')
 function exitFlight(){
  flight=false;rider=null;stage.classList.remove('cockpit','chase')
 }
 let dirty=true,run=false,dir=1,pos=0,flight=false,last=0,focus=new T.Vector3;
 let refresh=true
 const draw=()=>{dirty=refresh=true}
 quality.onchange=()=>{setup();renderer.shadowMap.needsUpdate=true}
 function setup(){let w=stage.clientWidth,h=stage.clientHeight;renderer.setPixelRatio(Math.min(quality.value==='eco'?.85:quality.value==='fine'?(mobile?1.55:2):mobile?1.22:1.55,devicePixelRatio));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw()}
 new ResizeObserver(setup).observe(stage);setup()
 const light=t=>{renderer.shadowMap.needsUpdate=true;sun.target.position.copy(t);sun.position.copy(t).add(new T.Vector3(-485,465,-335));focus.copy(t);draw()}
  let walking=false,yaw=0,pitch=0,lift=0,look=null,touch=null,ax=0,az=0,fast=false;
 const key=new Set(),stick=$('stick'),knob=$('knob'),canvas=renderer.domElement
 const grid=new Map,bin=(x,z)=>Math.floor(x/16)*1000+Math.floor(z/16)
 for(const w of d.walls){
  const xs=w[2].map(p=>p[0]),zs=w[2].map(p=>p[1])
  for(let x=Math.floor((Math.min(...xs)-1)/16);x<=Math.floor((Math.max(...xs)+1)/16);x++)
   for(let z=Math.floor((Math.min(...zs)-1)/16);z<=Math.floor((Math.max(...zs)+1)/16);z++){
    let i=x*1000+z;if(!grid.has(i))grid.set(i,[]);grid.get(i).push(w)
   }
 }
 function floor(x,z){
  let a=(x+.079*(-z))/1.003116,b=(-z-.079*x)/1.003116
  const qx=Math.max(Math.abs(a+96)-70,0),qz=Math.max(Math.abs(b-.4)-29,0)
  let u=F((x+360)/4,0,419.99),v=F((z+360)/4,0,159.99),i=Math.floor(u)+421*Math.floor(v),arr=d.floor
  let t=T.MathUtils.lerp(T.MathUtils.lerp(arr[i],arr[i+1],u%1),T.MathUtils.lerp(arr[i+421],arr[i+422],u%1),v%1)/100+.17
  let edge=Math.hypot(qx,qz)
  if(edge<18.9){
   let h=.37-.000456*(b-.5)**2
   if((Math.abs(a+147)<27||Math.abs(a+43)<27)&&Math.abs(Math.abs(b)-22)<9)h+=.22
   return edge>16.6?T.MathUtils.lerp(h,t,(edge-16.6)/2.3):h
  }return t
 }
 function solid(x,z,h){
  if(future.solidAt(x,z,h)||streetKit.solid(x,z,h)||future.root.visible&&(shopContact(x,z,h)||barrios.solid(x,z,h,layers)))return true
  if(detail.block(x,z,h,{people:$('people').checked,traffic:$('traffic').checked,parks:$('parks').checked}))return true
  if(x< -338||x>1300||z< -339||z>266)return true
  for(const [lo,hi,points] of grid.get(bin(x,z))||[]){
   if(h+.18<lo||h-1.51>hi)continue
   let inside=false
   for(let i=0,j=points.length-1;i<points.length;j=i++){
    let [a,b]=points[i],[c,e]=points[j],dx=c-a,dz=e-b
    if((b>z)!=(e>z)&&x<a+(z-b)*dx/dz)inside=!inside
    let t=F(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1)
    if((x-a-dx*t)**2+(z-b-dz*t)**2<.094)return true
   }
   if(inside)return true
  }return false
 }
 function resetStick(){touch=null;ax=az=0;knob.style.transform='translate(0,0)'}
 function clearKeys(){key.clear();look=null;resetStick()}
 window.addEventListener('blur',clearKeys)
 function leave(){if(!walking)return;walking=false;clearKeys();stage.classList.remove('walking');$('walk').textContent='Explorar';$('walk').setAttribute('aria-pressed','false');ct.enabled=true}
 function head(){
  camera.rotation.set(pitch,yaw,0,'YXZ')
  let bear=((Math.round(-yaw*180/Math.PI)%360)+360)%360
  $('bearing').style.transform='rotate('+(-bear)+'deg)'
  $('tele').textContent=(lift<.025?'A pie':(lift+1.68).toFixed(1).replace('.',',')+' m')+' · '+['N','NE','E','SE','S','SO','O','NO'][Math.round(bear/45)%8]
  if(camera.position.distanceTo(focus)>61)light(camera.position)
  draw()
 }
 function begin(x,z,tx,tz){
  pause();exitFlight();ct.enabled=false;walking=true;clearKeys()
  stage.classList.add('walking');$('walk').textContent='Salir';$('walk').setAttribute('aria-pressed','true');$('walk').blur()
  yaw=Math.atan2(x-tx,z-tz);pitch=.12;lift=0
  camera.position.set(x,walkLevel(x,z)+1.68,z);camera.fov=74;camera.updateProjectionMatrix();scene.fog.density=.00164;light(camera.position);head()
 }
 function spawn(){
  let [label,eye,t]=presets[selected],x=eye[0],z=eye[2]
  if(!flight&&selected>=55&&selected<=58){x=-155;z=5;t=[-95,8,7]}
  if(!flight&&(selected===0||selected===11)){x=-155;z=5;t=[-95,8,7]}
  if(flight){x=camera.position.x;z=camera.position.z;t=camera.getWorldDirection(new T.Vector3()).add(camera.position).toArray()}
  if(solid(x,z,floor(x,z)+1.68)){
   let safe=false
   for(let r=3;r<=72&&!safe;r+=3)for(let j=0;j<20;j++){
    let nx=x+r*Math.cos(.31416*j),nz=z+r*Math.sin(.31416*j)
    if(!solid(nx,nz,floor(nx,nz)+1.68)){x=nx;z=nz;safe=true;break}
   }
   if(!safe){x=-155;z=5;t=[-95,0,7]}
  }
  begin(x,z,t[0],t[2])
 }
 listen('walk',()=>walking?preset(selected):spawn())
 function move(dt){
  let p=camera.position,s=(fast||key.has('ShiftLeft')||key.has('ShiftRight'))?2.5:1,k=a=>Number(key.has(a))
  let turn=k('ArrowLeft')-k('ArrowRight'),tilt=k('ArrowUp')-k('ArrowDown')
  yaw+=turn*dt*1.55;pitch=F(pitch+tilt*dt*1.2,-1.48,1.49)
  let a=k('KeyD')-k('KeyA')+ax,b=k('KeyW')-k('KeyS')-az,up=k('KeyE')-k('KeyQ')
  if(!a&&!b&&!up&&!turn&&!tilt)return
  let speed=dt*s*(lift>1?10:4.7)/Math.max(1,Math.hypot(a,b))
  let dx=(a*Math.cos(yaw)-b*Math.sin(yaw))*speed,dz=(-a*Math.sin(yaw)-b*Math.cos(yaw))*speed
  let n=Math.ceil(Math.max(1,Math.abs(dx)*4,Math.abs(dz)*4,dt*s*36))
  for(let j=0;j<n;j++){
   let alt=F(lift+up*dt*s*8/n,0,155),nx=p.x+dx/n,nz=p.z+dz/n
   if(up&&!solid(p.x,p.z,walkLevel(p.x,p.z)+1.68+alt))lift=alt
   if(dx&&!solid(nx,p.z,walkLevel(nx,p.z)+1.68+lift))p.x=nx
   if(dz&&!solid(p.x,nz,walkLevel(p.x,nz)+1.68+lift))p.z=nz
  }
  p.y=walkLevel(p.x,p.z)+1.68+lift;head()
 }
 function land(){
  let p=camera.position
  if(solid(p.x,p.z,walkLevel(p.x,p.z)+1.68)){$('tele').textContent='Buscá suelo libre';return}
  lift=0;p.y=walkLevel(p.x,p.z)+1.68;head()
 }
 listen('land',land);listen('speed',()=>{fast=!fast;$('speed').classList.toggle('active',fast);$('speed').textContent=fast?'×2,5':'×1'})
 function steer(e){
  if(e.pointerId!==touch)return
  let r=stick.getBoundingClientRect(),x=(e.clientX-r.left-r.width*.5)/(.32*r.width),z=(e.clientY-r.top-r.height*.5)/(.32*r.height),scale=Math.max(1,Math.hypot(x,z))
  ax=x/scale;az=z/scale;knob.style.transform='translate('+ax*r.width*.32+'px,'+az*r.height*.32+'px)'
 }
 stick.onpointerdown=e=>{e.preventDefault();stick.setPointerCapture(e.pointerId);touch=e.pointerId;steer(e)}
 stick.onpointermove=steer;stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId===touch)resetStick()}
 for(let [id,code] of [['rise','KeyE'],['lower','KeyQ']]){
  let q=$(id);q.onpointerdown=e=>{e.preventDefault();q.setPointerCapture(e.pointerId);key.add(code)}
  q.onpointerup=q.onpointercancel=q.onlostpointercapture=()=>key.delete(code)
 }
 canvas.addEventListener('pointerdown',e=>{if(walking&&!look){canvas.setPointerCapture(e.pointerId);look=[e.pointerId,e.clientX,e.clientY]}})
 canvas.addEventListener('pointermove',e=>{if(walking&&look&&look[0]===e.pointerId){let f=2.92/Math.max(405,Math.min(innerWidth,stage.clientHeight*1.7));yaw-=(e.clientX-look[1])*f;pitch=F(pitch-(e.clientY-look[2])*f,-1.48,1.49);look=[e.pointerId,e.clientX,e.clientY];head()}})
 for(let ev of ['pointercancel','pointerup','lostpointercapture'])canvas.addEventListener(ev,e=>{if(look?.[0]===e.pointerId)look=null})
 window.addEventListener('keydown',e=>{
  if(!walking||e.target.matches('select,input')||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.code==='Escape'){preset(selected);return}
  if(e.code==='Space'){e.preventDefault();land();return}
  if(/^(Key[WASDEQ]|ShiftLeft|ShiftRight|Arrow(Up|Down|Left|Right))$/.test(e.code)){e.preventDefault();key.add(e.code)}
 })
 window.addEventListener('keyup',e=>key.delete(e.code))

 const future=buildFuture(scene,d,layers[3],stage)
 const pav=pavement(d,layers[3],future.root)
 const streetKit=installStreet(d,future.root,pav,layers)
 const walkLevel=(x,z)=>future.root.visible&&x>61&&x<1300&&z> -340&&z<265?pav.surface(x,z):floor(x,z)
 const updateShops=installLibertador(future.root,d,floor,layout,barrios),shopContact=streetContact(d)
 const field=climate(d.length,d.traj),air=atmosphere(future.root,field)
 scene.userData.climate=field;scene.userData.atmosphere=air.group
 const detail=cast(future.root,d,floor,draw,mobile,!!renderer.soft,(count,pending,errors)=>{
  $('assetsState').textContent=errors.length?'No se pudo cargar '+errors.map(key=>files[key]).join(', '):count+' de '+Object.keys(files).length+' modelos cargados'+(pending?' · Cargando…':'')
 })
 for(const [key,label] of Object.entries(files)){
  const a=document.createElement('a');a.href='./modelos/'+key+'.glb';a.download=key+'.glb';a.textContent=label+' ↓';$('assetsList').append(a)
 }
 detail.spots.push(...streetKit.crowd)
 const life=cityLife(future.root,d,floor,solid,pav)
 const traffic=$('traffic'),people=$('people')
 traffic.onchange=people.onchange=draw
 const clear=$('clear')
 listen('clear',()=>{
  const on=stage.classList.toggle('clean')
  clear.setAttribute('aria-label',on?'Mostrar controles':'Ocultar controles')
  clear.setAttribute('title',clear.getAttribute('aria-label'))
  clear.setAttribute('aria-pressed',String(on))
 })
 function reveal(){if(stage.classList.contains('clean'))clear.click()}
 window.addEventListener('keydown',e=>{if(e.code==='Escape')reveal()})
 let tomorrow=true
 const pairs=$('pairsel')
 pairs.innerHTML=d.sites.map((s,i)=>'<option value="'+i+'">'+(i+1)+' / 10 · '+s[0]+'</option>').join('')
 async function compare(){
  if(!photo.naturalWidth)await photo.decode()
  const [,x,y,w]=d.sites[+pairs.value],h=w*.75,X=573000+x-d.orig.este_m,Z=d.orig.norte_m-6137000-y
  const a=$('real').getContext('2d'),b=$('model').getContext('2d')
  a.drawImage(photo,(x+190-w/2)*2,(830-y-h/2)*2,w*2,h*2,0,0,800,600)
  const c=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,1,800);c.position.set(X,350,Z);c.up.set(0,0,-1);c.lookAt(X,0,Z)
  future.root.visible=false;sky.visible=false;const restoreStreet=nightStreet.value,restoreWx=air.enabled.value;air.enabled.value=0;nightStreet.value=0;const saved=focus.clone(),fog=scene.fog,vis=layers.map(q=>q.visible)
  try{
   layers.forEach(q=>q.visible=true);scene.fog=null;light(new T.Vector3(X,0,Z))
   renderer.setPixelRatio(1);renderer.setSize(800,600,false);optimize(c);renderer.render(scene,c)
   b.drawImage(renderer.domElement,0,0);$('escala').textContent=w+' × '+num(h)+' m'
  }finally{air.enabled.value=restoreWx;nightStreet.value=restoreStreet;future.root.visible=tomorrow;sky.visible=true;scene.fog=fog;layers.forEach((q,i)=>q.visible=vis[i]);light(saved);setup()}
 }
 pairs.value='0';pairs.onchange=compare
 for(let [id,k] of [['prevpair',-1],['nextpair',1]])listen(id,()=>{pairs.value=(+pairs.value+k+10)%10;compare()})
 const view=new IntersectionObserver(items=>{if(items[0].isIntersecting){view.disconnect();compare()}})
 view.observe($('pares'))
 const presets=[
 ['Salvo · Plaza Independencia',[-98,47,-45],[24,50,22]],['Salvo · coronación',[-15,81,-15],[22,80,20]],['Recova de la plaza',[-13,5,4],[16,8,26]],
 ['18 de Julio · oeste',[51,15,-5],[112,16,-8]],['18 de Julio · este',[161,16,-13],[96,15,-8]],
 ['Jockey Club',[90,16,4],[83,17,-22]],['Centro de Fotografía',[117,11,-.7],[123,15,-23]],['Cine Colonial y oficinas',[99,14,-18],[87,17,6]],['New York y La Torre',[108,18,-20],[133,19,3]],['Andes · vista aérea',[31,72,-67],[99,13,-5]],['Plaza Independencia',[-228,125,130],[-40,21,0]],['Salvo · vista oeste',[-96,33,58],[24,44,21]],['Andes – Convención',[35,35,1],[114,17,-10]],['Lapido · aérea',[168,54,-92],[246,25,17]],['Fabini · aérea',[415,103,58],[409,11,-88]],['Plaza Cagancha',[601,91,81],[673,15,-53]],['Intendencia',[971,93,-195],[1156,43,36]],['Desde Ejido',[1083,30,-85],[910,29,-71]],['Toda la zona',[300,905,910],[620,5,-102]]]
 presets.splice(0,0,
 ['Plaza · hacia el Salvo',[-155,11,-12],[-40,23,4]],
 ['Artigas y mausoleo',[-75,7.5,-25],[-96,8.2,7]],
 ['Puerta de la Ciudadela',[-168,5,9],[-193,7.2,8]],
 ['Palacio Rinaldi',[-26,9,5],[16,18,-22]],
 ['Torre Ejecutiva',[-117,10,26],[-131,23,89]],
 ['Anexo de la torre',[-97,5,164],[-120,6,137]],
 ['Palacio Estévez',[-64,4,35],[-68,6,72]],
 ['Radisson Victoria Plaza',[-96,14,25],[-78,31,-78]],
 ['Edificio Ciudadela',[-131,15,11],[-213,34,46]],
 ['Teatro Solís',[-198,2,84],[-223,6,130]],
 ['Jardines y fuentes',[-68,4,-7],[-43,2,-23]],
 ['Plaza · vista aérea',[-137,213,136],[-90,8,10]])
 presets.push(...d.nuevas,...d.cams)
 const entry=presets.length
 presets.push(
 ['Galerías de 18',[165,6.2,-13],[213,15,-17]],
 ['Terminal Fabini',[402,46,-49],[373,39,-68]],
 ['Sol del Entrevero',[400,54,-44],[372,47,-75]],
 ['Pasarela de Colonia',[406,57,-61],[425,39,-103]],
 ['Torres del Sur',[380,142,39],[447,119,130]],
 ['Radio Orbital',[449,102,7],[509,102,45]],
 ['Distrito violeta',[837,14,-67],[906,26,-72]],
 ['Andes y 18 de Julio',[55,4.4,-5],[105,13,-8.2]],
 ['Casco histórico',[-162,10,-8],[-36,20,5]],
 ['Cagancha · eje cívico',[635,21,-60],[675,20,-53]],
 ['Palacio Santos · fachada',[805,18,-55],[794,19,-79]],
 ['Intendencia · conjunto',[1114,45,-111],[1150,50,23]],
 ['Parada de aerotaxis',[379.5,38.5,-57],[373.5,37.3,-62]],
 ['A pie por las galerías',[146,4.55,-19.85],[171,6.2,-19.1]],
 ['Corredor aéreo',[167,24.9,-13],[210,24,-16]],
 ['Noche de lluvia',[210,6.5,-13.2],[270,12,-21]],
 ['Aerotaxi exterior',[152,20,-12],[210,17,-17]],
 ['Cabina del aerotaxi',[152,17,-12],[210,17,-17]])
 function street(s,b,h){
  const [x,,z]=avenue(d,s,b)
  return [x,floor(x,z)+h,z]
 }
 const pad=(s,b,h)=>[s+.079*b,34+h,b-.079*s]
 const park=(s,b,h)=>{const x=(s+.079*b)/1.003116,z=(b-.079*s)/1.003116;return [x,floor(x,z)+h,z]}
 presets.push(
  ['Ómnibus de 18',street(194.25,-10.3,1.62),street(201.05,-6.46,1.57)],
  ['Sombrero y la viajera',street(196.3,-8.5,1.37),street(199.58,-7.63,1.01)],
  ['Guardia de la terminal',pad(382.45,-27.1,2.05),pad(376.58,-32.15,1.16)],
  ['Arboleda de Fabini',park(390,-10.7,2.3),park(388,-26,3.62)],
  ['Patrulla de 18',street(208.52,10.15,1.42),street(214.2,8.47,1.11)],
  ['Caminata en la parada',street(197.0,-10.47,1.4),street(201.15,-8.05,1.04)],
  ['Viento en la avenida',street(228.8,-4.32,4.36),street(241.2,-6.92,4.82)],
  ['Chaparrones en 18',street(58,1.6,47),street(299,0,31)],
  ['Bajo la nube',street(272,-3.7,12),street(390,-1,14)],
  ['Libertador · desde Fabini',[433,floor(433,-166)+2.1,-166],[457,floor(457,-217)+4.7,-217]],
  ['Libertador · tramo norte',[477,floor(477,-263)+2.25,-263],[506,floor(506,-326)+6,-326]],
  ['Libertador · regreso',[502,floor(502,-332)+1.82,-332],[467,floor(467,-242)+6,-242]])
 presets.push(
  ['Libertador · comercios',[458.7,floor(458.7,-182)+1.87,-182],[469.6,floor(469.6,-190.6)+3.4,-190.6]],
  ['Libertador · balcones',[494,floor(494,-295)+2.05,-295],[477,floor(477,-314)+7.9,-314]],
  ['Libertador · de noche',[502.1,floor(502.1,-291.3)+1.86,-291.3],[502.6,floor(502.6,-271.1)+3.38,-271.1]])
 const barriosInicio=presets.length
 for(const [label,x,z,a,b,h,offset=1.9] of [
   ['San José · librería',178.7,93.8,186.4,101.1,2.92],
   ['Colonia · comercios',984.5,-185,992.3,-177.7,3.4],
   ['Soriano · viviendas',547.03,169.45,552.19,159,3.18],
   ['Convención · azoteas',168.36,155.92,181.48,160.93,10.21,16.32],
   ['Ejido · talleres',1103.6,190.1,1096.3,197.9,2.9],
   ['Mercedes · noche',887.9,-282,880.1,-289.3,3.76]
 ])presets.push([label,[x,floor(x,z)+offset,z],[a,floor(a,b)+h,b]])
 const visitors=presets.length
 presets.push(...stops(d,floor))
 const urban=presets.length
 presets.push(...streetKit.cameras)
 const custom=presets.length
 presets.slice(0,13).forEach(([label],i)=>{let b=document.createElement('button');b.textContent=label;b.onclick=()=>{preset(i);$('a3').scrollIntoView()};$('quick').appendChild(b)})
 const lamps=[]
 for(let [x,z] of [[-104,19],[-86,-6],[-186,8],[-36,12]]){
  const b=new T.PointLight(0xffc67d,0,36,1.6);b.position.set(x,6,z);scene.add(b);b.userData.plaza=true;lamps.push(b)
 }
 for(let s of [-1,1])for(let x of [64,87,116,147]){
  const bulb=new T.PointLight(0xffb765,0,15,1.7);bulb.position.set(x-s*.46,7.2+(x-60)*.023,-s*5.82-x*.079);scene.add(bulb);lamps.push(bulb)
 }
 let test=null,firstFrame=false
 let dark=false,clock=0,previousMotion=-1000
 const motion=$('motion'),mist=$('mist'),audio=ambience($('audio'))
 motion.checked=!matchMedia('(prefers-reduced-motion: reduce)').matches
 motion.onchange=()=>{previousMotion=-1000;draw()}
 const wx=weatherPanel(field,d,()=>clock,draw,time,(distance,play)=>{
  pause();pos=distance;dir=1;$('rev').innerText='Hacia Ejido →'
  if(play)$('play').click()
  else fly()
 })
 mist.onchange=()=>time(dark)
 let onscreen=true
 new IntersectionObserver(es=>{onscreen=es[0].isIntersecting;audio.screen(onscreen);if(onscreen)draw();else if(test?.active()&&run)pause()}).observe(stage)
 function time(n){
  dark=n;scene.userData.mist=mist.checked;sky.material.uniforms.mist.value=scene.userData.mist?1:0
  nightStreet.value=n&&tomorrow?1:0;future.road.visible=n;scene.userData.future=tomorrow
  future.root.visible=tomorrow;streetKit.era(tomorrow);renderer.shadowMap.needsUpdate=true
  $('night').innerText=n?'☀ Día':'☾ Noche'
  mat.emissiveIntensity=n?1.78:0;sun.intensity=n?.27:2.16;hemi.intensity=n?.29:1.65
  hemi.color.setHex(n?0x82abff:0xe3eeff);hemi.groundColor.setHex(n?0x756899:0xcbc1b9)
  sun.color.setHex(n?0x92b5fa:0xffe7c7);scene.fog.color.setHex(n?(mist.checked?0x574968:0x303554):haze);sky.material.uniforms.night.value=Number(n)
  lamps.forEach(b=>b.intensity=n?(b.userData.plaza?95:20):0);draw()
 }
 listen('night',()=>time(!dark))
 for(const [id,isNext] of [['now',false],['next',true]])listen(id,()=>{
   tomorrow=isNext
   $('now').setAttribute('aria-pressed',String(!tomorrow));$('next').setAttribute('aria-pressed',String(tomorrow))
   time(dark);ride.disabled=!tomorrow;if(flight)fly();$(id).blur()
 })
 for(let i=entry;i<custom;i++){
   const el=document.createElement('button');el.textContent=presets[i][0];el.onclick=()=>{preset(i);$('a3').scrollIntoView()};$('newspots').appendChild(el)
 }
 $('mobi').onchange=()=>{renderer.shadowMap.needsUpdate=true;draw()}
 $('parks').onchange=()=>{layers[7].visible=$('parks').checked;renderer.shadowMap.needsUpdate=true;draw()}
 for(const [id,dir] of [['backF',-1],['nextF',1]])listen(id,()=>preset((selected+dir+presets.length)%presets.length))
 for(let i=31;i<59;i++){
  let b=document.createElement('button');b.textContent=presets[i][0];b.onclick=()=>{preset(i);$('a3').scrollIntoView()}
  $(i<39?'fab':i<48?'paz':i<55?'ejido':'bay').appendChild(b)
 }
 const front=$('front')
 function showFront(){
  let list=d.front.filter(r=>r.slice(0,4).join(' ').toLocaleLowerCase().includes($('filterF').value.toLocaleLowerCase()))
  front.replaceChildren()
  for(let [nm,pad,sty,pg,h,eye,target] of list){
   let tr=document.createElement('tr')
   for(let value of [nm,pad,sty,pg?'IM · pág. '+pg:'Estimada',num(h)+' m']){
    let td=document.createElement('td');td.textContent=value;tr.appendChild(td)
   }
   tr.tabIndex=0;tr.onclick=()=>{selected=31;$('spot').selectedIndex=-1;orbit(eye,target);$('status').textContent=nm+' · Padrón '+pad;$('a3').scrollIntoView();if(presets.length===custom)$('spot').add(new Option(nm,presets.length))
    selected=custom;presets[selected]=[nm,eye,target];$('spot').options[selected].text=nm;$('spot').selectedIndex=selected}
   tr.onkeydown=e=>{if(e.key==='Enter')tr.click()};front.appendChild(tr)
  }
  $('nF').textContent=list.length+' de '+d.front.length
 }
 $('filterF').oninput=showFront;showFront()
 $('only').onchange=()=>{for(let [k,id] of [null,'zb','zc',null,'marks'].entries())if(id){layers[k].visible=!$('only').checked&&$(id).checked;$(id).disabled=$('only').checked}renderer.shadowMap.needsUpdate=true;draw()}
 document.querySelectorAll('#modelos tbody tr').forEach((tr,i)=>{tr.style.cursor='pointer';tr.onclick=()=>{const p=d.pilot[i];if(!i)preset(12);else{let [x,y,z]=p.camera;orbit([x,y,z],p.target)}$('a3').scrollIntoView()}})
 
 $('spot').innerHTML=presets.map((v,i)=>'<option value="'+i+'">'+v[0]+'</option>').join('')
 function pause(){test?.cancel();run=false;$('readSpeed').textContent='0';draw();$('play').innerText='▶ Recorrer'}
 function orbit(eye,t){leave();pause();exitFlight();ct.enabled=true;ct.maxPolarAngle=Math.PI*.93;camera.fov=selected>=entry&&selected<custom?(camera.aspect<1?82:68):selected===56?13:selected===57||selected===58?32:selected>=31&&selected<59?(camera.aspect<1?80:64):selected>=59?56:selected===0?57:selected===12?58:selected<22?62:48;camera.updateProjectionMatrix();scene.fog.density=selected>=54&&selected<=58?.000108:eye[1]>500?.00048:.00124;ct.target.set(...t);camera.position.set(...eye);if(camera.aspect<1&&selected<31){if(selected===12&&eye[0]===-98){camera.position.set(-136,44,-9)}else if(selected===0){camera.position.set(-161,10,-6);ct.target.set(-42,22,7)}else if(selected!==15&&selected!==16){camera.position.sub(ct.target).multiplyScalar(1.08).add(ct.target)}}ct.update();light(ct.target);$('status').textContent='Arrastrá para mirar alrededor'}
 function preset(i){selected=i;
  if(i>=entry+18&&i<custom&&!tomorrow)$('next').click()
  if(i>=entry+30&&i<custom)time(i===entry+32||i===barriosInicio+5||i===urban+4)
  if(i===entry+15||i===entry+24){wx.reset('manual',2115,true);time(true)}
  if(i===entry+25||i===entry+26){
   wx.reset();time(false);pos=i===entry+25?0:272;dir=1
   $('track').value=pos;$('dist').textContent=pos+' m';$('rev').innerText='Hacia Ejido →'
  }
  document.querySelectorAll('#newspots button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j+entry)))
  $('spot').value=i
  if(i===entry+16||i===entry+17){
   pause()
   if(!tomorrow)$('next').click()
   pos=158;dir=1;$('rev').innerText='Hacia Ejido →';ride.value=i===entry+16?'taxi':'cabina'
   fly();return
  }
  orbit(...presets[i].slice(1))
  if(i>=entry+18&&i<custom){
   camera.fov=i>=urban?(camera.aspect<1?81:62):i>=visitors?(i>=visitors+4?Math.min(115,Math.max(51,115*Math.atan(.54/camera.aspect))):Math.min(88,Math.max(49,115*Math.atan(.29/camera.aspect)))):i>=barriosInicio?(camera.aspect<1?82:67):(camera.aspect<1?[80,66,88,80,76,77,81,75,74,80,80,80,78,80,78]:[53,49,50,50,54,49,54,56,59,66,67,67,65,66,64])[i-entry-18]
   camera.updateProjectionMatrix();draw()
  }}
 $('spot').onchange=()=>preset(+$('spot').value);listen('home',()=>preset(urban));listen('top',()=>{let t=presets[selected][2];orbit([t[0],360,t[2]+.05],t)})
 document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden&&test?.active())pause();draw()})
 const path=new T.CatmullRomCurve3(d.traj.map(a=>new T.Vector3(...a)));path.arcLengthDivisions=1200
 function fly(){leave()
 const mode=tomorrow?ride.value:'normal'
 if(mode!=='normal'){
   const nextIndex=entry+(mode==='cabina'?17:16)
   if(nextIndex!==selected){
    selected=nextIndex;$('spot').value=selected
    document.querySelectorAll('#newspots button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j+entry===selected)))
   }
 }
 stage.classList.toggle('cockpit',mode==='cabina');stage.classList.toggle('chase',mode==='taxi')
 camera.fov=camera.aspect<1?78:mode==='cabina'?79:66;camera.updateProjectionMatrix();flight=true;ct.enabled=false;scene.fog.density=.0026
 let f=pos/d.length,p=path.getPoint(f),v=path.getTangent(f);v.y=0;v.normalize().multiplyScalar(dir)
 const height=parseFloat($('high').value),speed=+$('vel').value
 const ahead=path.getPoint(F(f+dir*11/d.length,0,1)),a=path.getTangent(F(f+dir*5/d.length,0,1)).multiplyScalar(dir)
 a.y=0;a.normalize()
 let bank=F((v.x*a.z-v.z*a.x)*speed*.038,-.235,.235)
 rider=null;camera.position.copy(p);camera.position.y+=height
 if(mode==='taxi'){
   rider=[p.x,p.y+height-.86,p.z,Math.atan2(v.z,v.x),bank]
   camera.position.addScaledVector(v,camera.aspect<1?-9.7:-8.45);camera.position.y+=2.36
   camera.lookAt(p.x+v.x*7,p.y+height-.52,p.z+v.z*7)
 }else if(mode==='cabina'){
   if(Math.abs(f-F(f+dir*11/d.length,0,1))<.003)ahead.copy(p).addScaledVector(v,11)
   camera.lookAt(ahead.x,ahead.y+height-.24,ahead.z);camera.rotateZ(bank*.52)
 }else camera.lookAt(camera.position.clone().add(v))
 if(camera.position.distanceTo(focus)>103)light(p)
 $('track').value=pos;$('dist').textContent=Math.round(pos)+' m';let seg=d.widths.find(r=>r.secciones[2].utm[0]+r.longitud_eje_m*.25>d.orig.este_m+p.x)||d.widths.at(-1)
 const crossing=dir>0?seg.hasta:seg.desde
 $('destination').textContent=crossing
 $('readSpeed').textContent=run?Math.round(speed*3.6):0
 $('readHeight').textContent=height
 $('leftMeters').textContent=Math.round(dir>0?d.length-pos:pos)
 $('routeFill').style.width=(100*(dir>0?f:1-f))+'%'
 $('status').textContent=(dir===1?seg.desde+' → '+seg.hasta:seg.hasta+' → '+seg.desde)+' · '+(seg.calzada_m?num(seg.calzada_m)+' m de calzada':'plaza');draw()}
 ride.onchange=()=>{fly();ride.blur()}
 $('vel').onchange=()=>{if(flight)fly()}
 listen('play',()=>{if(run){pause();return}if(dir==1&&pos>=d.length)pos=0;if(dir<0&&pos<=0)pos=d.length;run=true;fly();$('play').innerText='Ⅱ Pausa'})
 pos=48;$('track').value=48;$('dist').textContent='48 m';$('track').max=d.length;$('track').oninput=()=>{pause();pos=+$('track').value;fly()};$('high').onchange=fly
 listen('rev',()=>{dir=-dir;if(dir<0&&pos<=0)pos=d.length;else if(dir>0&&pos>=d.length)pos=0;$('rev').innerText=dir==1?'Hacia Ejido →':'← A la plaza';fly()})
 for(let [k,id] of ['za','zb','zc',null,'marks'].entries())if(id)$(id).onchange=()=>{layers[k].visible=$(id).checked;renderer.shadowMap.needsUpdate=true;draw()}
 $('sun').onchange=()=>{renderer.shadowMap.enabled=sun.castShadow=$('sun').checked;renderer.shadowMap.needsUpdate=true;draw()}
 listen('full',async()=>{
  function expand(){let on=$('a3').classList.toggle('expanded');$('full').textContent=on?'Salir':'Ampliar';document.body.style.overflow=on?'hidden':''}
  if(document.fullscreenElement)await document.exitFullscreen()
  else if($('a3').classList.contains('expanded')||!$('a3').requestFullscreen)expand()
  else try{await $('a3').requestFullscreen()}catch{expand()}
 })
 document.onfullscreenchange=()=>{$('full').textContent=document.fullscreenElement?'Salir':'Ampliar'}
 ct.addEventListener('change',draw);ct.addEventListener('end',()=>{if(ct.target.distanceTo(focus)>60)light(ct.target)})
 window.addEventListener('keydown',e=>{if(walking||e.target.matches('input,select,button'))return;if(e.code=='Space'){e.preventDefault();$('play').click()}if(e.key==='Escape'&&flight)preset(0)})
 function startTest(){
  if(!tomorrow){tomorrow=true;$('now').setAttribute('aria-pressed','false');$('next').setAttribute('aria-pressed','true');ride.disabled=false}
  motion.checked=traffic.checked=people.checked=true
  for(const id of ['only','za','zb','zc','parks','marks','mobi']){
   const el=$(id);el.checked=id!=='only';el.onchange()
  }
  mist.checked=false
  clock=0;previousMotion=-1000;wx.reset('manual',2115,true);time(true)
  dir=1;pos=0;ride.value='cabina';$('rev').innerText='Hacia Ejido →'
  $('high').selectedIndex=1;$('vel').value='40';firstFrame=true
  run=true;fly();$('play').innerText='Ⅱ Pausa';$('a3').scrollIntoView()
 }
 test=benchmark($('testStart'),$('testResult'),async()=>{
  leave();run=false;draw();$('play').innerText='▶ Recorrer'
  return detail.preload()
 },startTest,pause)
 for(const el of document.querySelectorAll('#a3 button,#a3 select,#a3 input')){
  if(el.id==='testStart')continue
  el.addEventListener(el.matches('button')?'click':'input',()=>{if(test.active())pause()},true)
 }
 function animate(now){
  if(firstFrame){last=now;firstFrame=false}
  let testDone=false
  if(onscreen&&tomorrow&&motion.checked&&!document.hidden){
   clock+=Math.min(.55,Math.max(0,(now-last)*.001))
   const rate=quality.value==="eco"?12:renderer.soft?15:mobile?25:40
   if(now-previousMotion>=1000/rate-1||dirty){
    previousMotion=now;if(future.tick(clock))refresh=true;dirty=true
   }
  }
  if(!onscreen||document.hidden){last=now;requestAnimationFrame(animate);return}
  if(walking)move(Math.min(renderer.soft?.20:.08,(now-last)/1000));if(run){pos=T.MathUtils.clamp(pos+dir*Math.min(.55,Math.max(0,(now-last)/1000))*+$('vel').value,0,d.length);fly();if(dir<0?pos<=0:pos>=d.length){testDone=test.active();if(!testDone)pause()}}
 last=now;if(dirty){
  const changed=wx.update(tomorrow,camera,dark)
  air.update(camera,dark,tomorrow,changed)
  const rainHere=tomorrow?field.sample(camera.position.x,camera.position.z)*(1-smooth((camera.position.y-68)/24)):0
  const shade=tomorrow?field.sample(camera.position.x,camera.position.z,1)*(1-smooth((camera.position.y-68)/24)):0
  const fog=mist.checked?1:rainHere
  scene.userData.cover=shade
  scene.userData.mist=mist.checked
  scene.userData.rainDensity=rainHere
  sky.material.uniforms.mist.value=fog
  sky.material.uniforms.shade.value=shade
  sun.intensity=dark?.27:2.16-.86*shade
  hemi.intensity=dark?.29:1.65+.18*shade
  scene.fog.color.setHex(dark?(mist.checked?0x574968:0x303554):haze).lerp(new T.Color(dark?0x424d70:0x95aabd),rainHere)
  scene.userData.travel=run;scene.userData.reuse=!refresh;if(refresh)optimize();refresh=false;sky.position.copy(camera.position)
  const fogDefault=scene.fog.density
  scene.fog.density*=1+.8*fog
  streetKit.lights(clock)
  const activity=tomorrow?life.tick(clock,camera,{traffic:traffic.checked,people:people.checked,night:dark,eco:quality.value==='eco'||!!(renderer.soft&&run&&quality.value==='auto'),rain:rainHere,field,rider,detail,parks:$('parks').checked}):null
  audio.update(run?+$('vel').value:0,activity?.nearest??200,rainHere,dark,flight&&tomorrow&&ride.value!=='normal')
  if(!renderer.soft)scene.traverseVisible(air.attach)
  renderer.render(scene,camera);test.frame(now,renderer.info.render,testDone);if(testDone){pause();requestAnimationFrame(draw)}scene.fog.density=fogDefault;future.glow(renderer.domElement);dirty=false;$('stats').textContent=(renderer.soft?'Modo compatible · ':'')+renderer.info.render.triangles.toLocaleString('es-UY')+' triángulos · '+renderer.info.render.calls+' llamadas'}requestAnimationFrame(animate)}
 window.addEventListener('resize',()=>{if(flight)fly()})
 const scenes=['galerias','fabini','sol','pasarela','torres','radio','ejido','andes','casco','cagancha','santos','municipal','parada','vereda','aereo','lluvia','taxi','cabina','omnibus','sombrero','guardia','arboleda','patrulla','caminata','viento','clima','chaparron','libertador','libertador-norte','libertador-regreso','comercios','balcones','libertador-noche','san-jose','colonia','soriano','convencion','ejido-sur','mercedes-noche','neon-patch','neon-shadow','ironclad','inventor','colossus','desert-tread','cruce','cordon','terminal','carga','semaforos','encuentro']
 function openView(initial=false){
  if(location.hash==='#prueba'){
   wx.reset();time(false);preset(entry+17);$('testStart').scrollIntoView({block:'center'});return
  }
  const index=scenes.indexOf(location.hash.slice(1))
  if(!initial && index<0)return
  if(index>=0&&!tomorrow)$('next').click()
  if(initial)wx.reset()
  time(index>=0&&index<8||(index>=12&&index<=18)||index===20||index===24)
  preset(index<0?urban:entry+index)
  if(!initial)$('a3').scrollIntoView()
 }
 addEventListener('hashchange',()=>openView())
 future.tick(0);openView(true);animate(0);$('load').style.display='none'
 // Local, same-origin interface. Each caller owns its own added objects.
 window.ModeloCentro=Object.freeze({
  version:1,scene,camera,precargar:detail.preload,
  estado:()=>({metros:pos,segundos:clock,modo2127:tomorrow,noche:dark,enVuelo:flight,enMarcha:run,
   lluvia:field.sample(camera.position.x,camera.position.z),humedad:field.humidityAt(camera.position.x,camera.position.z)}),
  suelo:(x,z)=>walkLevel(x,z),ocupado:(x,y,z)=>solid(x,z,y),
  situar(metros,altura=14,sentido=1){
   if(!Number.isFinite(metros)||![12,14,16,45].includes(altura)||![1,-1].includes(sentido))throw RangeError('Posición de vuelo inválida')
   pause();pos=F(metros,0,d.length);dir=sentido
   $('rev').innerText=dir===1?'Hacia Ejido →':'← A la plaza'
   $('high').value=altura+' m';fly()
  },
  refrescar:draw
 })
 window.dispatchEvent(new Event('centro-listo'))
}
(async()=>{try{d=JSON.parse(new TextDecoder().decode(await unzip(rawData)));info();await world()}catch(e){console.error(e);$('load').innerText='No se pudo iniciar el visor 3D. Abrí este archivo en un navegador con WebGL 2. '+e.message}})()
