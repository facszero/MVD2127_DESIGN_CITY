from base import *
def preparacion():
 def index(f):return sh.STRtree([g for r,g in f if not g.is_empty])
 ac=index(layer(0));ed=index([(r,g)for r,g in layer('siluetas') if g.area>6 and g.area<30000])
 blk=index([(r,g)for r,g in layer(3) if g.area<40000])
 invent=collections.defaultdict(list)
 for r,g in layer(2):
  if r.get('ancho_calz',0) and 0<r['ancho_calz']<60:invent[r['gid']].append(r['ancho_calz'])
 def ray(o,v,idx):
  line=LineString([o+v*.1,o+v*60])
  a=[line.intersection(idx.geometries[i]).distance(Point(o)) for i in idx.query(line,predicate='intersects')]
  return round(min(a),2) if a and min(a)>0.8 else None
 def sec(g,s):
  d=s*g.length;o=np.array(g.interpolate(d).coords[0])
  v=np.array(g.interpolate(d+.45).coords[0])-g.interpolate(d-.45).coords[0];v=np.array([-v[1],v[0]])/max(np.linalg.norm(v),.001)
  def pair(l):
   a,b=ray(o,v,l),ray(o,-v,l)
   return round(a+b,2) if a and b else None
  return [round(float(x),3) for x in o]+[pair(idx) for idx in (ac,ed,blk)]
 roads=[];geof=[];records=[];samples=[]
 for r,g in layer(1):
  if not g.intersects(cv.buffer(2)) or g.length<1 or g.centroid.x>20:continue
  gid=r['gid'];name=r['nom_calle'].strip() or 'SIN NOMBRE';ped=r['tipo']=='PEATONAL'
  rows=[sec(g,t) for t in [.2,.35,.5,.65,.8]]
  cs=[v[2] for v in rows if v[2] and v[2]<=40];fs=[v[3] for v in rows if v[3]]
  bk=[v[4] for v in rows if v[4] and v[4]<=45]
  inv=invent[gid]
  if ped:cal=0;met='peatonal'
  elif inv:cal=round(sum(inv),2);met='inventario IM'
  elif len(cs)>=2:cal=round(float(np.median(cs)),2);met='aceras IM'
  elif bk:cal=round(float(np.median(bk)),2);met='entre manzanas · aproximado'
  else:cal=None;met='s/d'
  fac=round(float(np.median(fs)),2) if fs else None
  if len(fs)<3:modo='revisar'
  elif min(fs)<17:modo='azotea'
  else:modo='revisar gálibo'
  props=dict(gid=gid,nombre=name,tipo=r['tipo'],longitud_m=round(g.length,2),calzada_m=cal,entre_fachadas_m=fac,minimo_m=min(fs) if fs else None,n_secciones_con_fachadas=len(fs),metodo=met,corredor_17m=modo)
  geof.append(dict(type='Feature',geometry=ll(g),properties=props))
  records.append(list(props.values()))
  for j,t in enumerate([20,35,50,65,80]):samples.append([gid,name,t,*rows[j]])
  roads.append([gid,name,r['tipo'],cal,fac,modo,np.round(g.coords,3).tolist(),met,min(fs) if fs else None])
 save(B/'ejes.geojson',dict(type='FeatureCollection',features=geof))
 save(W/'calles.json',roads)
 def write(name,head,rows):
  with open(B/name,'w',encoding='utf-8-sig',newline='')as f:
   w=csv.writer(f,delimiter=';',lineterminator='\n');w.writerow(head);w.writerows(rows)
 write('anchos.csv',list(props),records)
 write('secciones.csv','gid calle porcentaje x z aceras_m fachadas_m manzanas_m'.split(),samples)
 print('red',len(roads),collections.Counter(r[5]for r in roads),collections.Counter(r[7]for r in roads),collections.Counter(r[4]==None for r in roads))
 route=sh.line_merge(sh.union_all([LineString(r[6])for r in roads if r[1]=='SARANDI']))
 if route.geom_type!='LineString':route=max(route.geoms,key=lambda g:g.length)
 if route.coords[0][0]<route.coords[-1][0]:route=sh.reverse(route)
 pts=np.array([route.interpolate(i).coords[0]for i in np.arange(0,route.length,2)]+[route.coords[-1]])
 print(route.length,pts[0],pts[-1])
 save(V/'recorrido.json',dict(length=route.length,traj=np.round(np.c_[pts[:,0],height(*pts.T),pts[:,1]],3).tolist()))
if __name__=='__main__':preparacion()
