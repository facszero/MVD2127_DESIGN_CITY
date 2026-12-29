import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {datos,decodificar} from './lector.mjs'
import {comparar,nombres,superficie} from './costura.mjs'
const url=p=>new URL(p,import.meta.url)
const base=JSON.parse(readFileSync(url('../MODELO_CIUDAD_VIEJA/referencia.json')))
const {orig}=base
test('Centro real · leer todo el stream y reproducir el diagnóstico',()=>{
  const resultado=JSON.parse(execFileSync(process.execPath,[fileURLToPath(url('referencia.mjs'))]))
  assert.deepEqual(resultado,base)
  assert.equal(resultado.mallas[0].mallas+resultado.mallas[1].mallas,146)
})
const d={orig,limites:[-4,0,-2,2],perimetro:[[-4,-2],[0,-2],[0,0],[-2,0],[-2,2],[-4,2]],
  floor_info:{x0:-4,z0:-2,nx:3,nz:3,paso:2},floor:[0,100,200,10,110,210,20,120,220],
  walls:[[-1,2,[[-4,0],[-4,1],[-3,0]]]],length:3,traj:[[0,0,0],[-2,0,0],[-3,0,0]]}
test('Grilla variable · interpolación, concavidad, costa y borde exacto',()=>{
  const m=datos(d,orig)
  assert.equal(m.suelo(-3,-1),.55)
  assert.equal(m.suelo(-1,1),null)
  assert.equal(m.suelo(-2,2),1.2)
  assert.equal(m.muestra(1,0),null)
})
test('Rechazar origen, cobertura, alturas, colisión y longitud incorrectos',()=>{
  for(const cambio of [{orig:{...orig,este_m:0}},{floor_info:{...d.floor_info,x0:-3}},
    {floor:d.floor.map(x=>x+.1)},{walls:[[1,0,[]]]},{length:1088}])
    assert.throws(()=>datos({...d,...cambio},orig))
})
function lote(n,atlas){
  const meta=[[0,'A',0,n,3,[1,2,3],[1,1,1],0,atlas]]
  const off=Math.ceil(13*n/4)*4,tam=n<65536?2:4
  const bytes=new Uint8Array(off+3*tam),v=new DataView(bytes.buffer)
  v.setUint16(0,65535,true);v.setUint16(n*6,65535,true);bytes[n*10]=78
  ;[0,1,n-1].forEach((x,i)=>v[tam===2?'setUint16':'setUint32'](off+tam*i,x,true))
  return {meta,bytes}
}
for(const n of [3,65535,65536,65537])test('Formato CV · '+n+' vértices',()=>{
  const {meta,bytes}=lote(n,n%2)
  const [m]=[...decodificar(meta,bytes)]
  assert.deepEqual([...m.index],[0,1,n-1])
  assert.equal(m.index.BYTES_PER_ELEMENT,n<65536?2:4)
  assert.deepEqual([m.position[0],m.uv[0],m.color[0],m.atlas],[2,1,78,n%2])
  assert.throws(()=>[...decodificar(meta,bytes.slice(0,-1))])
})
test('Rechazar atlas, desplazamientos e índices inválidos',()=>{
  const {meta,bytes}=lote(3,2),leer=()=>[...decodificar(meta,bytes)]
  assert.throws(leer,/atlas/)
  meta[0][8]=1;meta[0][7]=1;assert.throws(leer,/desplazamiento/)
  meta[0][7]=0;bytes[40]=3;assert.throws(leer,/Índice/)
})
// Datos sintéticos deliberadamente separados del informe de mediciones.
function plano(y=0){
  return superficie([-1,y,0,1,y,0,-1,y,8,1,y,8],[0,1,2,2,1,3])
}
function caso(cv=plano(.05)){
  const ejes=Object.fromEntries(nombres.map((n,i)=>[n,{centro:[[0,i+1],[1,i+1]],cv:[[0,i+1],[-1,i+1]]}]))
  return {borde:[[0,0],[0,8]],ejes,pc:{centro:plano(),cv},movil:{centro:plano(),cv}}
}
test('Admitir exactamente 5 cm y rechazar 5,1 cm incluso solo en móvil',()=>{
  const c=caso()
  assert.ok(comparar(c).controlesNumericos)
  c.movil.cv=plano(.051)
  assert.equal(comparar(c).controlesNumericos,false)
})
test('Detectar un pico interior aunque los extremos coincidan',()=>{
  const s=superficie([-1,0,0,1,0,0,-1,0,8,1,0,8,0,.071,3.417],[0,1,4,1,3,4,3,2,4,2,0,4])
  const r=comparar(caso(s))
  assert.equal(r.controlesNumericos,false)
  assert.ok(Math.abs(r.perfiles.pc.max_m-.071)<1e-9)
})
test('Detectar una franja vacía de 2 cm y un terreno ausente',()=>{
  const s=superficie([-1,0,0,1,0,0,-1,0,3,1,0,3,-1,0,3.02,1,0,3.02,-1,0,8,1,0,8],
    [0,1,2,2,1,3,4,5,6,6,5,7])
  assert.throws(()=>comparar(caso(s)),/Hueco/)
  assert.throws(()=>comparar({...caso(),movil:null}),/Faltan/)
})
test('Rechazar eje desplazado, separado del borde, invertido o faltante',()=>{
  const c=caso(),e=c.ejes.Piedras
  e.cv[0][1]+=.051;assert.equal(comparar(c).controlesNumericos,false)
  e.cv[0]=e.centro[0]=[.1,1];assert.equal(comparar(c).controlesNumericos,false)
  e.cv[0]=e.centro[0]=[0,1];e.cv[1]=[1,1];assert.equal(comparar(c).controlesNumericos,false)
  delete c.ejes.Piedras
  assert.throws(()=>comparar(c),/Piedras/)
})
