// Calzadas trianguladas en coordenadas de mundo. Los perfiles deben ser los del render.
export const nombres=['Piedras','Cerrito','25 de Mayo','Rincón','Sarandí','Buenos Aires']
const exigir=(ok,m)=>{if(!ok)throw Error(m)}
const par=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)
const dist=([a,b],[x,z])=>Math.hypot(x-a,z-b)
const lerp=([a,b],[x,z],t)=>[a+(x-a)*t,b+(z-b)*t]
const eps=1e-9
export function superficie(pos,indices){
  exigir(pos.length%3===0&&indices.length>0&&indices.length%3===0,'Triangulación inválida')
  const celdas=new Map(),celda=x=>Math.floor(x/32)
  function recorrer([a,b],[x,z],fn){
    for(let i=celda(Math.min(a,x));i<=celda(Math.max(a,x));i++)
      for(let j=celda(Math.min(b,z));j<=celda(Math.max(b,z));j++)fn(i+','+j)
  }
  for(let i=0;i<indices.length;i+=3){
    const vert=j=>{let k=indices[i+j]*3;return [pos[k],pos[k+1],pos[k+2]]}
    const [x,y,z]=vert(0),[u,h,v]=vert(1),[r,g,s]=vert(2)
    const det=(u-x)*(s-z)-(r-x)*(v-z)
    exigir([x,y,z,u,h,v,r,g,s,det].every(Number.isFinite),'Vértice inválido')
    if(Math.abs(det)<1e-12)continue // vertical, sin superficie de apoyo
    function pesos([a,b]){
      const l=((a-x)*(s-z)-(b-z)*(r-x))/det,m=((b-z)*(u-x)-(a-x)*(v-z))/det
      return [1-l-m,l,m]
    }
    const tri={pesos,y:([a,b,c])=>a*y+b*h+c*g}
    recorrer([Math.min(x,u,r),Math.min(z,v,s)],[Math.max(x,u,r),Math.max(z,v,s)],key=>{
      if(!celdas.has(key))celdas.set(key,[])
      celdas.get(key).push(tri)
    })
  }
  function altura(p){
    const valores=[]
    for(const t of celdas.get(celda(p[0])+','+celda(p[1]))??[]){
      const w=t.pesos(p)
      if(Math.min(...w)>=-eps)valores.push(t.y(w))
    }
    if(!valores.length)return null
    exigir(Math.max(...valores)-Math.min(...valores)<1e-5,'Superficies incompatibles en '+p)
    return valores[0]
  }
  // Intersección del segmento con cada triángulo mediante sus coordenadas baricéntricas.
  function cortes(a,b){
    const ts=new Set([0,1]),tris=new Set()
    recorrer(a,b,key=>{for(const t of celdas.get(key)??[])tris.add(t)})
    for(const t of tris){
      let lo=0,hi=1
      const p=t.pesos(a),q=t.pesos(b)
      for(let j=0;j<3;j++){
        const d=q[j]-p[j]
        if(Math.abs(d)<1e-14){if(p[j]<-eps)hi=-1}
        else if(d>0)lo=Math.max(lo,-p[j]/d)
        else hi=Math.min(hi,-p[j]/d)
      }
      if(lo<=hi){ts.add(lo);ts.add(hi)}
    }
    return [...ts]
  }
  return {altura,cortes}
}
function medir(a,b,centro,cv,resultado){
  const cortes=[...new Set([...centro.cortes(a,b),...cv.cortes(a,b)])].sort((x,y)=>x-y)
  function medirEn(t){
    const p=lerp(a,b,t),u=centro.altura(p),v=cv.altura(p)
    exigir(Number.isFinite(u)&&Number.isFinite(v),'Hueco de terreno en '+p)
    const delta=Math.abs(u-v)
    resultado.muestras++
    if(delta>resultado.max_m)Object.assign(resultado,{max_m:delta,punto:p,centro_m:u,cv_m:v})
  }
  cortes.forEach((t,i)=>{medirEn(t);if(i)medirEn((t+cortes[i-1])/2)})
}
function distanciaBorde(p,borde){
  let min=Infinity
  for(let i=1;i<borde.length;i++){
    const a=borde[i-1],b=borde[i]
    const f=((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/dist(a,b)**2
    min=Math.min(min,dist(p,lerp(a,b,Math.max(0,Math.min(1,f)))))
  }
  return min
}
export function comparar({borde,ejes,pc,movil}){
  exigir(borde?.length>=2&&borde.every((p,i)=>par(p)&&(!i||dist(p,borde[i-1])>eps)),'Borde inválido')
  const perfiles={}
  for(const [nombre,parMapas] of Object.entries({pc,movil})){
    exigir(parMapas?.centro&&parMapas?.cv,'Faltan terrenos para '+nombre)
    const out=perfiles[nombre]={max_m:-1,muestras:0}
    for(let i=1;i<borde.length;i++)medir(borde[i-1],borde[i],parMapas.centro,parMapas.cv,out)
    out.cumple=out.max_m<=0.05+eps
  }
  const calles=nombres.map(nombre=>{
    const {centro,cv}=ejes?.[nombre]??{}
    // [extremo de unión, siguiente punto en el interior de su mapa]
    exigir([centro,cv].every(e=>e?.length===2&&e.every(par)&&dist(...e)>eps),'Eje inválido o ausente en '+nombre)
    const vector=([a,b])=>[(b[0]-a[0])/dist(a,b),(b[1]-a[1])/dist(a,b)]
    const [x,z]=vector(centro),[u,v]=vector(cv)
    const separacion_m=dist(centro[0],cv[0])
    const al_borde_m=Math.max(distanciaBorde(centro[0],borde),distanciaBorde(cv[0],borde))
    const giro_grados=Math.acos(Math.max(-1,Math.min(1,-x*u-z*v)))*180/Math.PI
    return {nombre,separacion_m,al_borde_m,giro_grados,
      cumple:Math.max(separacion_m,al_borde_m)<=0.05+eps&&giro_grados<90}
  })
  return {perfiles,calles,controlesNumericos:Object.values(perfiles).every(p=>p.cumple)&&calles.every(c=>c.cumple)}
}
