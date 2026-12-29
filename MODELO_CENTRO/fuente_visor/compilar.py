from pathlib import Path
import json,base64,gzip
S=Path(__file__).resolve().parent;P=S.parent
def b64(b):return base64.b64encode(b).decode()
def gz(b):return b64(gzip.compress(b,compresslevel=6,mtime=0))
tex=[b64((P/'texturas'/(nm+'.webp')).read_bytes())for nm in ['color','normal','metal_rugosidad','emision']]
html=(S/'viewerF.html').read_text().replace('@@DATA@@',gz((S/'dsF.json').read_bytes())).replace('@@TERRAIN@@',gz((P/'centro_terreno_calles.glb').read_bytes())).replace('@@CITY@@',b64((S/'streamF.gz').read_bytes())).replace('@@TEXTURES@@',json.dumps(tex)).replace('@@IMG@@',b64((P/'ortofoto.jpg').read_bytes())).replace('@@APP@@',(S/'bundleF.js').read_text()).replace('</body>', '<!--'+(P/'THREE-LICENSE.txt').read_text()+'--></body>')
assert '@@CITY@@'not in html and '@@APP@@'not in html
(P/'dist').mkdir(exist_ok=True)
(P/'dist'/'index.html').write_text(html,encoding='utf-8')
print(len(html))
