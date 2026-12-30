import {datos, leerGzip} from '../../INTEGRACION_MAPAS/lector.mjs'
import fs from 'node:fs'
const read=p=>fs.readFileSync(new URL(p,import.meta.url)), json=p=>JSON.parse(read(p))
const data=json('../fuente_visor/dsF.json'), centro=json('../../MODELO_CENTRO/fuente_visor/dsF.json')
const map=datos(data,centro.orig)
let n=0,v=0,k=0
for(const g of await leerGzip(data.meta,read('../fuente_visor/streamF.gz'))){
 const meta=data.meta[n++]
 if(g.position.length!==3*meta[3]||g.index.length!==meta[4]||!g.position.every(Number.isFinite))throw Error('Geometría inválida')
 v+=meta[3];k+=meta[4]
}
if(n!==data.meta.length)throw Error('Malla faltante')
console.log({mallas:n,vertices:v,indices:k,prismas:map.walls.length,puntos:map.traj.length,fuera:map.traj.filter(([x,y,z])=>!map.dentro(x,z)).length})
