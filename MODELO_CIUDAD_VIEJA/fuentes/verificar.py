"""Controles de etapa 1 sin descargar ni modificar los insumos."""
from pathlib import Path
import csv, json, statistics, hashlib, sys
from collections import Counter
P=Path(__file__).resolve().parent
def rows(n):
    with (P/(n+'.csv')).open(encoding='utf8') as f:
        return list(csv.DictReader(f))
files=json.loads((P/'archivos.json').read_text(encoding='utf8'))['archivos']
assert len(files)==76 and sum(x['bytes'] for x in files.values())==3499095693
if len(sys.argv)>1:
    root=Path(sys.argv[1])
    for f,v in files.items():
        with (root/f).open('rb') as stream:
            assert hashlib.file_digest(stream,'sha256').hexdigest()==v['sha256'],f
s=rows('hojas')
assert len(s)==12 and sum(int(r['puntos']) for r in s)==145195970
assert [sum(r[k]=='local' for r in s) for k in ('ortofoto','mdt','mds')]==[11,11,7]
h=rows('hitos')
assert len(set(r['padron_sector'] for r in h))==18
for r in h:
    assert min(int(r[k]) for k in ['n_clase6','n_mds','n_suelo'])>0
    delta=abs(float(r['altura_p998_im_m'])-float(r['altura_p998_ide_m']))
    assert abs(delta-float(r['diferencia_m']))<1e-6
    assert r['ficha'].endswith('/'+r['padron_sector'].lower())
refs=json.loads((P.parent/'referencia.json').read_text(encoding='utf8'))['puntos']
e=rows('ejes_control')
assert len(e)==len(refs)==6
for r,a in zip(e,refs):
    assert int(r['gid'])==a['gid'] and r['calle']==a['nombre']
    assert float(r['x_m'])==a['x'] and float(r['z_m'])==a['z']
    assert abs(100*abs(float(r['cota_lidar_m'])-float(r['cota_mdt_m']))-float(r['diferencia_fuentes_cm']))<1e-6
ctr=rows('coincidencias_centro')
assert Counter(r['zona'] for r in ctr)==dict(A=26,B=52,C=224)
assert all(r['decision_previa']=='conservar' for r in ctr if r['zona']=='A')
p=rows('proteccion_preliminar')
assert len(p)==301 and len(set(r['padron'] for r in p))==282
assert len(rows('declaraciones'))==134
print('OK · 76 archivos inventariados · 12 LAZ · 18 hitos · 6 ejes · 302 coincidencias')
print('Diferencia mediana P99,8 (m)',statistics.median(float(r['diferencia_m']) for r in h))
print('Prueba real de unión PENDIENTE')
