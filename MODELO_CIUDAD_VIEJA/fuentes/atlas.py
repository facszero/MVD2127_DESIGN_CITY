"""Generar el atlas local con los CSV y el recorte de la ortofoto de IDE."""
from pathlib import Path
import base64, csv, json, sys
P=Path(__file__).resolve().parent
def serie(nombre,indices):
    with (P/(nombre+'.csv')).open(encoding='utf8') as f:
        filas=list(csv.reader(f))[1:]
    for r in filas:
        for i in indices:
            v=float(r[i])
            r[i]=int(v) if v.is_integer() else v
    return filas
d={'hitos':serie('hitos',range(2,16)), 'ejes':serie('ejes_control',range(1,9))}
jpg=base64.b64encode(Path(sys.argv[1]).read_bytes()).decode('ascii')
html=(P/'atlas.html.in').read_text(encoding='utf8')
Path(sys.argv[2]).write_text(html.replace('@@JPEG@@',jpg).replace('@@JSON@@',json.dumps(d,ensure_ascii=False)),encoding='utf8')
