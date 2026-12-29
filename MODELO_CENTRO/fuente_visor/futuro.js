import {graphic,industrial} from './arte.js'
import {infrastructure} from './infra.js'
import lots from './torres.json'
import reserves from './reservas.json'
export const free=(s,b,dx,dz)=>!reserves.some(([l,r,n,f])=>s+dx>=l&&s-dx<=r&&b+dz>=n&&b-dz<=f)
import * as T from 'three'

// Local coordinates follow 18 de Julio. One unit remains one metre.
const a=.079, sOf=(x,z)=>(x-a*z)/(1+a*a), bOf=(x,z)=>(z+a*x)/(1+a*a)
const at=(s,y,b)=>[s+a*b,y,b-a*s]
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const palette=['#52f5ff','#ff5379','#ffaf46','#b29aff','#5affe0','#ff6aa9']
function sheet(){
 const can=document.createElement('canvas');can.width=can.height=2048
 const c=can.getContext('2d'),rand=random(54)
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function text(str,x,y,size,col,w=451){c.font='900 '+size+'px Arial, sans-serif';c.fillStyle=col;c.fillText(str,x,y,w)}
 const names=['RÍO SUR','CINE REX','CEIBO','ORBITAL','MATE','BRUMA','SOLÍS','BAHÍA','RAMBLA','TANGO','NÁCAR','BARRIO']
 const legends=['AEROTAXI   /   MVD','SESIÓN   23.45','RED METROPOLITANA','RADIO   96.5','YERBA DEL ESTE','NUEVA FRAGANCIA','TEMPORADA   2127','TERMINAL AÉREA','EXPRESO   03','EN VIVO   •   HOY','ÓPTICA BIÓNICA','MERCADO   24H']
 // Twelve posters, twelve shop fascias, eight vertical blade signs and eight glass grids.
 for(let i=0;i<12;i++){
  c.save();c.translate(i%4*512,Math.floor(i/4)*384)
  const col=palette[i%6]
  graphic(c,i)
  c.restore()
  c.save();c.translate(i%4*512,1152+Math.floor(i/4)*96)
  rect(0,0,512,96,'#0c1624');rect(0,3,512,4,col);rect(0,89,512,3,col)
  text(names[i],14,72,67,col,355)
  for(let j=0;j<5;j++)rect(402+j*17,24,10,48,col)
  c.restore()
 }
 for(let i=0;i<8;i++){
  c.save();c.translate(i*128,1440);let col=palette[i%6]
  rect(0,0,128,608,'#0b1726');rect(4,4,120,600,col);rect(9,11,110,586,'#0e1026')
  let word=['HOTEL','CINE','RADIO','CAFÉ','SUR','TAXI','BAR','DISCOS'][i]
  c.textAlign='center';c.shadowBlur=13;c.shadowColor=col
  for(let j=0;j<word.length;j++)text(word[j],64,66+((6-word.length)*.5+j)*94,81,col,102)
  c.restore()
  c.save();c.translate(1024+i%4*256,1440+Math.floor(i/4)*304)
  rect(0,0,256,304,'#101926')
  for(let k=0;k<19;k++)for(let j=0;j<12;j++){
   let on=rand()<.32
   rect(j*21+3,k*16+1,18,12,on?['#86c4d4','#ffd799','#326575','#7b8db2'][i%4]:'#23354b')
   rect(j*21+3,k*16+1,18,12,'rgba(3,9,21,'+(rand()*.72)+')')
  }c.restore()
 }
 industrial(c,rand)
 return can
}
function pavement(){
 const can=document.createElement('canvas');can.width=can.height=2048
 const ctx=can.getContext('2d'),r=random(74),im=ctx.createImageData(2048,2048)
 // Broken streaks around the embedded guide lights, baked onto the original relief.
 for(let y=2;y<2046;y++){
  let t=y/2048*14-7,b=Math.abs(t),edge=5.76-b,side=t<0,noise=(r()-.5)*.09
  for(let x=0;x<2048;x++){
   let k=(2048*y+x)*4,p=x/2048*128,q=p+(r()-.5)*.32
   let g=Math.max(0,1-Math.abs(edge)/3.8),v=1-Math.abs((q+(side?4:0))%16-8)/8
   let z=(.45+r()*.95+noise)*g*g*(.25+v*v*1.25)
   let pool=.5+.25*Math.cos(p*1.27+Math.sin(t*3))+.25*Math.sin(t*2.12+p*.84)
   let n=r()*19+4*Math.sin(2*t)+3*Math.cos(q*.9)+noise*73
   if(Math.abs(b-2.1)<.18||Math.abs(b-4.55)<.23)n-=6
   if((x+Math.sin(t)*3)%197<1.4||Math.abs(b-6.35)<.067)n-=13
   z+=Math.max(0,pool-.45)*Math.max(0,1-Math.abs(b-3.9)/2.6)*(.7+r()*.8)
   let f=Math.abs(edge+noise)<.063&&p%4<3.55?1:0
   let m=(b<.06||Math.abs(b-3.15)<.054)&&p%8<3.7?95:0
   im.data[k]=14+n+m+(side?27:109)*z+f*(side?70:255)
   im.data[k+1]=22+n+m+(side?87:22)*z+f*(side?255:92)
   im.data[k+2]=38+n+m+(side?112:55)*z+f*(side?255:140)
   im.data[k+3]=255
  }
 }ctx.putImageData(im,0,0);return can
}
export function buildFuture(scene,d,ground,stage){
 const root=new T.Group();scene.add(root)
 const rand=random(2127),blocks=[],charts=new Map(),screens=[],ads=[],features={towers:0,bridges:0,pads:0}
 function paint(img,repeat=false){
  const map=new T.CanvasTexture(img);map.flipY=false;map.colorSpace=T.SRGBColorSpace
  if(repeat){map.wrapS=T.RepeatWrapping;map.generateMipmaps=false;map.minFilter=T.LinearFilter}
  const m=new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true,alphaTest:.45})
  m.userData.future=true;m.userData.road=repeat;return m
 }
 const atlas=paint(sheet()),wet=paint(pavement(),true)
 wet.polygonOffset=true;wet.polygonOffsetFactor=-1;wet.polygonOffsetUnits=-2
 const solid=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 solid.userData.future=true
 function quad(p,q,r,s,color,uv=null,material=uv?atlas:solid){
  const key=Math.floor(p[0]/100)+'/'+material.id
  if(!charts.has(key))charts.set(key,{v:[],c:[],uv:[],ii:[],material})
  const row=charts.get(key),i=row.v.length/3,clr=new T.Color(color)
  row.v.push(...p,...q,...r,...s)
  for(let j=0;j<4;j++)row.c.push(Math.round(255*clr.r),Math.round(255*clr.g),Math.round(255*clr.b))
  row.ii.push(i,i+1,i+2,i,i+2,i+3)
  if(uv){let [x,y,w,h]=uv;row.uv.push(x+2,y+2,x+w-2,y+2,x+w-2,y+h-2,x+2,y+h-2)}
  return [row,i*2]
 }
 function box(x,y,b,w,h,depth,color,hit=false){
  let l=x-w/2,r=x+w/2,n=b-depth/2,f=b+depth/2,u=y+h/2,v=y-h/2
  let top=[at(l,u,n),at(r,u,n),at(r,u,f),at(l,u,f)],bot=[at(l,v,n),at(r,v,n),at(r,v,f),at(l,v,f)]
  const shade=f=>new T.Color(color).multiplyScalar(f)
  quad(...top,shade(1.18));quad(...bot,shade(.57))
  for(let i=0;i<4;i++){let k=(i+1)%4;quad(top[i],top[k],bot[k],bot[i],shade([.97,.74,1,.82][i]))}
  if(hit)blocks.push([l-.33,r+.33,n-.33,f+.33,v-.18,u+1.5])
 }
 const poster=i=>[i%4*512,Math.floor(i/4)*384,512,384],shop=i=>[i%4*512,1152+Math.floor(i/4)*96,512,96],glass=i=>[1024+i%4*256,1440+Math.floor(i/4)*304,256,304]
 function face(x,y,b,dx,db,h,uv){
  return quad(at(x-dx/2,y+h/2,b-db/2),at(x+dx/2,y+h/2,b+db/2),at(x+dx/2,y-h/2,b+db/2),at(x-dx/2,y-h/2,b-db/2),'white',uv)
 }
 const ivory='#ffeed0',coralPink='#ff5668',iron='#223047',metal='#37465b',black='#0e182a',ice=palette[0],gold=palette[2]
 function animated(x,y,b,dx,db,h,j){
  const [row,start]=face(x,y,b,dx,db,h,poster(j))
  ads.push({row,start,j,x})
 }
 function painted(x,y,b,dx,db,h,i){face(x,y,b,dx,db,h,glass(4+i%4))}
 function tower(x,b,base,w,h,i,sill=base){
  if(!free(x,b,w/2+1.3,w*.405+1.4))return
  features.towers++
  let col=x<342?(i%2?gold:coralPink):x<570?(i%2?ice:palette[4]):(i%2?palette[3]:palette[5]),depth=w*.81
  for(let k=0;k<3;k++){
   let y=base+h*[0,.54,.86][k],hh=h*[.54,.32,.14][k],t=w*(1-k*(i%3===1?.08:.18)),z=depth*(1-k*.21)
   if(k===1&&i%3===2){x+=w*.06;b+=depth*.04}
   box(x,y+hh/2,b,t,hh,z,black,true)
   // A solid base follows the slope. Start the first complete sheet above it.
   const foot=Math.max(y,sill),gh=y+hh-foot
   if(foot>y)box(x,foot-.24,b,t+1.3,.48,z+1.3,metal)
   for(let side of [-1,1]){
    face(x,foot+gh/2,b+side*(z/2+.05),side*t*.97,0,gh-.55,glass((i+k)%4))
    face(x+side*(t/2+.05),foot+gh/2,b,0,-side*z*.97,gh-.55,glass((i+k+1)%4))
    box(x+side*t*.45,y+hh/2,b,t*.05,hh,z+.8,iron)
    if(k!==0||i%3===0)box(x+side*t*.46,y+hh/2,b,t*.014,hh*.96,z+1.02,col)
   }
   if(w<24&&sill===base){
    const side=Math.sign(b)
    for(let edge of [-1,1]){
     painted(x+edge*t*.42,y+hh*.5,b-side*(z/2+.49),-side*t*.115,0,hh-.26,i)
     box(x+edge*t*.36,y+hh*.5,b-side*(z/2+.33),.16,hh,.57,col)
    }
    if(k===0&&hh>12&&i%2===0)animated(x,y+hh*.6,b-side*(z/2+.52),-side*t*.69,0,Math.min(hh*.6,t*.59),i%12)
   }
   box(x,y+hh-.45,b,t+1.5,.98,z+1.5,metal)
   box(x,y+hh+.1,b,t+1.54,.21,z+1.56,k===1?col:iron)
  }
  let y=base+h;box(x,y+1,b,w*.4,2,depth*.38,iron)
  if(i%3){box(x,y+8,b,.52,15,.52,metal);box(x,y+15.5,b,.7,.7,.7,'#ff414f')}
 }
 // Each row holds a surveyed block interior in local coordinates, with
 // enough setback for the trim, the sidewalk and both sides of a crossing.
 for(const [i,x,b,w,h,sill] of lots) tower(x,b,-10,w,h,i,sill)
 // Keep the sequence used for the existing 18 de Julio fronts.
 for(let i=0;i<30;i++){
  const x=140+Math.floor(i/2)*61+rand()*13
  rand()
  if(x>540&&x<840||x<217&&i%2===0)continue
  rand();rand()
 }
 let fronts=d.pilot.slice(1).map(p=>[p.target,p.altura_frente_m,p.padron]).concat(d.front.map(r=>[r[6],r[4],r[1]]))
 let index=0
 const protectedLots=new Set([5121,5118,5119,5998,6001,7401,8325,8322,8328,9108,815,6193,6192,6380,6382,6560,6563,7996,7082,7225,8670,7537,7543,8681,7749,7746,9102])
 for(let [[X,Y,Z],height,pad] of fronts){
  let x=sOf(X,Z),b=bOf(X,Z),side=Math.sign(b),street=d.traj[Math.min(544,Math.round(x/1.994))][1]
  if(Math.abs(b)>16||Math.abs(b)<10||x>1028||height<8||protectedLots.has(+pad)||!free(x,b,5.35,4.8))continue
  let i=index++,j=(i*7+2)%12,accent=x<340?[gold,coralPink,'#ffb685'][i%3]:x<570?[ice,palette[4],ivory][i%3]:[palette[5],palette[3],coralPink][i%3],w=7+rand()*2
  let lip=b-side*1.28
  box(x,street+4.18,lip,w+.55,1.48,3,black,true)
  face(x,street+4.18,lip-side*1.54,-side*w,0,1.31,shop(j))
  box(x,street+3.38,lip,w+.45,.09,3,accent)
  // Recessed shop interiors with mullions, painted grilles and strip lighting.
  let z0=b-side*1.24
  face(x,street+1.92,z0,-side*(w-.3),0,2.89,glass((i+1)%4))
  box(x,street+.47,z0,w,.17,.26,iron)
  for(let k of [-.42,-.17,.17,.42])
   box(x+k*w,street+1.91,z0-side*.09,.09,2.86,.16,black)
  box(x,street+3.06,z0-side*.12,w,.055,.26,ivory)
  for(let k of [-1,1])painted(x+k*(w*.5-.28),street+1.86,z0-side*.22,-side*.62,0,2.8,i)
  blocks.push([x-w*.5,x+w*.5,z0-.32,z0+.32,street-.35,street+4])
  if(x<335&&i%2===0)for(let k=0;k<5;k++)box(x,street+3.32,lip-side*(.35*k),w,.064,.145,k%2?metal:accent)
  for(let dir of [-1,1]){
   box(x+dir*w*.47,street+2.2,b-side*1.52,.19,2.34,.56,metal)
   box(x+dir*w*.47,street+2.2,b-side*1.82,.11,2.18,.12,accent)
  }
  if(i%3!==1){
   const hh=Math.min(height-5.4,7.1+rand()*4),sx=x-2.9
   let z=b-side*3.32,y=street+5.8+hh/2
   box(sx,y,z,.51,hh+.32,2.22,iron,true)
   for(let sign of [-1,1])face(sx+sign*.274,y,z,0,-sign*2,hh,[128*((i*3+(side>0?1:0))%8),1440,128,608])
   box(sx,y,z-side*1.15,.31,hh,.08,accent)
   for(let k of [-.36,.36])box(sx,y+k*hh,b-side*1.24,.26,.3,3.35,iron)
  }
  if(i%3===0||i===1||i===10){
   let y=street+Math.min(19,height*.77),h=Math.min(7.8,height*.44),z=b-side*1.98
   box(x,y,z,10.36,h+.54,2.8,iron,true)
   animated(x,y,z-side*1.45,-side*10,0,h,j)
   for(let k of [-1,1])painted(x+k*5.2,y,z,0,-k*2.65,h,i)
   box(x,y+h/2+.3,z,10.3,.12,2.74,accent)
  }
  if((i%3===2||i===0)&&Math.abs(x-275)>12&&Math.abs(x-542)>10&&Math.abs(x-913)>10){
   let hh=32+rand()*68
   tower(x,b+side*13,street+height-6,12+rand()*6,hh,i+2)
  }
 }
 // Enclosed pedestrian bridges above the 12–16 m flight corridor.
 for(let [x,j] of [[140,1],[196,5],[281,4],[506,0],[546,7],[852,3],[915,8]]){
  if(!free(x,0,3.1,17))continue
  features.bridges++
  let y=d.traj[Math.round(x/1.994)][1]+34.8,col=x<340?gold:x<570?ice:palette[5]
  for(let k of [-1,1]){
   box(x,y-15.5,k*14.42,5.88,36,4.5,iron,true)
   painted(x,y-13,k*12.12,-k*5.49,0,28,j)
   for(let q of [-1,1])box(x+q*2.45,y-13,k*12,.13,29,.25,col)
  }
  box(x,y,0,5.4,4.4,34,iron,true)
  for(let sign of [-1,1]){
   for(let b of [-10,10])face(x+sign*2.74,y,b,0,-sign*10,3.62,glass(j%4))
   face(x+sign*2.8,y,0,0,-sign*10.9,3.35,shop(j))
   box(x,y+sign*2.25,0,5.95,.31,32,black)
   box(x+sign*2.97,y-2.19,0,.15,.14,31,col)
   box(x+sign*2.97,y+2.19,0,.15,.14,31,col)
   for(let k=-14;k<=14;k+=2)if(Math.abs(k)>5)box(x+sign*2.87,y,k,.28,4.3,.15,metal)
   box(x,y-2.52,sign*11.9,6,1.5,4,metal)
  }
  for(let z=-12;z<13;z+=3){
   box(x,y-2.51,z,5.85,.22,.36,metal)
   box(x,y-2.65,z,2.7,.06,.19,ice)
  }
 }
 // Raised taxi landings facing the squares, with illuminated concentric rims.
 for(let [x,b,y] of [[376,-32,34],[455,-67,39],[275,32,58],[542,28,74],[913,-29,71]]){
  features.pads++
  let side=Math.sign(b)
  box(x,y/2,b,3.65,y,3.65,metal,true)
  for(let k of [-1,1]){
   box(x+k*1.86,y/2,b,.15,y,1.88,black)
   box(x+k*1.98,y/2,b,.18,y,.16,ice)
   box(x,y/2,b+k*1.86,2.9,y,.18,black)
   box(x,y/2,b+k*1.99,.25,y,.14,ice)
   if(k===1)for(let t=1;t<5;t++)box(x,y-t*.89,b,12-t*1.63,.57,12-t*1.63,t===3?gold:metal)
   box(x+k*5.1,y+.62,b+5.1,.16,1.22,.16,metal)
   box(x+k*5.1,y+1.25,b+5.1,.29,.21,.29,'#ff5757')
   box(x+k*5.2,y-2.5,b,.45,1.97,8.3,black);face(x+k*5.45,y-2.5,b,0,-k*8,1.66,shop(0))
  }
  blocks.push([x-8,x+8,b-8,b+8,y-2,y+1.64])
  box(x,y-1,b,11,1.8,10,iron,true)
  for(let j=0;j<32;j++){
   let u=j*Math.PI/16,v=(j+1)*Math.PI/16,p=(t,r,h)=>at(x+Math.cos(t)*r,h,b+Math.sin(t)*r)
   quad(p(u,8,y),p(v,8,y),p(v,8,y-1.3),p(u,8,y-1.3),j%4?ice:gold)
   quad(p(u,8,y+.04),p(v,8,y+.04),p(v,0,y+.04),p(u,0,y+.04),black)
   quad(p(u,6.5,y+.09),p(v,6.5,y+.09),p(v,6,y+.09),p(u,6,y+.09),gold)
  }
  for(let dx of [-1.5,1.5])box(x+dx,y+.14,b,.61,.06,5,ice)
  box(x,y+.14,b,3,.06,.65,ice)
  box(x,y-2.4,b-side*5,9,1.94,.55,black)
  face(x,y-2.4,b-side*5.31,-side*8.9,0,1.8,shop(0))
 }
 const rotate=infrastructure({at,quad,box,face,glass,poster,shop,blocks,free,tower,iron,metal,black,ice,gold,palette,painted,animated,root,solid})
 for(let row of charts.values()){
  let g=new T.BufferGeometry
  g.setAttribute('position',new T.Float32BufferAttribute(row.v,3));g.setAttribute('color',new T.Uint8BufferAttribute(row.c,3,true))
  if(row.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(row.uv.map(v=>v/2048),2))
  g.setIndex(row.ii);g.computeVertexNormals()
  const mesh=new T.Mesh(g,row.material);root.add(mesh)
  for(let ad of ads)if(ad.row===row)screens.push({uv:g.attributes.uv,j:ad.j,x:ad.x,start:ad.start})
 }
 const road=new T.Group;root.add(road)
 for(let m of ground.children){
  if(!m.userData.relief)continue
  let p=m.geometry.attributes.position.array,vs=[],uv=[],colors=[]
  for(let i=0;i<p.length;i+=9){
   let x=p[i],z=p[i+2],s=sOf(x,z)
   if(s<45||s>1050||Math.abs(bOf(x,z))>45)continue
   const ss=[i,i+3,i+6].map(k=>sOf(p[k],p[k+2]))
   const bb=[i,i+3,i+6].map(k=>bOf(p[k],p[k+2]))
   if(Math.min(...bb)>7||Math.max(...bb)<-7)continue
   if(Math.min(...ss)<61||Math.max(...ss)>1029||(Math.min(...ss)<835&&Math.max(...ss)>570))continue
   for(let k=i;k<i+9;k+=3){
    let a=sOf(p[k],p[k+2]),b=bOf(p[k],p[k+2])
    vs.push(p[k],p[k+1]+.006,p[k+2]);uv.push(a/128,b/14+.5);colors.push(255,255,255)
   }
  }
  if(!vs.length)continue
  let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();road.add(new T.Mesh(g,wet))
 }
 const bloom=document.createElement('canvas');bloom.id='halo';stage.insertBefore(bloom,stage.children[1])
 const ctx=bloom.getContext('2d')
 let lastFrame=-1
 function tick(t){
  rotate(t)
  let frame=Math.floor(t/3.8)
  if(frame===lastFrame)return false
  lastFrame=frame
  for(let {uv,j,x,start} of screens){
   const [a,b,w,h]=poster((j+frame*(x<340?5:7))%12)
   uv.array.set([a+2,b+2,a+w-2,b+2,a+w-2,b+h-2,a+2,b+h-2].map(k=>k/2048),start)
   uv.needsUpdate=true
  }
  return true
 }
 return {root,road,blocks,features:{...features,fronts:index,screens:screens.length},tick,solidAt(x,z,y){
  if(!root.visible)return false
  let s=sOf(x,z),b=bOf(x,z)
  return blocks.some(([l,r,n,f,lo,hi])=>s>l&&s<r&&b>n&&b<f&&y>lo&&y<hi)
 },glow(canvas){
  bloom.hidden=!root.visible||!road.visible
  if(bloom.hidden)return
  let w=Math.round(canvas.width/4),h=Math.round(canvas.height/4)
  if(bloom.width!==w||bloom.height!==h){bloom.width=w;bloom.height=h}
  ctx.filter='brightness(1.06) contrast(175%)';ctx.drawImage(canvas,0,0,w,h)
 }}
}
