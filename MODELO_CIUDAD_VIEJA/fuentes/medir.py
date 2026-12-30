from pathlib import Path
from collections import defaultdict
from shapely import geometry as geo, contains_xy,prepare
import numpy as np,laspy,rasterio as rio,json,shapefile as sf,glob
A=Path('cv1'); R=Path('raw')
def capas(n):
 for r in sf.Reader(str(A/(n+'.zip'))).iterShapeRecords():yield r.record.as_dict(),geo.shape(r.shape.__geo_interface__)
fichas={'4247A':'Catedral','4597':'Cabildo','4384':'Club Uruguay','4693':'Pablo Ferrando','4695':'Museo Torres García','4557':'Casa de Francisco Gómez','2938':'Banco República','2970':'Palacio Taranco','4153':'Bolsa de Valores','4862':'Banco Central','3066':'Casa Rivera','2606':'Mercado del Puerto','410104B':'Aduana','410104A':'Terminal fluvial','2605A':'Hospital Maciel','2605B':'Capilla de la Caridad','2890':'San Francisco','4327':'Templo Inglés'}
obj={r['padroncv'].replace('NULO',''):g for r,g in capas('patrimonio') if r['padroncv'].replace('NULO','') in fichas}
for r,g in capas('importantes'):
 for k,n in {'4247A':'Catedral Bas','4597':'Cabildo','4327':'Templo Inglés','410104B':'Dirección Nacional de Aduanas','2605A':'Hospital Maciel'}.items():
  if r['nombre'].startswith(n):obj[k]=g
ps={k:g.buffer(-.75) for k,g in obj.items()}
for g in ps.values():prepare(g)
exterior={k:g.buffer(4).difference(g.buffer(.25)) for k,g in obj.items()}
for g in exterior.values():prepare(g)
nivel=defaultdict(list)
muestra=defaultdict(list); clases={};ejes=json.load(open('MODELO_CIUDAD_VIEJA/referencia.json'))
anclas={p['nombre']:(p['x']+ejes['orig']['este_m'],ejes['orig']['norte_m']-p['z']) for p in ejes['puntos']}
suelo=defaultdict(list);raster=np.zeros((1350,1390),np.uint8)
for file in sorted(list(A.glob('*.laz'))+list(R.glob('O*.laz'))):
 with laspy.open(file) as f:
  bbox=geo.box(*f.header.mins[:2],*f.header.maxs[:2])
  o={k:g for k,g in ps.items() if exterior[k].intersects(bbox)}
  h={k:xy for k,xy in anclas.items() if bbox.distance(geo.Point(*xy))<3}
  counts=np.zeros(256,dtype='int64')
  for b in f.chunk_iterator(600000):
   c=np.array(b.classification);counts+=np.bincount(c,minlength=256)
   x,y,z=np.asarray(b.x),np.asarray(b.y),np.asarray(b.z)
   if o:
    w=c==2
    X,Y,Z=x[w],y[w],z[w]
    if X.size:
     for k in o:
      g=exterior[k];a,d,u,v=g.bounds
      if X.min()>u or X.max()<a or Y.min()>v or Y.max()<d:continue
      w=(X>a)&(X<u)&(Y>d)&(Y<v)
      ix=contains_xy(g,X[w],Y[w])
      if ix.any():nivel[k].append(np.c_[X[w][ix],Y[w][ix],Z[w][ix]])
    mask=c==6
    X,Y,Z=x[mask],y[mask],z[mask]
    if X.size:
     for k,g in o.items():
      a,d,u,v=g.bounds
      if X.min()>u or X.max()<a or Y.min()>v or Y.max()<d:continue
      w=(X>a)&(X<u)&(Y>d)&(Y<v)
      muestra[k].extend(Z[w][contains_xy(g,X[w],Y[w])])
   for k,(a,d) in h.items():
    w=(c==2)&(abs(x-a)<2)&(abs(y-d)<2)
    suelo[k].extend(z[w][(x[w]-a)**2+(y[w]-d)**2<=2.25])
   w=(x>=570380)&(x<573160)&(y>6136000)&(y<=6138700)&np.isin(c,[2,3,4,5,6])
   np.maximum.at(raster,(((6138700-y[w])/2).astype('int32'),((x[w]-570380)/2).astype('int32')),c[w])
  assert sum(counts)==f.header.point_count
  clases[file.name]={str(i):int(v) for i,v in enumerate(counts) if v}
  print(file.name,sum(counts),counts[6],flush=True)
  json.dump(clases,open(A/'clases.json','w'))
np.save(A/'clases.npy',raster)
def lista(post):return [rio.open(p) for p in sorted(list(A.glob('*'+post))+list(R.glob('O*'+post))) if p.stat().st_size>1000]
dt=lista('t.tif');ds=lista('s.tif')
def alturas(sets,xy):
 out=np.full(len(xy),np.nan)
 x,y=np.array(xy).T
 for s in sets:
  a,b,c,d=s.bounds
  w=(x>=a)&(x<c)&(y>b)&(y<=d)&np.isnan(out)
  if not w.any(): continue
  r,c=rio.transform.rowcol(s.transform,x[w],y[w])
  rows,cols=r.max()+1-r.min(),c.max()+1-c.min()
  arr=s.read(1,window=rio.windows.Window(int(c.min()),int(r.min()),int(cols),int(rows)))
  val=arr[r-r.min(),c-c.min()]
  out[w]=np.where((val>-10)&(val<160),val,np.nan)
 return out[np.isfinite(out)]
def pct(values,q):return round(float(np.percentile(values,q)),3) if len(values)>0 else None
refs=[]
for k,(x,y) in anclas.items():
 vals=suelo[k]; m=alturas(dt,[(x,y)])
 refs.append([k,len(vals),pct(vals,50),pct(m,50)])
print(refs)
out=[]
for k,n in fichas.items():
 g=ps[k];a,d,u,v=g.bounds
 X,Y=np.meshgrid(np.arange(a,u,.5),np.arange(d,v,.5));w=contains_xy(g,X,Y)
 xy=np.c_[X[w],Y[w]]
 ide=alturas(ds,xy);im=muestra[k]
 base=np.concatenate(nivel[k]); ter=alturas(dt,base[:,:2])
 row=[k,n,round(obj[k].centroid.x,2),round(obj[k].centroid.y,2),len(im),len(ide),pct(ter,50),pct(im,90),pct(ide,90),pct(im,99.8),pct(ide,99.8),pct(base[:,2],50),len(base),len(ter),len(xy)]
 out.append(row);print(row,flush=True)
json.dump(dict(ejes=refs,hitos=out),open(A/'alturas.json','w'),ensure_ascii=False,indent=2)
