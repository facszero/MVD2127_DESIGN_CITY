from base import *
trans=pyproj.Transformer.from_crs(4326,32721,always_xy=True)
def extract(file):
 return {f['properties']['gid']:(f['properties']['nombre'],(np.array([trans.transform(*p) for p in f['geometry']['coordinates']])-[E,N])*[1,-1]) for f in rd(file)['features']}
def check():
 east=extract(C/'base_urbana/ejes.geojson');west=extract(B/'ejes.geojson')
 def dist(p,q):return float(np.min(np.linalg.norm(p[[0,-1]]-q,axis=1)))
 mesh=[list(glb(P/f)) for f in ['ciudad_vieja_terreno_calles.glb','centro_relieve_integrado.glb']]
 entries=[]
 for e in ends:
  gid=e['gid'];name,line=west[gid]
  control=np.array([e['x'],e['z']]);point=min(line[[0,-1]],key=lambda p:np.linalg.norm(p-control))
  adj=[(i,n,dist(r,point))for i,(n,r)in east.items()if i!=gid and dist(r,point)<.005]
  def level(s):
   candidates=[]
   for label,v,_ in s:
    if '_base_'not in label:continue
    for x,y,z in v[np.linalg.norm(v[:,[0,2]]-point,axis=1)<.002]:candidates.append(float(y))
   return min(candidates)
  a,b=map(level,mesh)
  row=dict(eje=e['nombre'],gid=gid,conexiones=[dict(gid=i,nombre=n)for i,n,d in adj],delta_extremos_max_mm=round(max(d for i,n,d in adj)*1000,5) if adj else None,y_cv=a,y_centro=b,desnivel_cm=round(100*abs(a-b),5))
  entries.append(row);print(e['nombre'],row['delta_extremos_max_mm'],round(a,4),round(b,4))
 save(P/'enlaces.json',entries)
if __name__=='__main__':check()
