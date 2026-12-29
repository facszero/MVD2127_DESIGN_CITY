import * as T from 'three'
export function infrastructure({at,quad,box,face,glass,poster,shop,blocks,free,tower,iron,metal,black,ice,gold,palette,painted,animated,root,solid}){
 const tau=Math.PI*2
 const coral='#ff5b67',lime='#9cffe1',ivory='#ffedbb'
 const moving=[]
 function beam(p,q,w,c){
  const x=new T.Vector3(...p),y=new T.Vector3(...q),n=y.clone().sub(x).normalize()
  const u=new T.Vector3().crossVectors(n,Math.abs(n.y)>.97?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize().multiplyScalar(w*.5)
  const v=new T.Vector3().crossVectors(u,n).normalize().multiplyScalar(w*.5)
  const corner=(a,i)=>a.clone().addScaledVector(u,i===0||i===3?-1:1).addScaledVector(v,i<2?-1:1).toArray()
  for(let i=0;i<4;i++)quad(corner(x,i),corner(y,i),corner(y,(i+1)%4),corner(x,(i+1)%4),c)
 }
 function band(x,y,b,rx,rz,h,color,n=36,segments=1){
  const point=(i,e)=>at(x+rx*Math.cos(tau*i/n),y+e,b+rz*Math.sin(tau*i/n))
  for(let i=0;i<n;i++)if(segments===1||i%segments)quad(point(i,h),point(i+1,h),point(i+1,0),point(i,0),color)
 }
 function cylinder(x,y,b,r,z,h,c,n=28){
  band(x,y,b,r,z,h,c,n)
  for(let i=0;i<n;i++){
   let p=t=>at(x+r*Math.cos(t),y+h,b+z*Math.sin(t))
   quad(p(tau*i/n),p(tau*(i+1)/n),at(x,y+h,b),at(x,y+h,b),c)
  }
 }
 // Each projection is geometry with its own depth, even without WebGL.
 function projection(s,y,b,r,accent,kind){
  let arr=[],cols=[],indices=[]
  function strip(path,thickness,c,n=56,skip=0){
   const rgb=new T.Color(c)
   for(let j=0;j<n;j++){
    if(skip&&j%skip===0)continue
    const u=new T.Vector3(...path(tau*j/n)),v=new T.Vector3(...path(tau*(j+1)/n)),off=v.clone().sub(u).normalize()
    let perp=off.clone().cross(new T.Vector3(0,1,0));if(perp.length()<.01)perp.set(1,0,0)
    perp.normalize().multiplyScalar(thickness);let cross=off.clone().cross(perp)
    for(let d of [perp,cross]){
     let k=arr.length/3
     for(let [point,h] of [[u,1],[v,1],[v,-1],[u,-1]]){
      arr.push(...point.clone().addScaledVector(d,h).toArray());cols.push(...rgb.toArray().map(f=>Math.round(f*255)))
     }indices.push(k,k+1,k+2,k,k+2,k+3)
    }
   }
  }
  if(kind==='sol'){
   for(let j=-5;j<=5;j++){
    const v=j/6,w=Math.sqrt(1-v*v)
    strip(t=>[w*Math.cos(t),v,w*Math.sin(t)],.016,j%3?accent:ivory,36,9)
   }
   for(let j=0;j<5;j++)strip(t=>[Math.cos(t)*Math.cos(j*.6283),Math.sin(t),Math.cos(t)*Math.sin(j*.6283)],.012,accent,36)
   for(let j of [-1,1])strip(t=>[1.47*Math.cos(t),j*.47*Math.sin(t),1.35*Math.sin(t)],.023,ivory,72,12)
  }else{
   for(let j=0;j<3;j++)strip(t=>[Math.cos(t)*(1.08+.24*Math.sin(5*t)),Math.sin(t)*(1.08+.24*Math.sin(5*t)),.22*Math.cos(t*5)+j*.18],.028,j===1?ivory:accent,70)
   strip(t=>[.73*Math.cos(t),.73*Math.sin(t),0],.045,ivory)
   strip(t=>[1.43*Math.cos(t),1.43*Math.sin(t),0],.03,accent,80,5)
  }
  let geo=new T.BufferGeometry
  geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.setAttribute('color',new T.Uint8BufferAttribute(cols,3,true));geo.setIndex(indices);geo.computeVertexNormals()
  let obj=new T.Mesh(geo,solid)
  obj.userData.live=true;obj.position.set(...at(s,y,b));obj.scale.setScalar(r);root.add(obj)
  moving.push({obj,y,kind})
 }
 // Twin towers behind the Entrevero. Their open centre frames the sky.
 function gateway(s,b,h,accent,kind){
  let w=kind?24:31,offset=kind?22:29
  if(!free(s,b,offset+w/2+3,21))return
  for(let side of [-1,1]){
   let x=s+side*offset
   box(x,h*.5-4,b,w,h+8,30,black,true)
   for(let sign of [-1,1]){
    for(let j=0;j<4;j++){
     face(x,20+h*.22*(j+.5),b+sign*15.12,sign*(w-1),0,h*.217,glass((j+kind)%4))
     face(x+sign*(w/2+.12),20+h*.22*(j+.5),b,0,-sign*29,h*.217,glass((j+kind+1)%4))
     box(x,20+j*h*.22,b,w+2,1.75,32,metal)
    }
    box(x+side*(w/2-1),h*.53,b+sign*15.7,2.1,h*.96,1.8,metal)
    box(x+side*(w/2-1),h*.53,b+sign*16.68,.55,h*.96,.21,accent)
    for(let i=0;i<4;i++)box(x+side*(w/2-.8-i*2.8),h+4-i*3,b+sign*13,2.5,13+i*4,5,iron)
   }
   box(x,h+2,b,w*.75,4,23,iron)
   for(let k=0;k<4;k++)box(x,h+5+k*1.9,b,w*.68-k*2,1.4,21-k*2,k===1?accent:metal)
   box(x,h+14,b,.6,14,.6,metal);box(x,h+21,b,.9,1,.9,coral)
  }
  for(let dy of [.48,.84]){
   let y=h*dy;box(s,y,b,offset*2,8,12,metal,true)
   for(let sign of [-1,1]){
    box(s,y-3.7,b+sign*6.2,offset*2,.54,.46,accent)
    for(let i=-3;i<3;i++)beam(at(s+i*5,y+(i%2?3:-3),b+sign*6.2),at(s+i*5+5,y+(i%2?-3:3),b+sign*6.2),.68,black)
   }
  }
  projection(s,h*.66,b,kind?6.4:8.3,accent,kind?'flor':'sol')
 }
 gateway(435,168,186,ice,0)
 gateway(913,-162,154,coral,1)
 // The rounded transmission tower carries a panoramic display.
 for(let [s,b,h,accent,ad] of [[287,-143,124,gold,5],[507,86,133,ice,3],[860,123,158,coral,8]]){
  if(!free(s,b,26,26))continue
  cylinder(s,-4,b,12,12,h,iron)
  blocks.push([s-13,s+13,b-13,b+13,-5,h+26])
  for(let i=0;i<12;i++){
   const t=i*tau/12
   box(s+12*Math.cos(t),h*.47,b+12*Math.sin(t),.71,h,.71,i%3?metal:accent)
  }
  for(let j=0;j<5;j++){
   let y=h-64+j*12
   cylinder(s,y,b,18,18,11,black,36)
   band(s,y+.3,b,18.15,18.15,.45,j%2?accent:ivory,48,8)
   for(let i=0;i<24;i++){
    let point=(k,z)=>at(s+18.15*Math.cos(k*tau/24),z,b+18.15*Math.sin(k*tau/24))
    let u=poster((j+ad+Math.floor(i/4))%12)
    u[0]+=i%4*128;u[2]=128
    quad(point(i+1,y+10.5),point(i,y+10.5),point(i,y+1.2),point(i+1,y+1.2),'white',u)
   }
  }
  cylinder(s,h-5,b,15,15,3,metal);band(s,h-1,b,16,16,.6,accent)
  for(let j=0;j<7;j++)cylinder(s,h+j*2,b,10-j,10-j,1.45,j%2?metal:iron)
  cylinder(s,h+13,b,1,1,17,metal,8);band(s,h+30,b,1,1,1,coral)
 }
 // Aerial terminal at the edge of Fabini, two landing pads and a concourse.
 function station(x,b,y,col,idx){
  const sign=b<0?-1:1
  const rear=b+sign*13
  box(x,y-2,rear,22,3,10,iron,true)
  box(x,y+2.4,rear,21.2,5,8.4,black,true)
  for(let k of [-1,1]){
   face(x+k*10.67,y+2.5,rear,0,-k*8,3.9,glass(2))
   box(x+k*9.1,y/2-2,rear,1.6,y+5,4,metal,true)
   beam(at(x+k*9,y-13,rear),at(x+k*2.3,y-1,b),.94,iron)
   beam(at(x+k*9,y-13,rear),at(x+k*2.3,y-1,b),.24,ivory)
   box(x+k*9.1,y/2,rear-sign*2.1,.24,y,.26,col)
   box(x+k*3.1,y-.27,b+sign*8.2,1,1,6,iron)
   box(x+k*3.1,y+.21,b+sign*8.2,.11,1.2,6,col)
  }
  box(x,y-.5,b+sign*8,6,.91,6,metal,true)
  face(x,y+2.4,rear-sign*4.24,-sign*19,0,4,shop(idx))
  box(x,y+5.23,rear,23,.61,10,metal)
  box(x,y+5.61,rear,23,.12,10,col)
  box(x,y+5.9,rear,12,.6,7,iron)
  band(x,y+6.28,rear,3.6,3.6,.25,col)
  projection(x,y+14,rear,4.45,col,'sol')
  for(let k of [-1,1]){
   let bx=x+k*9.15
   cylinder(bx,y+5.9,rear,.23,.23,6.2,metal,8);band(bx,y+11.8,rear,.3,.3,.54,coral,8)
  }
 }
 station(376,-32,34,ice,0);station(455,-67,39,lime,7)
 // Passenger link on the west edge of the plaza and a skyline connection behind it.
 function tube(p,q,col){
  for(let dy of [-1.8,1.8]){
   beam(at(p[0],p[1]+dy,p[2]),at(q[0],q[1]+dy,q[2]),1.02,metal)
   beam(at(p[0],p[1]+dy+.55,p[2]),at(q[0],q[1]+dy+.55,q[2]),.2,col)
  }
  beam(at(...p),at(...q),3.44,iron)
  let r=Math.hypot(p[0]-q[0],p[2]-q[2]),n=Math.ceil(r/4)
  let dx=1.85*(q[2]-p[2])/r,dz=1.85*(p[0]-q[0])/r
  function point(t,side,dy){return at(p[0]+(q[0]-p[0])*t+side*dx,p[1]+(q[1]-p[1])*t+dy,p[2]+(q[2]-p[2])*t+side*dz)}
  for(let side of [-1,1]){
   beam(point(0,side,-1.48),point(1,side,-1.48),.24,col)
   for(let i=0;i<n;i++){
    beam(point(i/n,side,i%2?1.5:-1.5),point((i+1)/n,side,i%2?-1.5:1.5),.35,metal)
    const [x,y,z]=point(i/n,0,0)
    if(side===1){let s=(x-.079*z)/1.006241,b=(z+.079*x)/1.006241;blocks.push([s-3,s+3,b-3,b+3,y-2.4,y+3.5])}
   }
  }
 }
 tube([376,36,-45],[347,36,-45],ice);tube([455,41,-80],[485,41,-80],lime)
 tube([381,36,-45],[450,41,-80],ice)
 // Elevator buildings connect the two ends of the concourse to street level.
 for(const [x,y,b,c] of [[347,36,-45,ice],[485,41,-80,lime]]){
  box(x,y/2,b,6.6,y+1,6.6,iron,true)
  box(x,y,b,7.6,6.3,7.6,metal,true)
  for(let k of [-1,1]){
   box(x+2.45*k,y/2,b+3.34,.21,y,.2,c)
   box(x,y+2.45*k,b,7.7,.24,7.7,c)
  }
 }
 // Rooftop ports at the other end of the commercial area.
 for(let [x,b,y,col] of [[275,32,58,gold],[913,-29,71,coral],[542,28,74,ice]]){
  box(x,y-5,b,13,6,13,black,true)
  for(let j of [-1,1]){
   face(x+j*6.6,y-5,b,0,-j*12,4,shop(7))
   box(x+j*5.4,y-9,b,1.22,16,11,metal)
  }
  tube([x,y-5,b],[x,y-5,b+Math.sign(b)*24],col)
  box(x,y/2,b+Math.sign(b)*24,5,y,5,iron,true)
 }
 return function update(seconds){
  for(let {obj,y,kind} of moving){
   obj.position.y=y+.32*Math.sin(seconds*1.7)
   if(kind==='sol')obj.rotation.y=seconds*.53
   else {obj.rotation.z=seconds*.36;obj.rotation.y=.34*Math.sin(seconds*.55)}
  }
 }
}
