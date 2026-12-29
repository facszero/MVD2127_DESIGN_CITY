import {readFileSync as read} from 'node:fs'
import {datos,leerGzip} from './lector.mjs'
import {superficie,nombres} from './costura.mjs'
const archivo=p=>read(new URL('../MODELO_CENTRO/'+p,import.meta.url))
const json=p=>JSON.parse(archivo(p))
const d=json('fuente_visor/dsF.json')
const {limites}=json('integracion/centro.json')
const mapa=datos(d,d.orig,{legado:true,limitesCentro:limites})
const mallas={0:{},1:{}}
for(const m of await leerGzip(d.meta,archivo('fuente_visor/streamF.gz'),{legado:true})){
  const s=mallas[m.lod]
  for(const [k,n] of Object.entries({mallas:1,vertices:m.position.length/3,indices:m.index.length,triangulos:m.index.length/3}))
    s[k]=(s[k]??0)+n
}
// WGS84 -> UTM 21S, desarrollo local de Mercator transversa, meridiano -57°.
function local([lon,lat]){
  const f=1/298.257223563,e=f*(2-f),a=6378137,k=.9996
  const p=lat*Math.PI/180,q=Math.cos(p),t=Math.tan(p)**2,A=(lon+57)*Math.PI/180*q
  const n=a/Math.sqrt(1-e*Math.sin(p)**2),c=e/(1-e)*q*q
  const M=a*((1-e/4-3*e**2/64-5*e**3/256)*p-(3*e/8+3*e**2/32+45*e**3/1024)*Math.sin(2*p)
    +(15*e**2/256+45*e**3/1024)*Math.sin(4*p)-35*e**3/3072*Math.sin(6*p))
  const E=500000+k*n*(A+(1-t+c)*A**3/6+(5-18*t+t*t+72*c-58*e/(1-e))*A**5/120)
  const N=1e7+k*(M+n*Math.tan(p)*(A*A/2+(5-t+9*c+4*c*c)*A**4/24+
    (61-58*t+t*t+600*c-330*e/(1-e))*A**6/720))
  return [E-d.orig.este_m,d.orig.norte_m-N]
}
const glb=archivo('centro_terreno_calles.glb'),size=glb.readUInt32LE(12)
const gltf=JSON.parse(glb.subarray(20,20+size))
const mesh=gltf.meshes.find(m=>m.name.includes('relieve'))
const p=mesh.primitives[0]
function obtener(id){
  const a=gltf.accessors[id],v=gltf.bufferViews[a.bufferView]
  const tipo={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
  if(v.byteStride||!tipo)throw Error('Accesor inesperado en el Centro')
  return new tipo(glb.buffer,glb.byteOffset+size+28+(v.byteOffset??0)+(a.byteOffset??0),a.count*(a.type==='VEC3'?3:1))
}
const xyz=obtener(p.attributes.POSITION),indices=obtener(p.indices),ligero=[]
if(xyz.length!==209*135*3)throw Error('Relieve distinto de v1.0.0')
// Solo para diagnosticar la reducción aplicada en appF.js del Centro.
for(let j=0;j<134;j+=2)for(let i=0;i<208;i+=2){
  const a=j*209+i
  ligero.push(a,a+2,a+418,a+418,a+2,a+420)
}
const pc=superficie(xyz,indices),movil=superficie(xyz,ligero)
const ejes=json('base_urbana/ejes.geojson').features
const ids=[7120212,183835234,7120204,289496,289712,289878]
const puntos=ids.map((gid,i)=>{
  const eje=ejes.find(e=>e.properties.gid===gid)
  if(eje.properties.nombre!==nombres[i].normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase())throw Error('GID inesperado')
  const linea=eje.geometry.coordinates.map(local)
  const punto=linea[0][0]>linea.at(-1)[0]?linea[0]:linea.at(-1)
  const a=pc.altura(punto),b=movil.altura(punto)
  if(a===null||b===null)throw Error('Sin relieve para '+gid)
  const red=v=>Number(v.toFixed(5))
  return {nombre:nombres[i],gid,x:red(punto[0]),z:red(punto[1]),pc_m:red(a),movil_m:red(b),
    diferencia_cm:red(100*Math.abs(a-b)),enGrilla:mapa.muestra(...punto)!==null,enLimites:mapa.dentro(...punto)}
})
console.log(JSON.stringify({referencia:'MODELO_CENTRO v1.0.0',pruebaObligatoria:'PENDIENTE',orig:d.orig,
  mallas,prismas:d.walls.length,relieve:{pc:indices.length/3,movil:ligero.length/3},puntos},null,2))
