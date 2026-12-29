import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {crearCentro} from './centro.mjs'
const d=JSON.parse(readFileSync(new URL('./centro.json',import.meta.url)))
const c=crearCentro(d)
let muestras=0,tramos=0,humedos=0,secos=0
for(const alt of [12,14,16])for(const lateral of [-4,-3,-2,-1,0,1,2,3,4]){
 for(let m=0;m<=1088;m+=.25){
  assert.equal(c.choque(c.punto(m,lateral,alt)),null,[m,lateral,alt].join(' '));muestras++
 }
}
for(const sentido of [1,-1])for(const mode of ['dynamic','random','manual']){
 c.reiniciar({mode,rain:true,seed:2115})
 let previo=c.punto(sentido>0?0:1088)
 for(let i=0;i<=680;i++){
  const t=i/25,m=40*t,p=c.punto(sentido>0?m:1088-m)
  const {vehiculos,cruces}=c.avanzar(t),w=c.clima(p)
  if(w.lluvia>.1)humedos++;else secos++
  assert.equal(vehiculos.length,62);assert.equal(cruces.length,7)
  assert(vehiculos.every(v=>Number.isFinite(v.x+v.y+v.z+v.velocidad+v.rumbo)))
  if(mode==='manual')assert.equal(w.lluvia,1)
  if(i>0){assert.equal(c.barrido(previo,p),null);tramos++}
  previo=p
 }
}
assert(humedos>0&&secos>0)
assert.equal(c.choque({x:1301,y:15,z:0}),'limite')
const [lo,hi,poly]=d.walls[0],x=poly[0][0],z=poly[0][1],y=(lo+hi)/2
assert.equal(c.choque({x,y,z}),'obstaculo')
assert.equal(c.barrido({x:x-8,y,z},{x:x+8,y,z}).motivo,'obstaculo')
assert.throws(()=>c.avanzar(0))
c.reiniciar({mode:'dynamic',seed:2115})
const a=c.avanzar(24),w=c.clima(c.punto(210))
c.reiniciar()
for(let i=0;i<24;i++)c.avanzar(i)
assert.deepEqual(c.avanzar(24),a);assert.deepEqual(c.clima(c.punto(210)),w)
console.log({muestras,tramos,humedos,secos,prismas:d.walls.length,cajas:d.blocks.length})
