import * as T from 'three'
// Z-buffer for browsers without WebGL 2. Shadow depth is captured once from the same scene.
export function cpu(canvas,cam,groups){
 const ctx=canvas.getContext('2d',{alpha:false})
 let w,h,pixels,zbuf,image
 const scale=.78,sz=2048,light=new Float32Array(sz*sz).fill(-1e6)
 const batches=groups.filter(g=>!g.name.includes('_agua_'))
 function raster(ax,ay,az,bx,by,bz,cx,cy,cz,r,g,b,shade){
  const l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),u=Math.min(w-1,Math.floor(Math.max(ax,bx,cx))),top=Math.max(0,Math.ceil(Math.min(ay,by,cy))),end=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
  if(l>u||top>end)return
  const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay,d=ux*vy-uy*vx
  if(Math.abs(d)<1e-8)return
  const ds=vy/d,dt=-uy/d
  for(let y=top;y<=end;y++){
   let s=((l-ax)*vy-(y-ay)*vx)/d,t=(ux*(y-ay)-uy*(l-ax))/d
   for(let x=l,i=y*w+l;x<=u;x++,i++,s+=ds,t+=dt){
    if(s<-.00001||t<-.00001||s+t>1.00001)continue
    const z=az+s*(bz-az)+t*(cz-az)
    if(z<zbuf[i])continue
    zbuf[i]=z
    if(shade)continue
    let intensity=1
    if(bias>0&&z>0){
     const D=1/z,X=(x-w/2)*D/fl,Y=(h/2-y)*D/fl,Z=-D
     const U=(X*mat[0]+Y*mat[4]+Z*mat[8]+mat[12]+900)*scale+1024,V=(X*mat[2]+Y*mat[6]+Z*mat[10]+mat[14])*scale+1024
     let alt=(X*mat[1]+Y*mat[5]+Z*mat[9]+mat[13])
     let ix=Math.round(U+.76*alt*scale),iy=Math.round(V+.90*alt*scale)
     if(ix>=0&&ix<sz&&iy>=0&&iy<sz&&light[iy*sz+ix]>alt+1.3)intensity=1-bias
    }
    const k=i*4;pixels[k]=r*intensity;pixels[k+1]=g*intensity;pixels[k+2]=b*intensity
   }
  }
 }
 let mat,fl,bias=0
 w=h=sz;zbuf=light
 for(const o of batches){
  const {v,i,c}=o;let t=o.t=new Float32Array(v.length)
  o.geo=new T.Sphere().setFromPoints([new T.Vector3()])
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(v,3));geo.computeBoundingSphere();o.geo=geo.boundingSphere
  o.color=new Uint8ClampedArray(i.length);o.light=new Float32Array(i.length/3)
  for(let j=0;j<v.length;j+=3){
   t[j]=1024+(v[j]+900+v[j+1]*.76)*scale;t[j+1]=1024+(v[j+2]+v[j+1]*.9)*scale;t[j+2]=v[j+1]
  }
  for(let k=0;k<i.length;k+=3){
   let a=i[k]*3,b=i[k+1]*3,m=i[k+2]*3
   raster(t[a],t[a+1],t[a+2],t[b],t[b+1],t[b+2],t[m],t[m+1],t[m+2],0,0,0,true)
   let ux=v[b]-v[a],uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2],vx=v[m]-v[a],vy=v[m+1]-v[a+1],vz=v[m+2]-v[a+2]
   let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,len=Math.hypot(x,y,z)||1
   let up=Math.abs(y)/len,s=Math.max(0,(-x*.55+y*.72-z*.65)/len*.89)
   if(up>.8)s=.63
   o.light[k/3]=s*.43+.04
   o.color[k]=c[a]*(.595+up*.19+s*.70);o.color[k+1]=c[a+1]*(.684+up*.19+s*.55);o.color[k+2]=c[a+2]*(.74+up*.19+s*.4)
  }
 }
 let M=new T.Matrix4(),fr=new T.Frustum()
 return {type:'CPU',resize(){
  let f=Math.min(1,Math.sqrt(880000/(innerWidth*innerHeight)))
  w=canvas.width=Math.round(innerWidth*f);h=canvas.height=Math.round(innerHeight*f);zbuf=new Float32Array(w*h);image=ctx.createImageData(w,h);pixels=image.data
 },render(){
  cam.updateMatrixWorld();mat=cam.matrixWorld.elements;fl=h/2*cam.projectionMatrix.elements[5]
  let horizon=h/2+fl*mat[9]/Math.max(.0001,mat[5])
  let calls=0,triangles=0
  for(let y=0,k=0;y<h;y++){
   let a=Math.max(0,Math.min(1,(horizon-y)/h*1.7)),b=Math.min(1,Math.max(0,(y-horizon)/h*4))
   for(let x=0;x<w;x++,k+=4){
    let m=b*(Math.sin(y*.37+x*.013+Math.sin(y*.16+x*.003)*2)*4+Math.random()*5)
    pixels[k]=230-a*125-b*181+m;pixels[k+1]=233-a*52-b*109+m;pixels[k+2]=230-a*25-b*96+m;pixels[k+3]=255
   }
  }
  zbuf.fill(0);M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(M);let e=M.elements
  for(let o of batches){
   if(!fr.intersectsSphere(o.geo))continue
   let {v,i,t,color:c}=o;calls++
   for(let j=0;j<v.length;j+=3){
    let x=v[j],y=v[j+1],z=v[j+2],d=e[3]*x+e[7]*y+e[11]*z+e[15]
    t[j]=(e[0]*x+e[4]*y+e[8]*z+e[12])*w*.5;t[j+1]=-(e[1]*x+e[5]*y+e[9]*z+e[13])*h*.5;t[j+2]=d
   }
   for(let k=0;k<i.length;k+=3){
    let a=i[k]*3,b=i[k+1]*3,m=i[k+2]*3,A=t[a+2],B=t[b+2],C=t[m+2]
    if(Math.max(A,B,C)<.18)continue
    let d=Math.max(0,(A+B+C)/3),fog=1-Math.exp(-d*.00038-d*d*.00000013),r=c[k]*(1-fog)+211*fog,g=c[k+1]*(1-fog)+224*fog,blue=c[k+2]*(1-fog)+229*fog
    bias=o.light[k/3]*(1-fog)
    if(Math.min(A,B,C)<.18){
     let poly=[]
     for(let [s,u] of [[a,b],[b,m],[m,a]]){
      if(t[s+2]>=.18)poly.push([t[s],t[s+1],t[s+2]])
      if((t[s+2]<.18)!=(t[u+2]<.18)){
       let f=(.18-t[s+2])/(t[u+2]-t[s+2])
       poly.push([t[s]+f*(t[u]-t[s]),t[s+1]+f*(t[u+1]-t[s+1]),.18])
      }
     }
     let p=poly.map(([x,y,z])=>[w/2+x/z,h/2+y/z,1/z])
     for(let j=2;j<p.length;j++)raster(...p[0],...p[j-1],...p[j],r,g,blue,false)
    }else raster(w*.5+t[a]/A,h*.5+t[a+1]/A,1/A,w*.5+t[b]/B,h*.5+t[b+1]/B,1/B,w*.5+t[m]/C,h*.5+t[m+1]/C,1/C,r,g,blue,false)
    triangles++
   }
  }
  ctx.putImageData(image,0,0);return {calls,triangles}
 }}
}
