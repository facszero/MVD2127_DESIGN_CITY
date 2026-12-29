"""Emitir la variante para doble clic después de compilar el visor web."""
from pathlib import Path
import base64, json, re
p=Path(__file__).resolve().parents[1]
html=(p/'dist/index.html').read_text(encoding='utf-8')
models={file.stem:base64.b64encode(file.read_bytes()).decode('ascii') for file in sorted((p/'dist/modelos').glob('*.glb'))}
assert len(models)==18
script="""<script>
const datosGLB=MODELOS, enlacesGLB={}
function modeloLocal(k){
 if(!enlacesGLB[k]){
  const raw=atob(datosGLB[k]),v=new Uint8Array(raw.length)
  for(let i=0;i<v.length;i++)v[i]=raw.charCodeAt(i)
  enlacesGLB[k]=URL.createObjectURL(new Blob([v],{type:'model/gltf-binary'}))
  delete datosGLB[k]
 }
 return enlacesGLB[k]
}
</script>""".replace('MODELOS',json.dumps(models,separators=(',',':')))
html,n=re.subn(r'"\./modelos/"\+([\w$]+)\+"\.glb"',r'modeloLocal(\1)',html)
assert n==2,'Revisá las rutas del cargador y de las descargas GLB'
html=html.replace('<script>const cityFile=',script+'<script>const cityFile=',1)
assert 'const datosGLB=' in html
(p/'ABRIR_CENTRO.html').write_text(html,encoding='utf-8')
