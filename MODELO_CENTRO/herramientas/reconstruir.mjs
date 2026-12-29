import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const {buildSync}=createRequire(new URL('../fuente_visor/package.json',import.meta.url))('esbuild')
const dir=mkdtempSync(join(tmpdir(),'mvd-'))
function run(f){execFileSync(process.execPath,[f],{stdio:'inherit'})}
try{
 function compile(entry,out,platform='node'){
  buildSync({entryPoints:['fuente_visor/'+entry],bundle:true,platform,format:'esm',minify:platform==='browser',outfile:out})
 }
 compile('centro.js','integracion/centro.mjs','browser')
 for(const file of ['exportar-pista','check','check-transito','check-cordones','check-clima','check-modelos','check-libertador','check-barrios']){
  const out=join(dir,file+'.mjs')
  compile(file+'.mjs',out)
  run(out)
 }
 run('fuente_visor/check-veredas.mjs')
 run('integracion/verificar.mjs')
}finally{rmSync(dir,{recursive:true,force:true})}
