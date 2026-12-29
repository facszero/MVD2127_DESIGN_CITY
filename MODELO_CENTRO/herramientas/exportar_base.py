"""Exporta la geometría estática compactada del visor a GLB. Requiere NumPy."""
from pathlib import Path
import struct,json,gzip
import numpy as np
root=Path(__file__).resolve().parents[1]
src=root/'fuente_visor'
d=json.loads((src/'dsF.json').read_text(encoding='utf-8'))
raw=gzip.decompress((src/'streamF.gz').read_bytes())
blob=bytearray()
g=dict(asset={'version':'2.0','generator':'Modelo Centro 1.0'},scene=0,scenes=[{'nodes':[]}],nodes=[],meshes=[],images=[],textures=[],bufferViews=[],accessors=[])
def view(content,**extra):
    blob.extend(b'\0'*(-len(blob)%4))
    g['bufferViews'].append(dict(buffer=0,byteOffset=len(blob),byteLength=len(content),**extra))
    blob.extend(content)
    return len(g['bufferViews'])-1
def acc(v,t,ctype,**extra):
    k=view(v.tobytes(),target=34963 if t=='SCALAR' else 34962)
    g['accessors'].append(dict(bufferView=k,componentType=ctype,type=t,count=len(v),**extra))
    return len(g['accessors'])-1
for i,n in enumerate(['color','normal','metal_rugosidad','emision']):
    g['images'].append(dict(bufferView=view((root/'base_urbana/texturas'/(n+'.png')).read_bytes()),mimeType='image/png'))
    g['textures'].append(dict(source=i))
g['materials']=[dict(name='Centro',doubleSided=True,alphaMode='MASK',alphaCutoff=.46,
 pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=2)),
 normalTexture=dict(index=1,scale=.55),emissiveTexture=dict(index=3),emissiveFactor=[0,0,0])]
faces=0
for zone,key,lod,n,count,lo,span,off in d['meta']:
    if lod!=0:continue
    def read(dim,kind,addr):return np.frombuffer(raw,kind,n*dim,addr).reshape(n,dim)
    xyz=(np.array(lo)+np.array(span)*read(3,'<u2',off)/65535).astype('<f4')
    uv=(read(2,'<u2',off+n*6)/65535).astype('<f4')
    colors=np.column_stack([read(3,'u1',off+n*10),np.full(n,255,dtype='u1')])
    idx=np.frombuffer(raw,'<u2' if n<65536 else '<u4',count,(off+13*n+3)&~3)
    assert idx.max()<n and count%3==0
    faces+=count//3
    a,b,c=xyz[idx.reshape(-1,3)].transpose(1,0,2)
    normals=np.zeros_like(xyz)
    np.add.at(normals,idx,np.repeat(np.cross(b-a,c-a),3,axis=0))
    norms=np.linalg.norm(normals,axis=1)
    normals[norms<1e-10]=[0,1,0]
    normals/=np.linalg.norm(normals,axis=1)[:,None]
    attrs=dict(POSITION=acc(xyz,'VEC3',5126,min=xyz.min(0).tolist(),max=xyz.max(0).tolist()),
      NORMAL=acc(normals,'VEC3',5126),COLOR_0=acc(colors,'VEC4',5121,normalized=True),TEXCOORD_0=acc(uv,'VEC2',5126))
    i=len(g['meshes']);name=f'ctr_{zone}_{key}_LOD0'
    g['meshes'].append(dict(name=name,primitives=[dict(attributes=attrs,material=0,indices=acc(idx,'SCALAR',5123 if n<65536 else 5125))]))
    g['nodes'].append(dict(name=name,mesh=i));g['scenes'][0]['nodes'].append(i)
blob.extend(b'\0'*(-len(blob)%4))
g['buffers']=[dict(byteLength=len(blob))]
doc=json.dumps(g,separators=(',',':'),allow_nan=False).encode()
doc+=b' '*(-len(doc)%4)
with (root/'integracion/Centro_estatico.glb').open('wb') as fp:
    fp.write(struct.pack('<4sIII4s',b'glTF',2,28+len(doc)+len(blob),len(doc),b'JSON'))
    fp.write(doc);fp.write(struct.pack('<I4s',len(blob),b'BIN\0'));fp.write(blob)
print('Mallas',len(g['meshes']),'triángulos',faces)
