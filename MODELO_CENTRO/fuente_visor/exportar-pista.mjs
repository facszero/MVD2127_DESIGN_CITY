import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {buildFuture} from './futuro.js'
import * as T from 'three'
import {crossings} from './transito.js'
const d=JSON.parse(readFileSync('fuente_visor/dsF.json'))
const dummy=new Proxy({createLinearGradient(){return {addColorStop(){}}},createImageData(){return {data:new Uint8ClampedArray(2048*2048*4)}}},{get:(t,k)=>k in t?t[k]:()=>{}})
globalThis.document={createElement:()=>({getContext:()=>dummy})}
const f=buildFuture(new T.Scene(),d,{children:[]},{insertBefore(){},children:[]})
mkdirSync('integracion',{recursive:true})
const data={version:1,orig:d.orig,length:d.length,traj:d.traj,cruces:crossings,limites:[-338,1300,-339,266],walls:d.walls,blocks:f.blocks}
writeFileSync('integracion/centro.json',JSON.stringify(data))
console.log('Pista',d.length,d.traj.length,d.walls.length,f.blocks.length)
