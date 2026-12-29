"""Verifica la integridad de los archivos preparados, incluida la copia portátil."""
import hashlib,json,struct,base64
from pathlib import Path
p=Path(__file__).resolve().parents[1]
def verificar(ok,msg):
    if not ok:raise SystemExit('FALLO · '+msg)
items=json.loads((p/'MANIFIESTO.json').read_text(encoding='utf-8'))
for it in items:
    f=p/it['ruta']
    verificar(f.is_file() and f.stat().st_size==it['bytes'],str(f))
    verificar(hashlib.sha256(f.read_bytes()).hexdigest()==it['sha256'],str(f))
visor=(p/'ABRIR_CENTRO.html').read_text(encoding='utf-8')
n=actors=0
for f in (p/'dist/modelos').glob('*.glb'):
    data=f.read_bytes()
    magic,version,total,size=struct.unpack_from('<4sIII',data)
    verificar(magic==b'glTF' and version==2 and total==len(data),f.name)
    g=json.loads(data[20:20+size])
    verificar(len(g['scenes'])==3,f.name)
    if g.get('skins'):
        verificar(len(g['skins'][0]['joints'])==16 and len(g['animations'])>=3,f.name)
        actors+=1
    verificar(base64.b64encode(data).decode('ascii') in visor,f.name)
    n+=1
verificar((n,actors)==(18,9),'Cantidad de actores')
print('OK ·',len(items),'archivos comprobados ·',n,'modelos ·',actors,'personajes articulados')
