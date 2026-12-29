// ES module, navegador y Node. Sin estado global de mapa o de cámara.
const check=(ok,msg)=>{if(!ok) throw Error(msg)}
const vector=(p,n)=>Array.isArray(p)&&p.length===n&&p.every(Number.isFinite)
const punto=p=>vector(p,2)
const prisma=w=>Array.isArray(w)&&w.length===3&&Number.isFinite(w[0])&&Number.isFinite(w[1])&&
  w[0]<w[1]&&Array.isArray(w[2])&&w[2].length>=3&&w[2].every(punto)
const alinear=n=>Math.ceil(n/4)*4
export function origenComun(a,b){
  check(a?.epsg===32721&&b&&Object.keys(a).length===Object.keys(b).length&&
    Object.keys(a).every(k=>a[k]===b[k]),'El origen difiere del Centro')
}
export function datos(d,centro,{legado=false,limitesCentro}={}){
  origenComun(centro,d.orig)
  const info=legado?{x0:-360,z0:-360,paso:4,nx:421,nz:161}:d.floor_info
  const limites=legado?limitesCentro:d.limites
  check(vector(limites,4),'Faltan los límites')
  const [l,r,t,b]=limites
  const {x0,z0,paso,nx,nz}=info??{}
  check([x0,z0,paso].every(Number.isFinite)&&paso>0&&paso<=4&&
    [nx,nz].every(n=>Number.isSafeInteger(n)&&n>=2)&&Array.isArray(d.floor)&&
    d.floor.length===nx*nz&&d.floor.every(Number.isSafeInteger),'Grilla inválida')
  check(l<r&&t<b,'Límites inválidos')
  const caja=(x,z)=>x>=l&&x<=r&&z>=t&&z<=b
  const grilla=(x,z)=>x>=x0&&z>=z0&&x<=x0+(nx-1)*paso&&z<=z0+(nz-1)*paso
  const pol=legado?[[l,t],[r,t],[r,b],[l,b]]:d.perimetro
  check(Array.isArray(pol)&&pol.length>=3&&pol.every(p=>punto(p)&&caja(...p)&&grilla(...p))&&
    Math.abs(pol.reduce((s,[x,z],i)=>{const [a,c]=pol[(i+1)%pol.length];return s+x*c-z*a},0))>1e-8,
    'Perímetro inválido o sin cobertura')
  check(Array.isArray(d.walls)&&d.walls.every(prisma),'Prisma inválido')
  check(Number.isFinite(d.length)&&d.length>0&&Array.isArray(d.traj)&&
    d.traj.length===1+Math.ceil(d.length/2)&&d.traj.every(p=>vector(p,3)),'Trayectoria inválida')
  function dentro(x,z){
    if(!caja(x,z))return false
    let si=false
    for(let i=0,j=pol.length-1;i<pol.length;j=i++){
      const [a,c]=pol[j],[e,f]=pol[i]
      if(Math.abs((e-a)*(z-c)-(f-c)*(x-a))<1e-9&&(x-a)*(x-e)<=0&&(z-c)*(z-f)<=0)return true
      if((c>z)!==(f>z)&&x<a+(e-a)*(z-c)/(f-c))si=!si
    }
    return si
  }
  function muestra(x,z){
    if(!grilla(x,z))return null
    const u=(x-x0)/paso,v=(z-z0)/paso,i=Math.min(nx-2,Math.floor(u)),j=Math.min(nz-2,Math.floor(v))
    const fila=k=>d.floor[k]*(1-u+i)+d.floor[k+1]*(u-i)
    return (fila(j*nx+i)*(1-v+j)+fila((j+1)*nx+i)*(v-j))/100
  }
  // Para Centro se expone la grilla cruda, sin el ajuste histórico del paseo.
  return {info,limites,dentro,muestra,suelo:(x,z)=>dentro(x,z)?muestra(x,z):null,
    walls:d.walls,traj:d.traj,length:d.length}
}
export function* decodificar(meta,bytes,{legado=false}={}){
  check(bytes instanceof Uint8Array&&meta?.length>0,'Geometría ausente')
  const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  let fin=0
  for(const m of meta){
    check(Array.isArray(m)&&m.length===(legado?8:9),'Cantidad de campos meta inválida')
    const [zona,sector,lod,n,k,o,a,inicio,atlas=0]=m
    check([0,1].includes(atlas)&&Number.isInteger(zona)&&zona>=0&&zona<=7&&
      (typeof sector==='string'||Number.isInteger(sector))&&[0,1].includes(lod),'Zona, sector, LOD o atlas inválido')
    check([n,k,inicio].every(Number.isSafeInteger)&&n>=3&&k>0&&k%3===0&&vector(o,3)&&
      vector(a,3)&&a.every(x=>x>=0)&&inicio===alinear(fin),'Metadatos o desplazamiento inválidos')
    const offset=alinear(inicio+13*n),tam=n<65536?2:4
    fin=offset+k*tam
    check(fin<=dv.byteLength,'Malla truncada')
    const position=new Float32Array(3*n),uv=new Float32Array(2*n)
    for(let i=0;i<3*n;i++)position[i]=o[i%3]+dv.getUint16(inicio+2*i,true)*a[i%3]/65535
    for(let i=0;i<2*n;i++)uv[i]=dv.getUint16(inicio+6*n+2*i,true)/65535
    const color=bytes.subarray(inicio+10*n,inicio+13*n)
    const index=tam===2?new Uint16Array(k):new Uint32Array(k)
    for(let i=0;i<k;i++){
      index[i]=tam===2?dv.getUint16(offset+2*i,true):dv.getUint32(offset+4*i,true)
      check(index[i]<n,'Índice fuera de malla')
    }
    yield {zona,sector,lod,atlas,position,uv,color,index}
  }
  check(bytes.byteLength<=alinear(fin),'Datos sobrantes')
}
export async function leerGzip(meta,gzip,opciones){
  const flujo=new Blob([gzip]).stream().pipeThrough(new DecompressionStream('gzip'))
  return decodificar(meta,new Uint8Array(await new Response(flujo).arrayBuffer()),opciones)
}
