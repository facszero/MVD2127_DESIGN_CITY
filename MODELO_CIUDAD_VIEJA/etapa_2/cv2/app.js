import * as T from 'three'
import {renderEngine,read} from './render.js'
const $=id=>document.getElementById(id)
const icons={fly:'M21 3 3 11l8 2 2 8Z M11 13 21 3',walk:'M15 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M6 13l2-5 5-1 3 5 4 1 M13 7l-2 7 5 3 1 5 M11 14 9 19l-4 2',map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15M15 6v15',play:'M6 3 20 12 6 21Z',pause:'M7 4h3v16H7zM15 4h3v16h-3z',help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9a3 3 0 1 1 4 2.82q-1 .5-1 2M12 17h.01',full:'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6',close:'M6 6l12 12M18 6 6 18',down:'M6 9l6 6 6-6'}
const svg=id=>'<svg viewBox="0 0 24 24"><path d="'+icons[id]+'"/></svg>'
document.querySelectorAll('[data-svg]').forEach(b=>{b.innerHTML=svg(b.dataset.svg)+b.innerHTML;if(b.dataset.svg==='close')b.onclick=()=>b.closest('dialog').close()})
let camera=new T.PerspectiveCamera(56,1,.19,7800),pos=camera.position,fly=true,yaw=0,pitch=-.3,dirty=true,tour=false,distance=0,up=0,sx=0,sy=0,keys=new Set,drag=null,stick=null,engine,stats,base,streets,walls,grid,route,plan,now=0,tm
const min=Math.min,max=Math.max,clamp=(v,l,h)=>min(h,max(l,v)),coarse=matchMedia('(pointer:coarse)').matches||innerWidth<800
const groups=new Map
async function get(url,zip=false){
 const r=await fetch(url)
 if(!r.ok)throw Error(url+' · '+r.status)
 let v=zip?await r.arrayBuffer():await r.json()
 if(zip&&new Uint8Array(v)[0]===31)v=await new Response(new Blob([v]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 document.querySelector('progress').value++
 return v
}
function inside(x,z,p){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  let [a,b]=p[j],[c,d]=p[i]
  if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
function floor(x,z){
 const g=base.grid,u=clamp((x-g.x0)/g.paso,0,g.nx-1.001),v=clamp((z-g.z0)/g.paso,0,g.nz-1.001)
 let f=u%1,b=v%1,i=Math.floor(u)+Math.floor(v)*g.nx
 return ((1-b)*((1-f)*grid[i]+f*grid[i+1])+b*((1-f)*grid[i+g.nx]+f*grid[i+g.nx+1]))/100
}
function nearby(x,z){return groups.get(Math.floor(x/32)+','+Math.floor(z/32))||[]}
function block(x,z,r=.39){
 for(const j of nearby(x,z)){
  let p=walls[j][2]
  if(inside(x,z,p)||inside(x-r,z,p)||inside(x+r,z,p)||inside(x,z-r,p)||inside(x,z+r,p))return true
 }
 return false
}
function allowed(x,z){return x<550&&inside(x,z,base.coast)&&!block(x,z)}
function nearest(x,z){
 if(allowed(x,z))return [x,z]
 for(let r=1;r<95;r+=1.3)for(let i=0;i<32;i++){let a=x+r*Math.cos(i*.19635),b=z+r*Math.sin(i*.19635);if(allowed(a,b))return [a,b]}
 let best=Infinity,result
 for(let s of streets)for(let p of s[6]){let d=Math.hypot(p[0]-x,p[1]-z);if(d<best&&allowed(...p)){best=d;result=p}}
 return result||[-440,13]
}
function move(dx,dz){
 let n=max(1,Math.ceil(Math.hypot(dx,dz)/(fly?4:.26)))
 for(let j=0;j<n;j++){
  const x=clamp(pos.x+dx/n,-2520,560),z=clamp(pos.z+dz/n,-1090,1040)
  if(fly||allowed(x,pos.z))pos.x=x
  if(fly||allowed(pos.x,z))pos.z=z
 }
 if(fly)pos.y=max(pos.y,floor(pos.x,pos.z)+2.2)
 else pos.y=floor(pos.x,pos.z)+1.67
 dirty=true
}
function message(s,ms=3500){$('hint').textContent=s;$('hint').classList.add('show');clearTimeout(tm);tm=setTimeout(()=>$('hint').classList.remove('show'),ms)}
function setMode(v,adjust=true){
 stop();fly=v;$('lift').hidden=!v;$('fly').classList.toggle('on',v);$('walk').classList.toggle('on',!v)
 if(adjust){
  let [x,z]=v?[pos.x,pos.z]:nearest(pos.x,pos.z)
  pos.set(x,floor(x,z)+(v?48:1.67),z)
  pitch=v?-.5:.035;dirty=true
 }
}
function look(x,y,z){yaw=Math.atan2(x-pos.x,-(z-pos.z));pitch=Math.atan2(y-pos.y,Math.hypot(x-pos.x,z-pos.z));dirty=true}
function jump(i){
 setMode(true,false)
 const [name,x,z,h,a,b,dh]=base.places[i]
 pos.set(x,floor(x,z)+h,z)
 look(a,floor(a,b)+dh,b)
 if(i===0&&innerWidth<680){pitch=-.45;pos.y+=55}
 $('place').textContent=name
 if($('dest').open)$('dest').close()
 history.replaceState(null,'','#'+slugs[i])
}
function stop(){if(tour){tour=false;$('tour').innerHTML=svg('play');$('tour').classList.remove('on');$('tour').setAttribute('aria-label','Continuar el recorrido')}}
function path(d){
 let u=clamp(d/2,0,route.length-1.00001),i=Math.floor(u),v=u-i
 return [0,2].map(j=>route[i][j]*(1-v)+route[i+1][j]*v)
}
function play(){
 if(tour){stop();return}
 setMode(true,false);if(distance>=base.length-1)distance=0
 tour=true;$('tour').innerHTML=svg('pause');$('tour').classList.add('on');$('tour').setAttribute('aria-label','Pausar recorrido')
 $('place').textContent='Sarandí · Vuelo guiado'
}
function input(dt){
 if(tour){
  distance=min(base.length,distance+dt*12)
  let [x,z]=path(distance),[a,b]=path(distance+28)
  pos.set(x,floor(x,z)+14,z)
  if(distance<base.length-1)look(a,floor(a,b)+9,b)
  else{stop();message('Llegaste al extremo de Sarandí')}
  dirty=true;return
 }
 const k=(a,b)=>Number(keys.has(a)||keys.has(b))
 let f=sy+k('KeyW','ArrowUp')-k('KeyS','ArrowDown'),s=sx+k('KeyD','ArrowRight')-k('KeyA','ArrowLeft')
 let h=up+k('KeyE','Equal')-k('KeyQ','Minus')
 if(!s&&!f&&(!fly||!h))return
 let spd=dt*(fly?clamp((pos.y-floor(pos.x,pos.z))*.43,14,110):4.1)*(keys.has('ShiftLeft')?2.4:1)/max(1,Math.hypot(s,f))
 move((f*Math.sin(yaw)+s*Math.cos(yaw))*spd,(-f*Math.cos(yaw)+s*Math.sin(yaw))*spd)
 if(fly&&h)pos.y=clamp(pos.y+h*dt*max(11,(pos.y-floor(pos.x,pos.z))*.8),floor(pos.x,pos.z)+2.2,665)
 if(!tour&&Math.hypot(s,f)>0)$('place').textContent='Exploración libre'
}
const slugs=['bahia','matriz','cabildo','puerta','sarandi','zabala','mercado','aduana','brou','rambla','escollera','independencia','union']
function events(){
 const c=$('scene')
 $('fly').onclick=()=>setMode(true);$('walk').onclick=()=>setMode(false);$('tour').onclick=play
 $('locations').onclick=()=>{stop();$('dest').showModal()}
 $('help').onclick=()=>{stop();$('metrics').textContent=engine.type+' · '+(stats?.triangles||0).toLocaleString('es-UY')+' triángulos · '+(stats?.calls||0)+' llamadas en el último cuadro.';$('about').showModal()}
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{message('Abrí el enlace en Chrome para usar pantalla completa.')} }
 for(let [i,p] of base.places.entries()){
  let b=document.createElement('button');b.innerHTML='<small>'+['BAHÍA','MATRIZ','PATRIMONIO','ACCESO','PEATONAL','JARDINES','MERCADO','PUERTO','FINANCIERO','COSTA','FARO','CENTRO','CONTROL'][i]+'</small>'+p[0];b.onclick=()=>jump(i);$('links').append(b)
 }
 for(let dialog of document.querySelectorAll('dialog'))dialog.addEventListener('click',e=>{if(e.target===dialog&&e.offsetX<0)dialog.close()})
 c.onpointerdown=e=>{if(drag)return;stop();c.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY]}
 c.onpointermove=e=>{
  if(!drag||drag[0]!==e.pointerId)return
  yaw+=(e.clientX-drag[1])*.0042;pitch=clamp(pitch-(e.clientY-drag[2])*.0042,-1.54,1.32)
  drag=[e.pointerId,e.clientX,e.clientY];dirty=true
 }
 c.onlostpointercapture=()=>drag=null
 c.onwheel=e=>{e.preventDefault();stop();if(fly){let f=floor(pos.x,pos.z);pos.y=f+clamp((pos.y-f)*Math.exp(e.deltaY*.0012),2.2,640);dirty=true}else move(Math.sin(yaw)*(-e.deltaY*.016),Math.cos(yaw)*e.deltaY*.016)}
 let pad=$('joystick')
 function padMove(e){
  if(e.pointerId!==stick)return
  const b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,r=max(33,Math.hypot(x,y))
  sx=x/r;sy=-y/r;$('stick').style.transform='translate('+sx*31+'px,'+(-sy*31)+'px)'
 }
 pad.onpointerdown=e=>{stop();stick=e.pointerId;pad.setPointerCapture(stick);padMove(e)};pad.onpointermove=padMove
 pad.onlostpointercapture=()=>{sx=sy=0;stick=null;$('stick').style.transform=''}
 for(let id of ['up','low']){
  let b=$(id);b.onpointerdown=e=>{stop();b.setPointerCapture(e.pointerId);up=id==='up'?1:-1;if(fly){pos.y=clamp(pos.y+up*1.5,floor(pos.x,pos.z)+2.2,665);dirty=true}}
  b.onlostpointercapture=()=>up=0
 }
 addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return
  if(e.code==='KeyM')return openMap()
  if(e.code==='Space'&&!e.repeat){e.preventDefault();play();return}
  if(/^(Key[QEWASD]|Arrow|Equal|Minus|Shift)/.test(e.code)){stop();keys.add(e.code);e.preventDefault()}
 })
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();sx=sy=up=0;drag=null})
 addEventListener('resize',resize)
 $('mini').onclick=$('openmap').onclick=openMap
}
function resize(){
 camera.fov=innerWidth<innerHeight?70:56;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();engine.resize();dirty=true
 if($('map').open)drawMap()
}
let selected,zoom=1,center=[-1050,0],mapXY,ortho=false
let photo=new Image()
function drawMap(mini=false){
 let canvas=$(mini?'radar':'maparea'),ctx=canvas.getContext('2d')
 if(!mini){canvas.width=canvas.clientWidth*2;canvas.height=canvas.clientHeight*2}
 const w=canvas.width,h=canvas.height,[X,Z]=mini?[pos.x,pos.z]:center
 const k=mini?.24:min(w/2570,h/1800)*zoom
 const tx=w/2-X*k,tz=h/2-Z*k
 if(!mini)mapXY=(x,z)=>[(x*2-tx)/k,(z*2-tz)/k]
 ctx.setTransform(k,0,0,k,tx,tz);ctx.fillStyle='#184852';ctx.fillRect(-15000,-15000,30000,30000)
 function poly(points,fill,stroke,width=1){
  ctx.beginPath();points.forEach(([x,z],j)=>j?ctx.lineTo(x,z):ctx.moveTo(x,z))
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
 }
 poly(base.coast,'#365b60','#ade7d7',1.8/k)
 if(ortho&&!mini&&photo.naturalWidth)ctx.drawImage(photo,-2323.4459,-989.9365,2300,1840)
 if(!mini&&plan)for(const ring of plan)poly(ring,ortho?'#74fbd232':'#588082',ortho?'#92ffddbe':null,1.2/k)
 for(const s of streets)poly(s[6],null,s===selected?.road?'#ffbc55':s[2]==='PEATONAL'?'#89ffcc':ortho?'#fff8':'#c4d9d9',(s===selected?.road?6:mini?1.8:2.1)/k)
 poly(base.seam,null,'#ffbd6c',2/k)
 if(!mini){
  for(let {x,z} of base.axes){ctx.fillStyle='#ffb24a';ctx.beginPath();ctx.arc(x,z,5/k,0,7);ctx.fill()}
  for(let i of [1,5,6,7,9,10]){
   const p=base.places[i];let a=p[4],b=p[5]
   if((i===6||i===7)&&k<.55&&i===7)continue
   ctx.textAlign=i===10?'left':'center';ctx.font='bold '+25/k+'px system-ui';ctx.lineWidth=5/k;ctx.strokeStyle='#152d34';ctx.fillStyle='white';ctx.strokeText(p[0],a,b);ctx.fillText(p[0],a,b)
  }
  if(selected){ctx.fillStyle='#ffc366';ctx.beginPath();ctx.arc(selected.x,selected.z,10/k,0,7);ctx.fill()}
 }
 ctx.translate(pos.x,pos.z);ctx.rotate(yaw);ctx.scale(1/k,1/k)
 poly([[-12,13],[0,-21],[12,13],[0,8],[-12,13]],'#ffd264','#0e272b',3)
}
function openMap(){
 stop();keys.clear();selected=null;zoom=1;center=[-1050,0];$('map').showModal()
 $('toWalk').disabled=$('toFly').disabled=true
 $('readout').textContent='Tocá una calle para consultar sus medidas. Verde indica peatonal y naranja el borde de integración.'
 drawMap()
 if(!plan)get('plantas.json').then(p=>{plan=p;if($('map').open)drawMap()})
}
$('ortho').onclick=()=>{ortho=!ortho;$('ortho').classList.toggle('on',ortho)
 if(ortho&&!photo.src){photo.onload=()=>{if($('map').open)drawMap()};photo.src='ortofoto.jpg'}
 drawMap()
}
function zoomBy(n){zoom=clamp(zoom*n,1,14);center=zoom===1?[-1050,0]:selected?[selected.x,selected.z]:[pos.x,pos.z];drawMap()}
$('zoomin').onclick=()=>zoomBy(1.8);$('zoomout').onclick=()=>zoomBy(1/1.8)
$('maparea').onclick=e=>{
 const [x,z]=mapXY(e.offsetX,e.offsetY)
 let dist=Infinity,pt
 for(let road of streets){
  let l=road[6]
  for(let i=1;i<l.length;i++){
   let [a,b]=l[i-1],dx=l[i][0]-a,dz=l[i][1]-b,f=clamp(((x-a)*dx+(z-b)*dz)/max(.001,dx*dx+dz*dz),0,1)
   let u=a+f*dx,v=b+f*dz,d=Math.hypot(x-u,z-v)
   if(d<dist){dist=d;pt={x:u,z:v,road,angle:Math.atan2(dx,-dz)}}
  }
 }
 selected=dist<max(10,55/zoom)?pt:{x,z,angle:yaw}
 const r=selected.road
 $('readout').textContent=r?r[1]+' · '+(r[2]==='PEATONAL'?'Peatonal':'Calzada '+(r[3]?r[3]+' m':'sin dato'))+' · Entre fachadas '+(r[4]?r[4]+' m':'sin dato')+' · '+r[7]+' · '+r[5]:'Punto libre · X '+x.toFixed(1)+' m · Z '+z.toFixed(1)+' m'
 $('toFly').disabled=false;$('toWalk').disabled=!inside(selected.x,selected.z,base.coast)
 drawMap()
}
for(const id of ['toFly','toWalk'])$(id).onclick=()=>{
 let {x,z,angle,road}=selected
 pos.set(x,0,z);yaw=angle;setMode(id==='toFly');$('place').textContent=road?.[1]||'Exploración libre';$('map').close()
}
let lastFrame=0
function frame(t){
 let dt=min(.095,(t-now)/1000);now=t
 if(!document.querySelector('dialog[open]'))input(dt)
 if(dirty||(engine.type!=='CPU'&&t-lastFrame>65)){
  camera.rotation.set(pitch,-yaw,0,'YXZ')
  stats=engine.render(t*.001);lastFrame=t
  if(dirty){if($('mini').offsetWidth)drawMap(true);$('alt').textContent=Math.round(pos.y-floor(pos.x,pos.z))+' m'}
  dirty=false
 }
 requestAnimationFrame(frame)
}
async function init(){
 let files=['ciudad_vieja_terreno_calles','centro_relieve_integrado','ciudad_vieja_gris',coarse?'centro_movil':'centro_gris','referencias']
 let [d,s,w,g,a,...geo]=await Promise.all([get('base.json'),get('calles.json'),get('muros.json'),get('suelo.bin',true),get('recorrido.json'),...files.map(v=>get(v+'.glb.gz',true))])
 base=d;streets=s;walls=w;grid=new Int16Array(g);route=a.traj;base.length=a.length
 walls.forEach((el,j)=>{
  let x=el[2].map(p=>p[0]),z=el[2].map(p=>p[1])
  for(let a=Math.floor((min(...x)-1)/32);a<=Math.floor((max(...x)+1)/32);a++)
   for(let b=Math.floor((min(...z)-1)/32);b<=Math.floor((max(...z)+1)/32);b++){let key=a+','+b;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(j)}
 })
 $('wait').textContent='Iluminando la maqueta…'
 engine=renderEngine($('scene'),camera,geo.flatMap(read),coarse)
 events();window.addEventListener("hashchange",()=>jump(max(0,slugs.indexOf(location.hash.slice(1)))));resize();jump(max(0,slugs.indexOf(location.hash.slice(1))))
 frame(performance.now());$('cover').hidden=true
 message(coarse?'Arrastrá para mirar · Movete con el círculo':'Arrastrá para mirar · WASD para moverte · E y Q para la altura',4900)
}
init().catch(e=>{$('wait').textContent='No se pudo abrir la escena. '+e.message;console.error(e)})
