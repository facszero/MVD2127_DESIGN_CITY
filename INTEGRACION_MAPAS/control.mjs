// Comprobación numérica. La aceptación de la escena y las capturas se revisa aparte.
import {existsSync,readFileSync} from 'node:fs'
import {datos,leerGzip} from './lector.mjs'
import {comparar,superficie} from './costura.mjs'
const ruta=p=>new URL('../'+p,import.meta.url)
const leer=p=>readFileSync(ruta(p))
const json=p=>JSON.parse(leer(p))
const cv='MODELO_CIUDAD_VIEJA/',ctr='MODELO_CENTRO/'
const porMapa=['fuente_visor/dsF.json','fuente_visor/streamF.gz']
const faltan=[...porMapa.flatMap(p=>[ctr+p,cv+p]),ctr+'centro_terreno_calles.glb',
  cv+'ciudad_vieja_terreno_calles.glb',cv+'reemplaza_centro.json',
  cv+'integracion/perfiles_costura.json'].filter(p=>!existsSync(ruta(p)))
if(faltan.length){
  console.log(JSON.stringify({estado:'PENDIENTE',faltan},null,2))
  process.exitCode=2
}else{
  const {orig}=json(ctr+porMapa[0])
  for(const dir of [ctr,cv]){
    const d=json(dir+porMapa[0])
    const opts={legado:dir===ctr,limitesCentro:json(ctr+'integracion/centro.json').limites}
    datos(d,orig,opts)
    for(const m of await leerGzip(d.meta,leer(dir+porMapa[1]),opts)){
      if(!m.position.every(Number.isFinite))throw Error('Posición no finita en '+dir)
    }
  }
  const perfil=json(cv+'integracion/perfiles_costura.json')
  for(const modo of ['pc','movil']){
    for(const ciudad of ['centro','cv']){
      const {position,index}=perfil[modo][ciudad]
      perfil[modo][ciudad]=superficie(position,index)
    }
  }
  const resultado=comparar(perfil)
  console.log(JSON.stringify({estado:resultado.controlesNumericos?'REVISAR ESCENA':'FALLÓ',...resultado},null,2))
  if(!resultado.controlesNumericos)process.exitCode=1
}
