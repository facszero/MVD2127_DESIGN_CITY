from base import *
raw=bytearray();meta=[]
file=P/'ciudad_vieja_gris.glb'
buf=file.read_bytes();L=struct.unpack_from('<I',buf,12)[0];doc=json.loads(buf[20:20+L])
for m,(nombre,pos,ix) in zip(doc['meshes'],glb(file)):
 n=len(pos);k=ix.size
 a=doc['accessors'][m['primitives'][0]['attributes']['COLOR_0']]
 bw=doc['bufferViews'][a['bufferView']]
 color=np.frombuffer(buf,dtype='u1',count=4*n,offset=28+L+bw['byteOffset']).reshape(n,4)[:,:3]
 pos=pos.astype(float);o=pos.min(axis=0);span=np.ptp(pos,axis=0)
 quant=np.rint((pos-o)*65535/np.where(span>0,span,1)).astype('<u2')
 parts=nombre.split('_')
 meta.append(['ABC'.index(parts[1]),'_'.join(parts[3:5]),0,n,k,o.tolist(),span.tolist(),len(raw),0])
 raw.extend(quant.tobytes());raw.extend(bytes(4*n));raw.extend(color.tobytes());raw.extend(bytes(-len(raw)%4))
 raw.extend(ix.astype('<u2'if n<65536 else'<u4').tobytes());raw.extend(bytes(-len(raw)%4))
(V/'streamF.gz').write_bytes(gzip.compress(bytes(raw),6,mtime=0))
data=dict(orig=orig,meta=meta,walls=rd(V/'walls.json'),floor=np.load('cv2/floor.npy').ravel().tolist(),floor_info=rd(W/'base.json')['grid'],perimetro=rd(P/'reemplaza_centro.json')['poligono_suelo'],limites=[-2240,600,-872,772],**rd(V/'recorrido.json'))
save(V/'dsF.json',data)
print(len(meta),sum(r[3]for r in meta),sum(r[4]for r in meta),len(data['walls']),len(data['floor']),len(data['traj']))
