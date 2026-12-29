import * as T from 'three'
import {avenue} from './ciudad.js'
import {crossings,lamps} from './transito.js'
import {frame} from './paseos.js'
import routes from './paseos.json'

const ink='#142637',metal='#405367',aqua='#54f6e5',gold='#ffc15d',white='#f9f4de'
function sheet(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=2048
 const c=canvas.getContext('2d')
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const text=(s,x,y,size,color,w)=>{c.fillStyle=color;c.font='bold '+size+'px Arial';c.fillText(s,x,y,w)}
 const disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 const tile=(i,fn)=>{c.save();c.translate(256*(i%8),256*Math.floor(i/8));fn();c.restore()}
 rect(0,0,2048,2048,'#fff')
 for(const j of crossings)for(const side of [0,1]){
  tile(j.id*2+side,()=>{
   rect(0,0,256,256,ink);rect(4,9,248,238,white);rect(6,16,244,224,'#123951')
   rect(9,23,34,44,aqua);text('MVD',12,58,36,ink,28);text('CENTRO    /    0'+(j.id+1),49,58,39,aqua,154)
   text((side?j.south:j.north).toUpperCase(),10,169,98,white,235)
   text('18 DE JULIO',11,222,41,white,145);text(side?'SUR':'NORTE',182,222,41,gold,59)
  })
 }
 for(let i=0;i<3;i++)tile(16+i,()=>{
  rect(0,0,256,256,'#314457');rect(7,3,242,250,'#101a24')
  c.scale(1,1/3)
  for(let k=0;k<3;k++){
   const cy=128+k*256,on=i===2-k,col=['#ff393c','#ffba22','#26ff9c'][k]
   disc(128,cy,114,'#060f15')
   if(on){c.shadowColor=col;c.shadowBlur=21}
   disc(128,cy,93,on?col:['#512931','#4b3925','#173933'][k]);c.shadowBlur=0
   if(on)disc(128,cy,63,['#ff7675','#ffe689','#99ffcc'][k])
  }
 })
 for(let i=0;i<3;i++)tile(19+i,()=>{
  rect(0,0,256,256,ink);rect(9,9,238,238,'#091725')
  const color=[aqua,'#ff5655',gold][i];disc(135,55,22,color)
  c.strokeStyle=color;c.lineWidth=17;c.lineCap='round';c.lineJoin='round'
  c.beginPath()
  for(const [x,y,X,Y] of [[128,91,122,149],[127,92,89,130],[127,92,166,126],[122,149,i===1?110:66,204],[122,149,i===1?137:176,204]]){c.moveTo(x,y);c.lineTo(X,Y)}
  c.stroke()
  if(i===2)rect(26,223,204,9,gold)
 })
 tile(22,()=>{
  rect(0,0,256,256,ink);rect(6,8,57,240,aqua);text('T',11,210,195,ink,47)
  text('CENTRO',70,126,127,white,173);text('LÍNEA  21   /   EJIDO',71,210,59,aqua,173)
 })
 tile(23,()=>{
  rect(0,0,256,256,'#102532');rect(10,8,236,42,aqua);text('21   •   CENTRO',18,41,34,ink,218)
  text('PRÓXIMOS SERVICIOS',17,78,22,white,221)
  for(let i=0;i<4;i++){rect(15,92+37*i,225,2,metal);text(['21    EJIDO','03    CIUDADELA','42    CORDÓN','21    EJIDO'][i],16,117+37*i,23,white,156);text(['03 min','07 min','12 min','16 min'][i],179,117+37*i,21,gold,58)}
 })
 tile(24,()=>{rect(0,0,256,256,gold);rect(7,7,242,242,ink);text('CARGA',15,116,110,gold,225);text('Y DESCARGA',15,185,52,white,225);for(let i=0;i<10;i++)rect(i*25+9,207,13,27,gold)})
 tile(25,()=>{rect(0,0,256,256,'#464c51');disc(128,128,122,'#182229');disc(128,128,112,'#606363');disc(128,128,106,'#222c34');disc(128,128,99,'#444e51');for(let y=-4;y<=4;y++){const w=Math.sqrt(8100-y*y*361);rect(128-w,122+y*19,2*w,9,'#222c33')}rect(64,104,128,47,'#586569');text('MVD',78,140,40,'#b5b5a4',100)})
 tile(26,()=>{rect(0,0,256,256,'#2a3740');for(let i=0;i<11;i++){rect(9+i*22,9,14,237,'#0e171f');rect(10+i*22,9,4,236,'#596164')}rect(0,117,256,18,'#5a6269')})
 tile(27,()=>{rect(0,0,256,256,'#183142');disc(128,128,112,'#f1a238');disc(128,128,92,white);text('30',51,179,134,ink,157)})
 tile(28,()=>{rect(0,0,256,256,'#11605a');text('RECICLA',15,155,81,white,224);rect(18,190,220,13,aqua)})
 const tex=new T.CanvasTexture(canvas);tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
const uv=i=>{const x=i%8*256+3,y=Math.floor(i/8)*256+3;return [x,y+250,x+250,y+250,x+250,y,x,y].map(v=>v/2048)}
function builder(parent,material,live=false){
 const p=[],c=[],t=[],f=[]
 function quad(a,b,d,e,color,tile=63,shade=1){
  const n=p.length/3,rgb=new T.Color(color).multiplyScalar(shade).toArray().map(v=>Math.round(255*Math.min(1,v)))
  for(const v of [a,b,d,e]){p.push(...v);c.push(...rgb)}
  t.push(...uv(tile));f.push(n,n+1,n+2,n,n+2,n+3)
  return n*2
 }
 function end(name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Uint8BufferAttribute(c,3,true));g.setAttribute('uv',new T.Float32BufferAttribute(t,2));g.setIndex(f)
  g.computeBoundingBox();g.computeBoundingSphere()
  const m=new T.Mesh(g,material);m.name=name;m.userData.live=live;parent.add(m);return m
 }
 return {quad,end}
}
export function installStreet(d,parent,pav,layers){
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,map:sheet()});mat.userData.future=true
 const group=new T.Group();group.name='Etapa 15 · Calle';parent.add(group)
 const chunks=[],hits=[],crowd=[],signals=[],dynamic=builder(group,mat,true)
 const street=(s,b,h=0)=>{
  const p=avenue(d,s,b);p[1]=pav.surface(p[0],p[2])+h;return p
 }
 function block(at){
  const g=builder(group,mat),q=g.quad
  function box(s,b,h,w,l,H,color,solid=false){
   const [x,y,z,a]=at(s,b),u=Math.cos(a),v=Math.sin(a)
   const p=(i,j,k)=>[x+i*w*u/2-j*l*v/2,y+h+k*H,z+i*w*v/2+j*l*u/2]
   const rim=[[-1,-1],[1,-1],[1,1],[-1,1]]
   q(...rim.map(([i,j])=>p(i,j,1)),color)
   for(let i=0;i<4;i++){
    const A=rim[i],B=rim[(i+1)%4]
    q(p(...A,0),p(...B,0),p(...B,1),p(...A,1),color,63,[.72,.89,.78,.54][i])
   }
   if(solid)hits.push({x,y,z,u,v,w:w/2+.19,l:l/2+.19,H:h+H})
  }
  function panel(s,b,h,w,H,dx,dz,tile,batch=g){
   const [x,y,z,a]=at(s,b),u=(dx*Math.cos(a)-dz*Math.sin(a))*w*.5,v=(dx*Math.sin(a)+dz*Math.cos(a))*w*.5
   const p=(i,j)=>[x+i*u,y+h+j*H,z+i*v]
   return batch.quad(p(-1,0),p(1,0),p(1,1),p(-1,1),'#fff',tile)
  }
  function paint(s,b,w,l,color,tile=63,dy=.019){
   const p=(i,j)=>{const [x,,z]=at(s+i*w/2,b+j*l/2);return [x,pav.height(x,z)+dy,z]}
   q(p(-1,-1),p(1,-1),p(1,1),p(-1,1),color,tile)
  }
  function bench(s,b){
   for(const i of [-.78,.78])box(s+i,b,-.07,.1,.53,.96,ink,true)
   for(let j=0;j<4;j++)box(s,b-.245+j*.156,.435,2.12,.137,.074,j%2?'#bf7847':'#de995a',j===2)
   for(let j=0;j<3;j++)box(s,b-.265,.58+j*.136,2.13,.065,.115,'#ca8751')
  }
  function bin(s,b){
   box(s,b,-.05,.49,.49,.99,'#305a60',true);box(s,b,.94,.54,.54,.08,ink)
   box(s,b,1.02,.51,.51,.045,aqua);box(s,b,1.065,.52,.52,.075,metal);box(s,b+.25,.7,.34,.022,.14,ink)
  }
  function actor(name,s,b,angle,chat=0){
   const p=at(s,b,.019);p[3]+=angle
   crowd.push({name,p,type:'people',pose:{chat}})
  }
  return {box,panel,paint,bench,bin,actor,end:name=>chunks.push(g.end(name))}
 }
 for(const j of crossings){
  const {s,edge,id}=j,{box,panel,paint,end}=block(street)
  for(const k of [-1,1]){
   const a=s-k*1.89,b=k*(edge+.52)
   box(a,b,-.13,.13,.13,5.24,ink,true);box(a,b,0,.235,.235,.72,metal)
   box(a,b,.68,.25,.25,.07,gold);box(a,b,4.98,.19,.19,.11,aqua)
   const arm=b-k*1.65
   box(a,b-k*.83,4.82,.127,1.79,.14,metal)
   box(a,arm,3.46,.32,.58,1.51,ink)
   const car=panel(a-k*.17,arm,3.5,.52,1.4,0,k,16,dynamic)
   // Faces are duplicated with the correct reading direction on each side.
   box(a,b,3.01,2.82,.159,.65,ink)
   for(const side of [-1,1])panel(a,b+side*.091,3.03,2.78,.595,side,0,id*2+(k===1?1:0))
   box(a,b,1.97,.57,.25,.66,ink)
   const walk=panel(a,b-k*.138,2,.53,.58,-k,0,20,dynamic)
   signals.push({j,car,walk})
   paint(s-3*k,k*3.09,.25,5.79,white)
   paint(s-6.5*k,k*(edge-.63),.66,.39,'#fff',26)
   if(k===1)paint(s+7,-2.46,.74,.74,'#fff',25)
   const [sx,,sz]=street(s-8*k,b)
   if(id%2===1&&pav.paved(sx,sz)){box(s-8*k,b,-.05,.069,.069,2.9,metal,true);panel(s-8.06*k,b,2.19,.62,.62,0,k,27)}
  }
  for(let v=-edge+.52;v<edge-.27;v+=.87)paint(s,v,2.93,.405,'#f8f2db')
  end(j.north);chunks.at(-1).userData.crossing=j.id
 }
 const active=dynamic.end('Semáforos · 18 de Julio')
 const lampIndices=active.geometry.index.array
 let lastSignals=-1
 const side=i=>frame(d,pav.surface,routes[i])
 const cameras=[]
 function view(label,at,p,q){cameras.push([label,at(...p).slice(0,3),at(...q).slice(0,3)])}
 view('Cruce · Río Branco',street,[240.6,5.52,1.81],[251.25,.15,1.68])
 view('Cordón · Paraguay',street,[553.62,5.36,.47],[557.65,6.88,.21])
 view('Parada · Soriano',side(18),[4.25,8.34,1.74],[0,2.74,1.4])
 view('Carga · Cuareim',side(53),[5.6,10.35,2.4],[.12,4.48,.99])
 view('Semáforos · noche',street,[342.8,5.4,1.87],[353.14,1.22,1.84])
 view('Encuentro · Convención',side(76),[2.81,6.4,1.52],[0,2.85,1.06])
 for(const i of [18,26,45,78,101]){
  const {box,bench,panel,bin,actor,end}=block(side(i))
  for(const u of [-2.35,2.35])box(u,2.45,-.16,.107,.107,3.27,metal,true)
  box(0,2.88,2.92,5.3,1.85,.19,ink);box(0,3.81,2.89,5.24,.05,.065,aqua)
  box(0,2.95,3.11,4.89,1.44,.055,metal)
  for(const b of [2.25,3.52])box(0,b,2.874,4.92,.08,.04,white)
  box(-1.43,2.45,.33,1.32,.09,2.3,ink,true)
  panel(-1.43,2.51,.42,1.19,2.07,1,0,23)
  panel(.1,3.85,2.55,3.26,.46,1,0,22)
  bench(.49,2.67);bin(3.6,2.92)
  actor(i===18?'inventor':'viajera',1.77,3.39,1.86)
  actor(i===18?'neon':'shadow',-.62,3.51,1.15)
  end('Parada '+routes[i][6])
 }
 for(const i of [76,12,32,34,49,66,80,85,93,100,102]){
  const {bench,bin,actor,end}=block(side(i))
  bench(-2.47,2.88);bin(2.72,2.84)
  actor(i===76?'neon':'sombrero',-.36,2.9,.23,1)
  actor(i===76?'shadow':'viajera',.93,3.01,Math.PI-.22,4)
  end('Encuentro '+routes[i][6])
 }
 for(let i=0;i<routes.length;i++){
  const [,,name,,car,b]=routes[i]
  if(!car)continue
  const {paint,box,bin,panel,end}=block(side(i))
  for(const k of [-1,1]){
   paint(3.25*k,b,.12,2.95,gold)
   for(let j=-2;j<=2;j++)paint(j*1.3,b+k*1.45,.83,.1,gold)
  }
  const curb=b-2.14
  if([53,75,86,9,31].includes(i)){
   box(-2.95,curb,-.16,.10,.10,3.23,metal,true);panel(-2.95,curb+.09,2.05,1.24,.92,1,0,24)
   box(3.96,curb-.13,-.06,1.44,.79,1.22,'#16635f',true)
   box(3.96,curb-.13,1.16,1.55,.87,.155,ink);box(3.96,curb-.13,1.31,1.44,.72,.08,metal)
   panel(3.96,curb+.275,.33,1.08,.56,1,0,28)
  }
  paint(4.3,b+1.25,.74,.74,'#fff',25)
  paint(-3.81,b-1.13,.86,.44,'#fff',26)
  end('Bahía '+routes[i][6])
 }
 // The previous static traffic lamps and extra pavement strips remain in Actual.
 const originals=[]
 for(const zone of [5,7])for(const m of layers[zone].children){
  const g=m.geometry,n=g.attributes.position.count
  if(![34158,4496].includes(n))continue
  const idx=g.index,clean=[],uv=g.attributes.uv
  for(let k=0;k<idx.count;k+=3){
   const i=idx.array[k],tile=Math.floor(uv.getX(i)*8)+8*Math.floor(uv.getY(i)*8)
   if(tile===40||tile===47)continue
   if(n===34158&&i>=25578&&i<26774)continue
   clean.push(i,idx.array[k+1],idx.array[k+2])
  }
  originals.push([g,idx,new T.BufferAttribute(new Uint16Array(clean),1)])
 }
 function era(on){for(const [g,old,alt] of originals)g.setIndex(on?alt:old)}
 function lights(t){
  if(!group.visible||!active.visible)return
  const u=active.geometry.attributes.uv
  let changed=false
  for(const r of signals){
   const a=lamps(t,r.j),car=16+a.car,walk=!a.walk?20:a.closing?21:19
   if(car===r.last&&walk===r.prev)continue
   u.array.set(uv(car),r.car);u.array.set(uv(walk),r.walk);changed=true;r.last=car;r.prev=walk
  }
  if(changed)u.needsUpdate=true
 }
 function update(cam,planes,low,eco,enabled){
  group.visible=enabled&&parent.visible
  let mask=0
  for(const m of chunks){
   const b=m.geometry.boundingBox
   m.visible=group.visible&&planes.intersectsBox(b)&&b.distanceToPoint(cam.position)<(eco?98:low?142:210)
   if(m.visible&&m.userData.crossing!==undefined)mask|=1<<m.userData.crossing
  }
  active.visible=mask!==0
  if(mask!==lastSignals){
   const subset=[]
   for(const j of crossings)if(mask&(1<<j.id))subset.push(...lampIndices.subarray(24*j.id,24*j.id+24))
   active.geometry.setIndex(subset);lastSignals=mask
  }
 }
 function solid(x,z,h){
  if(!parent.visible||!group.visible)return false
  return hits.some(r=>h<r.y+r.H+1.47&&h>r.y-.1&&Math.abs((x-r.x)*r.u+(z-r.z)*r.v)<r.w&&Math.abs((z-r.z)*r.u-(x-r.x)*r.v)<r.l)
 }
 return {update,lights,solid,cameras,era,crowd,hits,chunks}
}
