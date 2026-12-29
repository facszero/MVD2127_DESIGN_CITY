import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {climate,zones,atTime} from './clima.js'
import {atmosphere} from './atmosfera.js'
import {avenue} from './ciudad.js'
import {foliage} from './movimiento.js'
const d=JSON.parse(readFileSync('fuente_visor/dsF.json'))
const field=climate(d.length,d.traj)
const counts=new Set()
for(let i=1;i<=2000;i++){
 const z=zones(i)
 counts.add(z.length)
 assert.deepEqual(z,zones(i))
 assert(z.every(q=>q.width>=100&&q.width<=250&&q.edge>=25&&q.edge<=50))
 for(let t of [0,65,312]){
  const cells=atTime(z,t,true)
  assert(cells.every((q,j)=>q.x-q.rx>0&&q.x+q.rx<1088&&q.strength>0&&q.strength<=1&&(!j||q.x-q.rx>cells[j-1].x+cells[j-1].rx)))
 }
}
assert.deepEqual([...counts].sort(),[1,2,3])
const config={mode:'dynamic',seed:2115}
field.reset(config)
const other=climate(d.length,d.traj)
other.reset(config)
const runs=[]
for(let x=0;x<=d.length;x+=2){
 field.advance(x/20)
 const [u,,v]=avenue(d,x)
 const rain=field.sample(u,v)
 if(!runs.length||runs.at(-1).wet!==(rain>.02))runs.push({x,wet:rain>.02})
 assert(field.humidityAt(u,v)>=rain-.005)
}
console.log('Viaje a 72 km/h',runs)
assert.deepEqual(runs.map(r=>r.wet),[false,true,false,true,false])
other.advance(d.length/20)
assert.deepEqual(field.pixels,other.pixels)
assert.equal(field.advance(d.length/20),false)
field.advance(150)
let drying=0,fullyDry=0
for(let i=0;i<field.pixels.length;i+=4){
 if(!field.pixels[i]&&field.pixels[i+2])drying++
 if(!field.pixels[i]&&!field.pixels[i+2])fullyDry++
}
assert(drying>100&&fullyDry>100)
const pre=field.pixels.slice()
field.advance(351)
assert(pre.some((x,i)=>i%4===2&&x>100&&field.pixels[i]===0))
field.reset({mode:'random',seed:2115})
const snap=field.pixels.slice()
field.advance(265);assert.deepEqual(snap,field.pixels)
for(const rain of [true,false]){
 field.reset({mode:'manual',rain,seed:12})
 for(const x of [0,210,480,638,1088])assert(Math.abs(field.sample(x,0)-Number(rain))<1e-6)
}
field.reset({mode:'manual',rain:true,seed:52})
field.reset({mode:'manual',rain:false,seed:52},true)
assert.equal(field.sample(345,-27),0)
assert(field.humidityAt(345,-27)>.98)
field.advance(90)
assert(Math.abs(field.humidityAt(345,-27)-.5)<.01)
field.advance(180)
assert.equal(field.humidityAt(345,-27),0)
const group=new T.Group(),camera=new T.PerspectiveCamera()
const air=atmosphere(group,field)
field.reset(config)
camera.position.set(58,47,-3)
air.update(camera,false,true,true)
assert.equal(air.group.children.filter(m=>m.visible).length,10)
assert.equal(air.enabled.value,2)
air.update(camera,true,true,false);assert.equal(air.enabled.value,1)
air.update(camera,false,false,false);assert(air.group.children.every(m=>!m.visible))
for(const kind of ['standard','basic','tree']){
 const mesh=new T.Mesh(new T.BoxGeometry(),kind==='basic'?new T.MeshBasicMaterial():new T.MeshStandardMaterial())
 if(kind==='tree')foliage(mesh.geometry,mesh.material)
 air.attach(mesh)
 const shader={...T.ShaderLib[kind==='tree'?'standard':kind],uniforms:{}}
 mesh.material.onBeforeCompile(shader)
 assert(shader.vertexShader.includes('wxPosition=')&&shader.fragmentShader.includes('wxData=texture2D'))
 assert(shader.uniforms.wxField.value.image.data===field.pixels)
 if(kind==='tree')assert(shader.uniforms.breeze)
}
console.log('Clima comprobado, celdas en secado',drying)
