import * as T from 'three'
import {shops,shopSheet} from './vidrieras.js'

// Street-facing edge of each existing plot. Widths and heights come from the
// compact model. Repeated plots turn the corner or break up a long frontage.
// plot, edge, neighbourhood, building vocabulary, storefronts (−1 = lobby)
export const blocks=[
 [597,5,0,'deco',[18,3,-1,15]],
 [597,6,0,'deco',[1,-1,0,14]],
 [594,2,0,'ribbon',[6,2,-1]],
 [593,2,0,'brick',[5,-1,8]],
 [595,0,0,'hotel',[-1,11]],
 [595,1,0,'hotel',[11]],
 [595,2,0,'hotel',[7]],
 [1472,0,1,'workshop',[17,14,-1,16]],
 [589,8,1,'port',[12,-1]],
 [589,9,1,'port',[18,13,-1,9,10]],
 [590,6,2,'ribbon',[4,-1,7,1,16,-1,15]],
 [708,0,3,'terraces',[3,18,-1,5,4,17,-1,10,13,-1,6]],
 [708,1,3,'terraces',[8,14]]
]
const palette={
 restored:['#b7c5ac','#fff3d6','#34473e','#895442'],
 signal:['#446374','#9eb1b6','#112534','#78faff'],
 aged:['#b19784','#d5c2a9','#534138','#763724'],
 deco:['#e9d3aa','#f6e6c9','#604334','#914233'],
 ribbon:['#b7c5c2','#e4e3d4','#294051','#2b6976'],
 hotel:['#ccb48b','#f9dda3','#423131','#874336'],
 port:['#9eaba7','#ebebe2','#223044','#166779'],
 brick:['#bf7454','#ecc6a5','#473b38','#265552'],
 terraces:['#dbd3b8','#fbf2d9','#334043','#29655f'],
 workshop:['#cead88','#f0dabc','#693f36','#355a57']
}
const white='#ffffff',dark='#1b2730',brass='#cb965d'
const solid=[1936,1900,26,68],bright=[2001,1900,28,64]
const patch=i=>[i*256,1680,256,200],windowUV=i=>[i*256,1440,256,240]
const tint=new Map()
function rgb(s){
 if(!tint.has(s)){
  const c=new T.Color(s);tint.set(s,[c.r,c.g,c.b].map(x=>Math.round(x*255)))
 }
 return tint.get(s)
}
export function frontage(d,floor,list=blocks){
 const batches=new Map(),faces=[]
 for(const [id,edge,group,style,units,roofKit,space=1,street] of list){
  const [,roof,pts]=d.walls[id]
  const [x,z]=pts[(edge+1)%pts.length],[X,Z]=pts[edge]
  const L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L
  const P=(u,y,r)=>[x+dx*u-dz*r,y,z+dz*u+dx*r]
  const surface=u=>{const [a,,b]=P(u,0,.34);return floor(a,b)}
  const signal=style==='signal',aged=style==='aged',restored=style==='restored'
  const [paint,ivory,metal,accent]=palette[style]
  const wall=street?('#'+new T.Color(paint).multiplyScalar([.82,1,.94,1.08,1.15][id%5]).getHexString()):paint
  const early=style==='deco',modern=signal||style==='port'||style==='ribbon',long=style==='terraces'
  const top=id===594?47.30:roof
  let near=false
  const emit=(a,b,c,e,col,uv=solid)=>{
   const key=group*2+Number(near)
   if(!batches.has(key))batches.set(key,{v:[],u:[],ix:[],c:[],group,near})
   const m=batches.get(key),i=m.v.length/3
   m.v.push(...a,...b,...c,...e);m.ix.push(i,i+1,i+2,i,i+2,i+3)
   const [p,q,w,h]=uv,l=(p+2)/2048,r=(p+w-2)/2048,t=(q+2)/2048,f=(q+h-2)/2048
   m.u.push(l,t,r,t,r,f,l,f)
   const color=rgb(col);for(let k=0;k<4;k++)m.c.push(...color)
  }
  function face(a,b,y,h,r,col,uv=solid){
   if(b-a<.01||h<.01)return
   emit(P(a,y+h,r),P(b,y+h,r),P(b,y,r),P(a,y,r),col,uv)
  }
  function box(a,b,y,h,r,s,col,uv=solid){
   if(b-a<.01||h<.01)return
   face(a,b,y,h,s,col,uv)
   const shade=new T.Color(col).multiplyScalar(.55),side='#'+shade.getHexString()
   for(const i of [a,b])emit(P(i,y+h,r),P(i,y+h,s),P(i,y,s),P(i,y,r),side)
   for(const v of [y,y+h])emit(P(a,v,r),P(b,v,r),P(b,v,s),P(a,v,s),v===y?side:col)
  }
  const g=Math.max(...Array.from({length:13},(_,i)=>surface(L*i/12)))
  const spring=g+(style==='workshop'?3.64:4.16)
  const depth=street?.46:early?.32:.445
  const front=street?.605:(id===593||id===589||id===1472)?.60:.49
  const n=units.length,bay=L/n
  // Stone piers, below-grade skirting and separate thresholds along the slope.
  const base=Math.min(surface(0),surface(L))-1
  box(.01,L-.01,base,spring-base,0,depth,metal)
  for(let i=0;i<n;i++){
   const a=i*bay,b=a+bay,u=(a+b)/2,shop=units[i]
   const ground=Math.max(...Array.from({length:7},(_,j)=>surface(a+j*bay/6)))+.11
   const y=ground+.06,entry=shop<0
   const [name,,bg,fg,kind]=shops[entry?19:shop]
   const l=a+.23,r=b-.23,f=depth+.048
   const lintel=y+2.72
   faces.push({id,edge,shop,name,ground,L:bay,position:P(u,y,f),dx,dz})
   face(l,r,y-.06,spring-y+.06,depth+.012,entry?wall:bg)
   if(shop===-2){
    // Residential ground floor. The sill is above the highest point of the bay.
    face(l,r,y-.14,spring-y+.13,f,wall,patch(aged?7:restored?2:0))
    const s=(r-l)*.17
    face(l+s-.08,r-s+.08,y+.62,1.98,f+.025,metal)
    face(l+s,r-s,y+.70,1.8,f+.045,white,windowUV((id+i*5)%8))
    box(l+s-.12,r-s+.12,y+.52,.13,f,f+.22,ivory)
    near=true
    if(restored||aged||style==='brick'){
     for(let k=l+s;k<r-s;k+=.22)face(k,k+.032,y+.62,1.95,f+.11,dark)
     for(let h of [.82,1.68,2.32])face(l+s,r-s,y+h,.042,f+.119,dark)
    }
    near=false
   }else if(entry){
    const margin=Math.max(0,(bay-2.9)/2)
    face(a+margin,b-margin,y,2.74,f,white,patch(5))
    face(l,r,lintel+.03,.58,f,brass,patch(4))
    near=true
    if(margin>.8){
     face(a+.27,a+margin-.08,y+.1,2.6,f,metal,patch(4))
     face(b-margin+.08,b-.27,y+.1,2.6,f,metal,patch(4))
     box(a+.34,a+margin-.18,y+1.12,.81,f,f+.035,white,patch(6))
    }
    box(l,r,lintel+.62,.15,f,1.37,metal)
    box(l+.05,r-.05,lintel+.59,.045,1.19,1.28,'#ffd994',bright)
    near=false
   }else{
    const sx=shop%6*340,sy=Math.floor(shop/6)*204
    face(l,r,y,2.68,f,white,[sx,sy+57,340,147])
    box(l-.035,r+.035,lintel,.79,f,f+.145,white,[sx,sy,340,57])
    face(l,r,lintel+.8,Math.max(.01,spring-lintel-.8),f,metal,patch(4))
    near=true
    if(!['garage','shut'].includes(kind)){
     for(const offset of [.012,.324,.653,.95])box(l+(r-l)*offset,l+(r-l)*offset+.052,y,2.69,f,f+.075,dark)
     box(l,r,y+2.24,.065,f,f+.075,dark)
     box(l,r,y,.09,f,f+.068,metal)
    }
    if(['bar','bread','books','news'].includes(kind)){
     // A projecting canvas canopy with stitched bands and a short valance.
     const count=Math.max(5,Math.round((r-l)/.39))
     for(let k=0;k<count;k++){
      let p=l+(r-l)*k/count,q=l+(r-l)*(k+1)/count
      const fabric=k%2&&kind!=='books'?ivory:bg
      emit(P(p,lintel-.015,f),P(q,lintel-.015,f),P(q,lintel-.37,1.43),P(p,lintel-.37,1.43),fabric)
      face(p,q,lintel-.535,.17,1.43,fabric)
     }
    }
    if(space&&top-spring>2.55&&['pharmacy','hotel','bar','garage','records','bread','power'].includes(kind)&&units[i-1]!==shop){
     const p=l+.12,v=spring+.33
     box(p-.04,p+.04,v+.11,.1,.2,1.80,dark)
     box(p-.04,p+.04,v+1.6,.1,.2,1.80,dark)
     box(p-.10,p+.10,v,1.84,1.38,2.32,bg)
     for(const sign of [-1,1]){
      let k=p+sign*.106,r0=sign>0?2.32:1.38,r1=3.70-r0
      emit(P(k,v+1.84,r0),P(k,v+1.84,r1),P(k,v,r1),P(k,v,r0),white,[shop*45,1880,45,168])
     }
     face(p-.055,p+.055,v+.06,1.72,2.325,fg,bright)
    }
    near=false
   }
   box(a+.014,a+.23,base,spring-base,.015,f+.066,ivory,patch(2))
   box(b-.23,b-.014,base,spring-base,.015,f+.066,ivory,patch(2))
   box(l,r,ground-.095,.15,depth-.03,f+.09,'#a69d87')
   if(i%2===0&&!entry&&bay>4)face(b-.195,b-.042,y+1.4,.27,f+.07,brass,patch(4))
  }
  box(0,L,spring-.21,.22,0,front+.29,ivory)
  box(0,L,spring+.01,.09,.03,front+.23,metal)
  const rows=top-spring<2.35?0:Math.max(1,Math.round((top-spring-.44)/(style==='hotel'?3.74:3.24)))
  const step=(top-spring-.44)/(rows||1),cols=Math.max(1,Math.round(L/(modern?3.05:3.44))),w=L/cols
  box(0,L,spring+.1,top-spring-.1,0,front,wall)
  for(let j=0;j<rows;j++){
   const y=spring+.10+j*step
   const balconies=long||style==='brick'&&j%2===0||(early||restored)&&j===0
   for(let k=0;k<cols;k++){
    const a=k*w,b=a+w,middle=k===(cols>>1)
    const margin=modern?.046:early&&middle?.105:style==='brick'?.22:.155
    const l=a+w*margin,r=b-w*margin
    const floorY=y+(balconies?.16:modern?.59:.66),h=y+step*.86-floorY
    const variant=((Math.imul(1+id+j*379+k*23,2654435761)>>>22)^(j*13+k*5))%8
    face(a,b,y,step,front+.016,modern?(style==='port'?metal:wall):wall,patch(aged?7:style==='brick'||style==='workshop'?1:early||style==='hotel'?2:0))
    face(l-.07,r+.07,floorY-.07,h+.16,front+.047,metal)
    face(l,r,floorY,h,front+.064,white,windowUV(variant))
    if(restored){
     face(l-.14,r+.14,floorY+h+.08,.16,front+.14,ivory)
     face((a+b)*.5-.12,(a+b)*.5+.12,floorY+h-.08,.38,front+.18,brass)
    }
    if(signal&&j%3===1)face(a,b,y+.21,.074,front+.088,id%2?'#ff9e63':'#6cf7ed',bright)
    near=true
    if(!modern&&j<7)box(l-.13,r+.13,floorY-.12,.12,front,front+.22,ivory)
    if((k*7+j*19+id)%9===0&&j<8&&!early&&w>2.5){
     box(b-.97,b-.11,y+.12,.52,front+.025,front+.43,white,patch(3))
    }
    near=false
   }
   if(modern||long||early&&j%3===0||j===0)
    box(0,L,y+step-.15,.155,front-.03,front+(long?.42:.24),ivory)
   if(balconies){
    for(let k=0;k<cols;k+=3){
     const a=k*w+.15,b=Math.min(L,(k+3)*w)-.15
     box(a,b,y,.16,front,1.31,ivory)
     face(a,b,y+.17,.075,1.30,metal)
     face(a,b,y+.97,.085,1.30,metal)
     near=true
     for(let m=a;m<b;m+=.69)face(m,m+.047,y+.2,.79,1.3,metal)
     for(let m of [a,b])emit(P(m,y+.98,front),P(m,y+.98,1.30),P(m,y+.22,1.30),P(m,y+.22,front),accent)
     if((j+k+id)%3===1){
      box(a+.3,a+1.5,y+.78,.19,1.29,1.53,'#925343')
      box(a+.32,a+1.47,y+.965,.16,1.26,1.5,'#496443')
     }
     near=false
    }
   }
  }
  const crown=early||restored||style==='hotel'
  if(crown||style==='port'||signal){
   for(let k=0;k<=cols;k++){
    if((signal||style==='port')&&k%3)continue
    const mid=Math.max(.17,Math.min(L-.17,k*w))
    box(mid-.14,mid+.14,spring+.1,top-spring+.19,front,front+.23,crown?ivory:accent)
    if(crown){
     box(mid-.20,mid+.20,top-.58,.81,front,front+.31,ivory)
     face(mid-.044,mid+.044,spring+.65,top-spring-.96,front+.25,brass)
    }else face(mid-.04,mid+.04,spring+.7,top-spring-1,front+.25,'#69e6eb',bright)
   }
  }
  box(0,L,top-.32,.33,-.55,front+.32,ivory)
  box(0,L,top+.01,.12,-.52,front+.31,metal)
  if(roofKit){
   const [fraction,type]=roofKit,v=L*fraction
   // Roof elements have a bearing slab set back from the parapet.
   box(v-1.45,v+1.45,top-.08,.25,-4.2,-1.25,metal)
   if(type==='tank'){
    const ring=(j,y,r)=>P(v+r*Math.cos(Math.PI*j/6),top+y,-2.7+r*Math.sin(Math.PI*j/6))
    for(let j=0;j<12;j++){
     const tone=j<5?'#9faaa8':'#596974'
     for(const [y,h,r,q] of [[.17,1.66,1.05,1.06],[1.66,1.77,1.09,1.09],[1.77,2.1,1.09,.18],[2.1,2.12,.18,0]])
      emit(ring(j,y,r),ring(j+1,y,r),ring(j+1,h,q),ring(j,h,q),h===1.77?metal:tone)
    }
    box(v+1.12,v+1.21,top,.98,-2.8,-2.69,metal)
   }else if(type==='hvac'){
    for(const offset of [-.68,.68])box(v+offset-.61,v+offset+.61,top+.17,1.04,-3.89,-1.61,white,patch(3))
    box(v-.9,v+.9,top+1.21,.19,-3.51,-2.1,metal)
   }else{
    box(v-.5,v+.5,top+.17,1.15,-3.24,-2.23,ivory,patch(4))
    box(v-.055,v+.055,top+1.32,3.55,-2.76,-2.65,metal)
    for(let m=0;m<3;m++)box(v-1+m*.18,v+1-m*.18,top+3.2+m*.6,.06,-2.81,-2.62,dark)
   }
  }
  if((id===708||id===590||id===597)&&L>20&&edge!==5){
   const v=L*.42
   box(v-1.7,v+1.7,top,2.9,-4.4,-1.45,metal,patch(4))
   box(v-1.78,v+1.78,top+2.91,.22,-4.52,-1.36,ivory)
   box(v-.052,v+.052,top+3.1,4,-2.4,-2.3,metal)
   for(let k=0;k<3;k++)box(v-1+k*.22,v+1-k*.22,top+5.7+k*.63,.058,-2.47,-2.26,dark)
  }
 }
 return {batches,faces}
}

