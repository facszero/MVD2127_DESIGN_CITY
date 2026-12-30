from base import *
def emit(file, groups):
 data=bytearray();views=[];acc=[];meshes=[];nodes=[];counts=[]
 def append(a,fmt,kind,bounds=False):
  a=np.ascontiguousarray(a);offset=len(data)
  data.extend(a.tobytes());data.extend(bytes(-len(data)%4))
  views.append(dict(buffer=0,byteOffset=offset,byteLength=a.nbytes))
  row=dict(bufferView=len(views)-1,componentType=fmt,count=len(a),type=kind)
  if bounds:row.update(min=a.min(axis=0).tolist(),max=a.max(axis=0).tolist())
  if fmt==5121:row.update(normalized=True)
  acc.append(row);return len(acc)-1
 for name,xyz,ii,co in groups:
  if not len(ii):continue
  xyz=np.round(np.asarray(xyz,dtype='float64'),4).astype('<f4');ii=np.array(ii).reshape(-1,3)
  a,b,c=xyz[ii].transpose(1,0,2)
  ok=np.linalg.norm(np.cross(b-a,c-a),axis=1)>1e-7
  ii=ii[ok];used,ii=np.unique(ii.ravel(),return_inverse=True);xyz=xyz[used]
  if not len(ii):continue
  assert np.isfinite(xyz).all()
  rgb=np.broadcast_to(np.array(co,dtype='uint8'),(len(a)*0+int(max(used))+1,3)) if np.ndim(co)==1 else np.array(co,dtype='uint8')
  rgb=rgb[used]
  pa=append(xyz,5126,'VEC3',True);ca=append(np.column_stack([rgb,np.full(len(rgb),255,np.uint8)]),5121,'VEC4')
  small=len(xyz)<65536
  ia=append(ii.astype('<u2' if small else '<u4'),5123 if small else 5125,'SCALAR')
  nodes.append(dict(name=name,mesh=len(meshes)));meshes.append(dict(name=name,primitives=[dict(attributes=dict(POSITION=pa,COLOR_0=ca),indices=ia)]));counts.append([name,len(xyz),len(ii)//3])
 doc=dict(asset=dict(version='2.0',generator='MVD2127 · base CV'),scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=meshes,buffers=[dict(byteLength=len(data))],bufferViews=views,accessors=acc)
 s=json.dumps(doc,separators=(',',':')).encode();s+=b' '*(-len(s)%4)
 out=struct.pack('<4sIII4s',b'glTF',2,28+len(data)+len(s),len(s),b'JSON')+s+struct.pack('<I4s',len(data),b'BIN\0')+data
 Path(file).write_bytes(out)
 (W/(file.name+'.gz')).write_bytes(gzip.compress(out,6,mtime=0))
 save(file.with_suffix('.stats.json'),counts)
 print(file,len(out),sum(c[2]for c in counts),len(counts),flush=True)
class Grupo:
 def __init__(self,n):self.n=n;self.v=[];self.f=[];self.col=[];self.k=0
 def add(self,v,i,c):
  if len(i)==0:return
  self.v.append(np.asarray(v));self.f.append(np.asarray(i,dtype=np.int32).reshape(-1,3)+self.k);self.k+=len(v)
  self.col.append(np.broadcast_to(c,(len(v),3)))
 def data(self):
  return (self.n,np.concatenate(self.v),np.concatenate(self.f),np.concatenate(self.col)) if self.k else (self.n,[],[],[])
def wall(group,q,bottom,top,col,close=True):
 n=len(q)
 v=np.stack([q[:,0],np.broadcast_to(bottom,n),q[:,1]],axis=1);w=v.copy();w[:,1]=top
 a=np.arange(n if close else n-1);b=(a+1)%n
 group.add(np.vstack([v,w]),np.vstack([np.c_[a,b,b+n],np.c_[a,b+n,a+n]]),col)
