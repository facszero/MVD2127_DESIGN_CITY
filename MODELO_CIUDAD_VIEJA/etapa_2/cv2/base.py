import shapely as sh,numpy as np, json, shapefile as sf, pathlib, csv, re,collections,pickle,struct,gzip,os,math,pyproj
from shapely import Polygon, Point, LineString,box
from scipy.ndimage import map_coordinates
from pathlib import Path
sf.VERBOSE=False
P=Path('cv2/salida');P.mkdir(exist_ok=True)
B=P/'base_urbana';B.mkdir(exist_ok=True)
V=P/'fuente_visor';V.mkdir(exist_ok=True)
W=Path('cv2/site/dist')
C=Path('cierre/extraido/MODELO_CENTRO')
rd=lambda p:json.loads(Path(p).read_text())
def save(p,d):Path(p).write_text(json.dumps(d,separators=(',',':'),ensure_ascii=False,allow_nan=False))
ref=rd(C.parent/'MODELO_CIUDAD_VIEJA/referencia.json')
orig=ref['orig']
E,N,H=map(orig.get,['este_m','norte_m','cota_modelo_m'])
geo=pyproj.Transformer.from_crs(32721,4326,always_xy=True)
def ll(g):
 return sh.geometry.mapping(sh.transform(g,lambda x,z:geo.transform(E+x,N-z),interleaved=False))
def local(g):return sh.transform(g,lambda a:(a-[E,N])*[1,-1])
def polys(g):
 if g.is_empty:return
 if g.geom_type=='Polygon':yield g
 elif hasattr(g,'geoms'):
  for f in g.geoms:yield from polys(f)
def clean(p):return p if p.is_valid else p.buffer(0)
def layer(n):
 file=Path('cv2/'+str(n)+'.pkl')
 if file.exists():return pickle.loads(file.read_bytes())
 f=sf.Reader(('raw/' if type(n)==int else 'cv1/')+str(n)+'.zip',encodingErrors='replace')
 out=[]
 for r in f.iterShapeRecords(bbox=[570380,6136000,573760,6138700]):
  if not r.shape.shapeType:continue
  p=sh.geometry.shape(r.shape.__geo_interface__)
  if p.is_empty:continue
  p=clean(local(p));a=r.record.as_dict()
  if p.geom_type=='MultiLineString':
   out.extend((a,h)for h in p.geoms)
  else:out.append((a,p))
 file.write_bytes(pickle.dumps(out));return out
def glb(file):
 raw=Path(file).read_bytes()
 n=struct.unpack_from('<I',raw,12)[0];j=json.loads(raw[20:20+n])
 def arr(idx):
  a=j['accessors'][idx];v=j['bufferViews'][a['bufferView']]
  return np.frombuffer(raw,offset=28+n+v.get('byteOffset',0)+a.get('byteOffset',0),dtype={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']],count=a['count']*dict(VEC3=3,VEC4=4,SCALAR=1)[a['type']]).reshape(a['count'],-1)
 for m in j['meshes']:
  for p in m['primitives']:
   yield m['name'],arr(p['attributes']['POSITION']),arr(p['indices']).reshape(-1,3)
ter=np.load('cv2/t.npy')
ctr=next(glb(C/'centro_terreno_calles.glb'))[1].reshape(135,209,3)
c0=ctr[0,0].astype(float)
ends=ref['puntos']
border=np.array([[-248,-820],*[[r['x'],r['z']] for r in ends],[-213,175],[-238,310],[-215,555]])
def cut(z):return np.interp(z,border[:,1],border[:,0])
def height(x,z):
 x,z=np.broadcast_arrays(np.asarray(x,float),np.asarray(z,float))
 u=np.clip((x-c0[0])/10,0,207.99999);v=np.clip((c0[2]-z)/10,0,133.99999)
 i,j=u.astype(int),v.astype(int);u-=i;v-=j
 f=ctr[:,:,1];s=np.maximum(u+v-1,0)
 ch=f[j,i]*(1-u-v+s)+f[j,i+1]*(u-s)+f[j+1,i]*(v-s)+f[j+1,i+1]*s
 dt=map_coordinates(ter,[(z.flatten()+1099)/2,(x.flatten()+2349)/2],order=1,mode='nearest').reshape(x.shape)
 w=np.clip((x-cut(z)+25)/25,0,1)
 return np.maximum(-20.05,dt*(1-w)+ch*w)
def ht(x,z):return float(height(x,z))
osm=rd('cv1/osm.json')
coasts={i:(np.array(p)-[E,N])*[1,-1] for k,i,t,p in osm if t.get('natural')=='coastline'}
shore=np.concatenate([coasts[i][:-1]for i in [204738407,188210940,204738366,554103155,1191321239,1191321240,1209545221,1191321225,1191321226,1191321238]])
land=clean(Polygon([*shore,[220,690],[1400,710],[1400,-770],[80,-787],[40,-810],[20,-1580]])).intersection(box(-2330,-870,1380,850))
land=max(polys(land),key=lambda p:p.area)
west=clean(Polygon([[-2400,-880],[-248,-880],*border,[-215,900],[-2400,900]]))
cv=clean(land.intersection(west))
if __name__=='__main__':
 print(land.area,cv.area,land.bounds,c0)
 for n in [0,1,2,3,12,'siluetas','importantes','patrimonio']:
  f=layer(n);print(n,len(f))
 print([(r['nom_calle'],r['gid'],round(g.length)) for r,g in layer(1) if g.distance(Point(-410,15))<25])
 print([(r['nombre_esp'],round(g.area))for r,g in layer(12) if g.distance(Point(-443,13))<50])
 print([(r['padron'],round(g.area),r['nombre'])for r,g in layer('siluetas') if g.distance(Point(-519,67))<15])
 print([(r['padron'],round(g.area),[round(v)for v in g.bounds])for r,g in layer('siluetas') if g.area>5000][:20])
 print('parks',[(r['nombre_esp'],r['tipo_espac'])for r,g in layer(12) if g.area>1400 and g.intersects(cv)][:18])
