import {crossings,flow,pedestrian,carModel} from './transito.js'
import {shuttle} from './movimiento.js'
import * as T from 'three'
const {PI,sin,cos,abs,min,max}=Math, tau=2*PI
const wrap=(x,n)=>(x%n+n)%n, lerp=(a,b,t)=>a+(b-a)*t
const black=0x162134,steel=0x41536c,windowBlue=0x234661,ice=0x6afaff,red=0xff374d,white=0xfff3cc,gold=0xffab26
const garages=[[376,-32,34],[455,-67,39],[275,32,58],[542,28,74],[913,-29,71]]
const coats=[0xfd5664,0xffbe58,0x35ccc4,0x8095fd,0x9a5dc9,0x2e485f,0xe8e4d1,0x9a5745]
const skin=[0x9d5840,0xe6ae84,0x76402f,0xc68b60,0xf7c4a0]
const pigments=new Map()
function pigment(n){
 if(!pigments.has(n)){let c=new T.Color(n);pigments.set(n,[c.r*255,c.g*255,c.b*255])}
 return pigments.get(n)
}
// Local coordinates follow the measured centre line, including its bend at Cagancha.
export function avenue(d,s,b=0){
 const v=T.MathUtils.clamp(s/d.length,0,.999999)*(d.traj.length-1),i=Math.floor(v),a=d.traj[i],e=d.traj[i+1]
 const angle=Math.atan2(e[2]-a[2],e[0]-a[0])
 return [lerp(a[0],e[0],v-i)-sin(angle)*b,lerp(a[1],e[1],v-i),lerp(a[2],e[2],v-i)+cos(angle)*b,angle]
}
// Two straight runs, two half circles. No teleporting at the ends.
export function circuit(d,metres,r=3.2){
 const a=13,l=d.length-26,arc=PI*r,u=wrap(metres,2*(l+arc))
 let s,b,turn=0
 if(u<l){s=a+u;b=r}
 else if(u<l+arc){turn=(u-l)/r;s=a+l+r*sin(turn);b=r*cos(turn)}
 else if(u<2*l+arc){s=a+2*l+arc-u;b=-r;turn=PI}
 else{turn=PI+(u-2*l-arc)/r;s=a+r*sin(turn);b=r*cos(turn)}
 const p=avenue(d,s,b);p[3]-=turn;return p
}
export function cityLife(root,d,floor,solid,pav=null){
 const cars=flow(d)
 // One dynamic mesh. Geometry is regenerated only for visible agents and nearby detail.
 const maxTri=16600,geo=new T.BufferGeometry(),vs=new Float32Array(maxTri*9),cs=new Uint8Array(maxTri*9)
 const attr=(data,norm)=>new T.BufferAttribute(data,3,norm).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',attr(vs,false));geo.setAttribute('color',attr(cs,true))
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});mat.userData.future=true
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.userData.live=mesh.userData.batch=true
 root.add(mesh)
 let cursor=0,X,Y,Z,C,S,scale,shade,roll,tilt
 function base(x,y,z,t,k=1,bank=0){X=x;Y=y;Z=z;C=cos(t)*k;S=sin(t)*k;scale=k;roll=cos(bank);tilt=sin(bank)}
 function vertex(p,c,l){
  const [x,y,z]=p,r=z*roll+y*tilt
  vs[cursor]=X+x*C-r*S;cs[cursor++]=min(255,c[0]*l)
  vs[cursor]=Y+(y*roll-z*tilt)*scale;cs[cursor++]=min(255,c[1]*l)
  vs[cursor]=Z+x*S+r*C;cs[cursor++]=min(255,c[2]*l)
 }
 function quad(a,b,c,d,color,light=1){
  const col=pigment(color),l=light>=2?1:light*shade
  vertex(a,col,l);vertex(b,col,l);vertex(c,col,l);vertex(a,col,l);vertex(c,col,l);vertex(d,col,l)
 }
 function slab(x,y,z,w,h,b,color,cap=w,top=b,dx=0){
  const face=(x,y,w,b)=>[[x-w,y,z-b],[x+w,y,z-b],[x+w,y,z+b],[x-w,y,z+b]]
  const lo=face(x,y-h/2,w/2,b/2),hi=face(x+dx,y+h/2,cap/2,top/2)
  quad(...hi,color,1.28);quad(...lo,color,.36)
  for(let i=0;i<4;i++){let j=(i+1)%4;quad(lo[i],lo[j],hi[j],hi[i],color,[.8,1,.94,.66][i])}
 }
 function stripe(x,y,z,w,h,c){
  quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],c,2)
 }
 function face(x,y,z,w,h,c){
  quad([x,y,z-w/2],[x,y,z+w/2],[x,y+h,z+w/2],[x,y+h,z-w/2],c,2)
 }
 function coil(x,z,t,detail){
  const n=detail?14:7
  function p(j,r,h){const a=j*tau/n+t;return [x+r*cos(a),h,z+r*sin(a)]}
  for(let i=0;i<n;i++){
   quad(p(i,.47,.14),p(i+1,.47,.14),p(i+1,.47,.39),p(i,.47,.39),i%2?steel:black)
   quad(p(i,.48,.19),p(i+1,.48,.19),p(i+1,.48,.25),p(i,.48,.25),i%5?ice:white,2)
   quad(p(i,.46,.14),p(i+1,.46,.14),p(i+1,.18,.14),p(i,.18,.14),i%3?0x2392d9:ice,2)
   if(detail)quad(p(i,.47,.39),p(i+1,.47,.39),p(i+1,0,.39),p(i,0,.39),i%3?steel:ice)
  }
 }
 function vehicle(kind,t,level,id){
  const taxi=kind==='taxi',bus=kind==='bus',w=bus?8.5:4.65,b=bus?2.36:1.94,h=bus?2.65:1.55
  const col=taxi?gold:bus?0xeee7ce:[0xcc4658,0x227989,0xacb6d6,0x8361be][id%4]
  slab(0,.58,0,w-.46,.73,b-.18,taxi?black:col,w,b)
  slab(bus?0:-.13,h/2+.45,0,bus?w-.12:3.16,h-.9,b-.12,windowBlue,bus?w-.44:2,b-.38,bus?-.09:-.19)
  slab(bus?-.09:-.32,h,0,bus?w-.32:2.16,.115,b-.26,col)
  for(let k of [-1,1]){
   stripe(0,.73,b*k*.504,w-.1,.14,bus?red:taxi?gold:ice)
   face((w*.5-.023)*k,.64,0,b*.82,.135,k<0?red:white)
   if(level){
    for(let j of [-1,1]){
     face(k*(w*.5-.012),.53,j*b*.33,.32,.16,k<0?red:ice)
     if(level===2)coil(k*(w/2-.83),j*b*.48,t*.88+j,true)
     else slab(k*(w/2-.83),.27,j*b*.51,.78,.17,.4,steel)
    }
    stripe(0,.34,k*b*.5,w-.43,.066,ice)
    if(bus){
     for(let i=-3;i<=3;i++)slab(i,1.78,k*1.08,.085,1.61,.11,black)
     for(let i=-3;i<=3;i++)stripe(i+.48,2.28,k*1.12,.77,.09,white)
    }else{
     slab(-.23,1.21,k*.86,.1,.61,.11,black)
     stripe(-1.14,.83,k*.981,.21,.055,white)
     for(let i=0;i<5;i++)stripe(-2+i*.14,.54,k*.965,.067,.12,steel)
    }
   }
  }
  if(taxi){
   slab(-.25,1.74,0,.46,.29,.88,gold,.33,.72)
   face(-.49,1.63,0,.84,.228,black);face(-.015,1.63,0,.84,.228,black)
   if(level===2){
    const rows=['111011101010111','010010101010010','010011100100010','010010101010010','010010101010111']
    rows.forEach((line,j)=>{
     for(let m=0;m<line.length;m++)if(line[m]==='1')
      for(let s of [-1,1])face(-.25+s*.249,1.801-j*.039,(7-m)*s*.045,.046,.041,white)
    })
    for(let s of [-1,1]){
     stripe(-.25,1.715,s*.416,.36,.062,white)
     for(let i=0;i<3;i++)face(-2.357,.551+i*.051,s*.63,.42,.019,0xffb0a2)
     face(-2.36,.615,s*.848,.11,.156,red)
     face(-2.355,.39,s*.36,.16,.047,0x72869a)
    }
    face(-2.352,.525,0,.47,.141,steel)
    face(-2.355,.584,0,.34,.04,white)
    slab(-1.629,1.021,0,.083,.083,1.78,steel)
    slab(-2.11,1,0,.264,.081,2.02,black)
    for(let m=0;m<4;m++)slab(-1.522+.071*m,1.094+.095*m,0,.029,.028,1.55,steel)
   }else face(-.501,1.675,0,.64,.131,white)
   if(level)for(let k of [-1,1])for(let i=0;i<12;i++)stripe(-1.07+i*.18,.733+(i%2)*.066,k*.982,.17,.066,black)
  }
  if(bus){face(4.06,2.29,0,1.76,.22,gold);slab(-1,2.81,0,3.4,.26,1.8,steel)}
  if(level===2){
   slab(-w*.5+.18,.4,0,.39,.22,b+.02,steel)
   for(let k of [-1,1]){
    face(-w*.5-.025,.39,k*.68,.29,.09,ice)
    stripe(.82,.97,k*.98,.37,.1,white)
    if(!bus)slab(1.84,.96,k*.79,.77,.08,.18,black)
   }
  }
 }
 function oval(y,rx,ry,rz,colour,x=0){
  const point=(i,h,r)=>[x+r*rx*cos(tau*i/8),y+h*ry,r*rz*sin(tau*i/8)]
  let last=-1,r=.14
  for(let [top,next] of [[-.42,.88],[.37,1],[.85,.69],[1,0]]){
   for(let i=0;i<8;i++)quad(point(i,last,r),point(i+1,last,r),point(i+1,top,next),point(i,top,next),colour,.86+.27*sin(i)+.2*top)
   last=top;r=next
  }
 }
 function person(id,a,near){
  const suit=coats[id%coats.length],body=skin[id%skin.length],pants=id%3?black:0x445477
  const stride=.31*sin(a),bounce=.032*abs(cos(a)),coat=id%4===0
  slab(0,1.16+bounce,0,.24,.56,.32,suit,.285,.456)
  if(near){
   oval(1.62+bounce,.122,.146,.113,body)
   oval(1.706+bounce,.135,.108,.124,id%5?black:0xcc763c,-.024)
   slab(.119,1.606+bounce,0,.039,.043,.033,body)
   if(!(id%2))for(let sign of [-1,1])face(.114,1.639+bounce,sign*.041,.031,.012,black)
   face(.111,1.556+bounce,0,.047,.008,0x702f35)
   if(id%3===0)slab(-.12,1.539+bounce,0,.086,.316,.196,black)
   slab(0,1.358+bounce,0,.325,.067,.43,id%3?steel:gold)
  }else{
  slab(0,1.605+bounce,0,.223,.274,.201,body,.245,.234)
  slab(-.029,1.733+bounce,0,.268,.13,.26,id%5?black:gold,.194,.191)
  }
  if(near){
   slab(0,1.466+bounce,0,.18,.12,.204,body)
   slab(-.17,1.17+bounce,0,.16,.36,.33,id%2?steel:0x742f55)
   face(-.255,1.14+bounce,0,.28,.035,ice)
   if(id%2)face(.125,1.6+bounce,0,.226,.071,black)
   if(coat)slab(-.035,.826+bounce,0,.383,.38,.54,suit,.253,.32)
   if(id%6===2)slab(.027,1.72+bounce,0,.396,.039,.38,0xad5b3e)
  }
  for(const k of [-1,1]){
   const f=stride*k,lift=max(0,cos(a)*k)*.115
   const knee=f*.47+lift*.72,step=f-lift*.7
   slab(knee,.67+lift*.18+bounce,k*.097,.156,.49,.159,pants,.184,.17,-knee)
   slab(step,.273+lift*.7,k*.097,.111,.408-lift*.56,.12,pants,.156,.154,knee-step)
   if(near)slab(step+.053,lift+.059,k*.097,.265,.106,.139,black,.18,.124,-.032)
   slab(-f*.42,1.234+bounce,k*.247,.105,.32,.124,suit,.151,.132,f*.42)
   slab(.065-f,.965+bounce,k*.247,.096,.276,.095,suit,.117,.114,f*.58-.065)
   if(near)slab(.065-f,.815+bounce,k*.247,.114,.145,.096,body)
  }
 }
 const walks=[]
 // Keep short walks within the same block, turning before the intersections.
 for(const [l,r] of [[21,69],[96,164],[193,268],[296,366],[401,470],[504,565],[590,616],[726,783],[817,887],[920,986],[1021,1073]]){
  for(let side of [-1,1])for(let line=0;line<2;line++){
   const lane=(l>885?9.22:8.10)+line*1.03
   let start=null
   for(let s=l;s<=r;s++){
    const [x,,z]=avenue(d,s,side*lane)
    const offWalk=pav&&s>65&&!pav.paved(x,z)&&!(side<0&&s>376&&s<451)
    if(s===r||offWalk||(pav&&crossings.some(q=>Math.abs(q.s-s)<2.7))||(side>0&&s>=208&&s<=222)||(side<0&&s>=191&&s<209)||solid(x,z,floor(x,z)+1.5)){
     if(start!==null&&s-start>11)walks.push([start,s-1,side*lane])
     start=null
    }else if(start===null)start=s
   }
  }
 }
 const frustum=new T.Frustum(),plane=new T.Matrix4(),ball=new T.Sphere()
 function tick(t,camera,{traffic=true,people=true,eco=false,night=true,rider=null,rain=false,field=null,detail=null,parks=true}={}){
  detail?.begin(eco,night,t,field||rain)
  cursor=0;shade=night?.69:1
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(plane.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  let list=[],nearest=200
  function queue(kind,id,p,r,lim,phase=0){
   ball.center.set(p[0],p[1],p[2]);ball.radius=r
   let dist=camera.position.distanceTo(ball.center)
   if(kind!=='fixed'&&kind!=='ped'&&kind!=='ride')nearest=min(dist,nearest)
   if(dist>lim||!frustum.intersectsSphere(ball))return
   list.push({kind,id,p,dist,phase})
  }
  if(detail)for(const {name,p,type,pose} of detail.spots){
   if(!({people,traffic,parks})[type])continue
   if(pav&&type==='people'&&p[1]!==34.046&&pav.paved(p[0],p[2]))p[1]=pav.surface(p[0],p[2])+.019
   queue('fixed',name,p,type==='parks'?8:type==='people'?2.35:5,135,pose||null)
  }
  if(traffic){
   const fleet=cars.at(t)
   for(let lane=0;lane<2;lane++){
    const n=lane?17:45,r=lane?3.5:2.85,length=2*(d.length-26+PI*r)
    for(let i=0;i<n;i++){
     let p=circuit(d,lane?20.2*t+length*i/n+61:fleet[i].position,r)
     if(!lane&&p[3]<-2){
      // Pass the stopped bus on the median side.
      const delta=.87*(1-T.MathUtils.smoothstep(Math.abs(p[0]-201),10,25))
      p[0]-=Math.sin(p[3])*(-delta);p[2]+=Math.cos(p[3])*(-delta)
     }
     p[1]+=lane?21.6+.31*sin(t*1.4+i):.34+.04*sin(t*2+i)
     const type=lane?'taxi':i%6===2?'bus':i%4===1?'taxi':'car'
     queue(type,i,p,5,eco?135:275)
    }
   }
   garages.forEach(([x,b,y],i)=>queue('taxi',i,[x+.079*b,y+.32+.075*sin(t+i)+(i===0?.16:2.7)*(1+cos(t*.46+i*2)),b-.079*x,1.492],4,190))
  }
  if(people&&pav)for(const j of crossings)for(let k=0;k<2;k++){
   const state=pedestrian(t,j,k),p=avenue(d,state.s,state.side)
   state.name=['neon','shadow','inventor','viajera','ironclad','sombrero','cy7x','centinela'][(j.id*2+k)%8]
   p[1]=pav.surface(p[0],p[2])+.021
   p[3]+=state.heading
   queue('ped',700+j.id*2+k,p,2.4,eco?42:72,state)
  }
  if(people)walks.forEach(([l,r,b],j)=>{
   const n=Math.ceil((r-l)/19),section=(r-l)/n
   for(let i=0;i<n;i++){
    const id=j*17+i
    const name=['sombrero','neon','n7','cy7x','shadow','centinela','inventor','viajera','ironclad'][(j*5+i*2)%9]
    const velocity=(name==='n7'?1.02:1.24)+(id%4)*.052
    const state=shuttle(t+id*5.327,section-1.25,velocity,1.28+id%5*.32)
    const s=l+.61+i*section+state.along,p=avenue(d,s,b)
    p[1]=pav&&Math.abs(b)<11&&s>66&&s<1020?pav.surface(p[0],p[2])+.022:floor(p[0],p[2])+.049;p[3]+=state.heading
    state.name=name
    queue('ped',id,p,2,eco?43:76,state)
   }
  })
  if(rider)list.push({kind:'ride',id:0,p:rider,dist:-1})
  const priority=a=>a.kind==='ride'?-100:a.kind==='ped'&&a.id>=700&&a.dist<18?a.dist-19:a.kind==='fixed'&&a.dist<14&&a.id!=='pino'&&a.id!=='abedul'?a.dist-18:a.dist
  list.sort((a,b)=>priority(a)-priority(b))
  let drawn=0
  if(rain){
   // Streaks wrap through a volume around the eye and share the scene depth buffer.
   const eye=camera.position,side=camera.matrixWorld.elements
   base(0,0,0,0)
   for(let j=1;j<=Math.round((eco?360:940)*rain);j++){
    let x=eye.x+wrap(j*15.37+t*.89-eye.x,27)-13.5
    let y=eye.y+wrap(j*7.57-t*(10+j%5)-eye.y,22)-11
    let z=eye.z+wrap(j*8.623-t*.34-eye.z,27)-13.5
    let w=(.008+j%3*.004)*(.80+.65*rain),dx=side[0]*w,dz=side[2]*w,l=.22+j%6*.067
    quad([x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx+.023,y-l,z+dz],[x-dx+.023,y-l,z-dz],night?(j%5?0x667494:0xa9bedd):(j%4?0xb9d8ef:0xf2fcff),2)
   }
  }
  for(const {kind,id,p,dist,phase} of list){
   if(cursor>(maxTri-1100)*9)break
   if(kind==='fixed'){
    if(detail.show(id,p,dist,phase))drawn++
    continue
   }
   const human=kind==='ped'
   base(...p.slice(0,4),human?.94+.026*(id%6):1,p[4]||0)
   if(human){
    // Retain the low-cost silhouettes only beyond the nearby animated crowd.
    if(!detail?.show(phase.name,p,dist,phase)){
     if(!detail||dist>14||id>=700)person(id,Math.asin(Math.sin(phase.meters*5.1)*phase.walk),dist<24)
     else continue
    }
   }
   else if(!detail?.show(kind==='ride'||kind==='taxi'?'aerotaxi':kind==='bus'?'omnibus':carModel(id),p,dist))vehicle(kind==='ride'?'taxi':kind,t,dist<28?2:dist<72?1:0,id)
   if(night&&!human&&kind!=='ride'&&dist<54&&p[1]-floor(p[0],p[2])<1.6){
    // Local glints below the thrusters. Project each corner onto the street.
    const hit=(x,b)=>{const u=X+x*C-b*S,v=Z+x*S+b*C;return [u,floor(u,v)-.076,v]}
    for(const k of [-1,1]){
     let x=kind==='bus'?4.3:2.34
     for(let m=0;m<5;m++){
      let offset=x+m*.58+.15,w=.18+.04*m,b=k*.61
      quad(hit(offset,b-w),hit(offset,b+w),hit(offset+.54,b+w),hit(offset+.54,b-w),[0x8dc7dd,0x5982a5,0x3c5c7e,0x2b425e,0x25334b][m],2)
     }
     quad(hit(-x,(k*.61-.13)),hit(-x,(k*.61+.13)),hit(-x-1.3,(k*.61+.04)),hit(-x-1.3,(k*.61-.04)),0x913151,2)
    }
   }
   drawn++
  }
  if(cursor>vs.length)throw Error('Exceso de geometría animada')
  geo.setDrawRange(0,cursor/3)
  for(const a of [geo.attributes.position,geo.attributes.color]){
   a.clearUpdateRanges();if(cursor)a.addUpdateRange(0,cursor);a.needsUpdate=true
  }
  return {drawn,nearest,triangles:cursor/9}
 }
 return {tick,walks,mesh}
}