export function installLibertador(parent,d,floor,layout,neighbourhoods){
 const {batches}=layout
 const material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 material.userData.future=true
 const updateBlocks=neighbourhoods?.install(parent,material)
 const streets=[]
 let nightMode=null
 for(const batch of batches.values()){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(batch.v,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(batch.c,3,true))
  g.setAttribute('uv',new T.Float32BufferAttribute(batch.u,2))
  g.setIndex(batch.ix);g.computeBoundingBox();g.computeBoundingSphere()
  const mesh=new T.Mesh(g,material)
  mesh.visible=false;mesh.name='Libertador '+batch.group+(batch.near?' · cerca':'')
  parent.add(mesh);streets.push({mesh,near:batch.near,group:batch.group})
 }
 return (cam,planes,night,eco,layerA,layerB,low,layers)=>{
  let active=updateBlocks?.(cam,planes,low,eco,layers)||false
  for(const {mesh,near,group} of streets){
   const box=mesh.geometry.boundingBox
   mesh.visible=parent.visible&&layerB&&(group!==0||layerA)&&planes.intersectsBox(box)&&
    box.distanceToPoint(cam.position)<(near?(eco?49:81):(eco?138:210))
   active||=mesh.visible
  }
  if(!active||night===nightMode)return
  // Keep a single daytime or evening texture in memory.
  material.map?.dispose()
  const tex=new T.CanvasTexture(shopSheet(night))
  tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  material.map=tex;material.needsUpdate=true;nightMode=night
 }
}

// Keep walkers outside the pilasters and street-level cladding.
export function streetContact(d){
 const segments=blocks.map(([id,edge])=>{
  const [,top,pts]=d.walls[id],a=pts[edge],b=pts[(edge+1)%pts.length]
  const dx=b[0]-a[0],dz=b[1]-a[1]
  return [a[0],a[1],dx,dz,dx*dx+dz*dz,top]
 })
 return (x,z,h)=>x>430&&x<540&&z< -150&&z> -343&&segments.some(([a,b,u,v,len,top])=>{
  const s=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/len))
  return h<top+1.5&&(x-a-s*u)**2+(z-b-s*v)**2<.64
 })
}

// Baked pools of shop light. This only illuminates the nearby pavement.
export function spillTexture(faces){
 const data=new Uint8ClampedArray(1280*640*4)
 for(const {shop,position:[x,y,z],L,dx,dz} of faces){
  if([-2,4,5,6,7,12,14,16,18,24,29,31,35,39].includes(shop))continue
  const cold=[1,2,9,17,22,23,26,27,28,30,33,36,39].includes(shop),energy=shop<0?.42:1
  const color=cold?[54,157,194]:[211,111,45]
  const a=Math.floor(x-60),b=Math.floor(z+360)
  for(let j=b-9;j<=b+9;j++)for(let i=a-9;i<=a+9;i++){
   if(j<0||i<0||i>=1280||j>=640)continue
   const u=i+.5+60-x,v=j+.5-360-z
   const along=u*dx+v*dz,depth=v*dx-u*dz
   if(depth<0||depth>5.5)continue
   const t=Math.max(0,1-depth/5.5)**2*Math.max(0,1-(along/(L*.55+depth*.33))**2)**2*energy
   if(t<.003)continue
   const s=4*(j*1280+i)
   for(let k=0;k<3;k++)data[s+k]+=color[k]*t
   data[s+3]=(y+20)*5
  }
 }
 const texture=new T.DataTexture(new Uint8Array(data.buffer),1280,640)
 texture.magFilter=texture.minFilter=T.LinearFilter;texture.needsUpdate=true
 return texture
}
