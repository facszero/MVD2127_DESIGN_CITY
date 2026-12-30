from formato import *
import scipy.ndimage as nd,rasterio.features as rf
from affine import Affine
import mapbox_earcut as ear
rng=np.random.default_rng(2127)
def extr(gr,p,y,t,c):
 rings=[np.array(v.coords)[:-1]for v in [p.exterior,*p.interiors]]
 n=0
 for r in rings:
  if len(r)<3:return
 q=np.vstack(rings);ms=np.cumsum([len(r) for r in rings],dtype=np.uint32);idx=ear.triangulate_float64(q,ms).reshape(-1,3)
 if not len(idx):return
 roof=np.c_[q[:,0],np.full(len(q),t),q[:,1]]
 bottom=roof.copy();bottom[:,1]=y
 gr.add(roof,idx[:,::-1],np.minimum(249,np.asarray(c)+8))
 gr.add(bottom,idx,c)
 for r in rings:wall(gr,r,y,t,c)
def roof(q):
 x0,z0,x1,z1=q.bounds
 i=max(0,int((z0+1100)*2));j=max(0,int((x0+2350)*2))
 data=top[i:int((z1+1100)*2)+2,j:int((x1+2350)*2)+2]
 x=-2350+j*.5;z=-1100+i*.5
 mask=sh.contains_xy(q,x+.25+np.arange(data.shape[1])[None,:]*.5,z+.25+np.arange(data.shape[0])[:,None]*.5)
 return data,mask,Affine(.5,0,x,0,.5,z)
def slices(gr,a,mask,tr,p,freetop,color,special):
 if min(a.shape)<4 or mask.sum()<100:return
 grid=nd.maximum_filter(a,3)
 grid=nd.median_filter(grid,3)
 prev=p
 for j,level in enumerate(freetop):
  w=(grid>=level+H)&mask
  if w.sum()<12:break
  w=nd.binary_opening(w,iterations=1)
  pieces=[]
  for feat,_ in rf.shapes(w.astype('uint8'),mask=w,transform=tr):
   poly=sh.geometry.shape(feat)
   if poly.area<(2.8 if special else 14):continue
   poly=clean(poly.simplify(.61 if special else .89)).intersection(prev)
   for a1 in polys(poly):
    if a1.area<2.3:continue
    a1=clean(a1.simplify(.48))
    for g in polys(a1):
     if g.area<2:continue
     pieces.append(g)
     extr(gr,g,lower if j else baseY-.12,level,color)
  if not pieces:break
  lower=level-.08
  prev=clean(sh.union_all(pieces))
def gs(g):return int(g.get('padron') or 0)
top=np.load('cv2/top.npy')
base=rd(C/'base_urbana/centro.json')
ct={e['gid']:e for e in base['edificios']}
data=rd('cv1/reporte.json')['hitos']
iconos={int(re.sub('[^0-9]','',r[0])):r for r in data if r[0] not in ['410104A','2605B']}
lim=LineString(border)
ejes=rd(W/'calles.json')
nameA=unA=sh.union_all([LineString(r[6])for r in ejes if r[2]=='PEATONAL' or r[1]=='BACACAY']+[g.boundary for r,g in layer(12)if r['nombre_esp'] in ['DE LA CONSTITUCIÓN','BRUNO MAURICIO DE ZABALA']])
nameB=sh.union_all([LineString(r[6])for r in ejes if r[1] in ['RINCON','25 DE MAYO','BUENOS AIRES','CERRITO','PIEDRAS']])
grupos={};rows=[];walls=[];huellas=[];reempl=[];usados=set();seen=[];stats=collections.Counter()
edif=sorted(layer('siluetas'),key=lambda u:(u[0]['padron'] is None,-u[1].area))
for r,f in edif:
 gid=r['gid'];pad=gs(r);c=f.centroid
 if gid in ct and ct[gid]['zona']=='A':continue
 if not land.covers(c) or f.area<5 or f.area>18000:continue
 if not cv.covers(c) and gid in ct and pad!=4862:continue
 if c.x>8 or c.y<-765:continue
 if r['padron']==None and any(p.intersects(f) and p.intersection(f).area>f.area*.48 for p in seen):continue
 seen.append(f)
 ico=iconos.get(pad)
 if ico and c.distance(Point(*ico[2:4]))>50:ico=None
 if c.distance(Point(-1360,-388))<42:ico=data[13]
 nombre=ico[1] if ico else r['nombre'] or None
 zone='A' if ico or nameA.distance(f)<16 else 'B' if nameB.distance(f)<65 else 'C'
 sec=str(math.floor(c.x/160))+'_'+str(math.floor(c.y/200))
 gr=grupos.setdefault((zone,sec),Grupo('cvj_'+zone+'_sector_'+sec+'_gris_LOD0'))
 nom='cvj_'+zone+'_padron_'+str(pad)+'_'+(re.sub('[^a-z0-9]+','_',nombre.lower()).strip('_') if nombre else 'volumen')+'_'+str(gid)+'_LOD0'
 start=sum(len(i) for i in gr.f)
 peaks=[];used=[]
 for p in polys(f):
  if p.area<4:continue
  p=sh.orient_polygons(p.simplify(.26))
  a,mask,tr=roof(p);pts=np.array(p.exterior.coords)[:-1]
  hground=height(*pts.T);floor=float(np.median(hground))
  vals=a[mask&(a>floor+H+1.9)]-H
  observed=len(vals)>max(5,p.area*.14)
  if observed:
   est=float(np.percentile(vals,65));hi=float(np.percentile(vals,99.8))
   if est<floor+2.1:continue
  elif p.area>45 and mask.sum()>0 and np.count_nonzero(a[mask])==0:stats['sin clase6']+=1;continue
  else:est=hi=floor+3.3
  y0=float(hground.min()-.62);baseY=max(est,float(hground.max()+1.35))
  if ico:
   baseY=max(float(np.percentile(vals,48)) if observed else baseY,float(hground.max()+1.6))
  shade=int(rng.integers(179,218)) if not ico else 219
  color=[shade+3,shade+3,shade+1]
  extr(gr,p,y0,baseY,color)
  if hi>baseY+2 and p.area>45:
   n=min(10 if ico else (3 if zone=='A' else 2),max(1,int((hi-baseY)/2.25)))
   slices(gr,a,mask,tr,p,np.linspace(baseY,hi-.48,n+1)[1:],color,ico is not None)
  walls.append([round(y0,3),round(max(baseY,hi),3),np.round(pts,3).tolist()])
  peaks.append([baseY,floor,hi,observed]);used.append(p)
 if not used:continue
 if gid in ct:
  reempl.append(dict(id=ct[gid]['id'],gid=gid,sustituto=nom))
 usados.add(gid)
 t,b,peak,ok=max(peaks)
 row=dict(id=nom,nombre=nombre,padron=pad,gid=gid,zona=zone,sector=sec,posicion_local=[round(c.x,2),round(b,2),round(c.y,2)],altura_modelo_m=round(t-b,2),p998_m=round(peak-b,2),metodo='IM LiDAR 2024 P48' if ico and ok else 'IM LiDAR 2024 P65' if ok else 'estimación de 1 piso',confianza='media' if ok else 'baja',fuentes=['IM siluetas','IM LiDAR','IDE MDT'],triangulos=sum(len(i)for i in gr.f)-start)
 rows.append(row)
 huellas.append(dict(type='Feature',properties={k:row[k] for k in ['id','nombre','padron','gid','zona','altura_modelo_m']},geometry=ll(f)))
print('CV',len(rows),len(walls),len(reempl),stats,collections.Counter(r['metodo']for r in rows),flush=True)
save(B/'huellas.geojson',dict(type='FeatureCollection',features=huellas))
save(B/'ciudad_vieja.json',dict(orig=orig,etapa=2,edificios=rows))
save(P/'reemplaza_centro.json',dict(ocultar=reempl,poligono_suelo=np.round(cv.exterior.coords,4).tolist(),protegida='A'))
# Keep original Centro geometry by original object identity. LOD1 for distant façades.
ctx={};hidden={e['id']for e in reempl}
for z in 'ABC':
 for name,v,ix in glb(C/('base_urbana/centro_zona'+z+'.glb')):
  if name in hidden:continue
  mid=v.mean(0)
  if z=='A' and mid[0]>220:continue
  if z=='B' and mid[0]>610:continue
  if z=='C' and mid[0]>1330:continue
  key=math.floor(mid[0]/300),math.floor(mid[2]/450)
  sg=ctx.setdefault(key,Grupo('ctr_'+str(key[0])+'_'+str(key[1])))
  sg.add(v,ix,[197,198,196] if z!='A' else [214,210,200])
for name,v,ix in glb(C/'base_urbana/centro_zonaA_LOD2.glb'):
 if v[:,0].mean()>220:ctx.setdefault((9,9),Grupo('ctr_fondo')).add(v,ix,[198,199,197])
print('titulos',[(r['nombre'],r['padron'],r['altura_modelo_m'])for r in rows if r['nombre'] and r['padron']!=0])
emit(P/'ciudad_vieja_gris.glb',[g.data()for g in grupos.values()])
emit(P/'centro_gris.glb',[g.data() for g in ctx.values()])
save(V/'walls.json',walls)
ctx2={}
for zona,lev,limite in [('A','_LOD1',50),('B','_LOD1',100),('C','',100),('A','_LOD2',50)]:
 for name,v,ix in glb(C/f'base_urbana/centro_zona{zona}{lev}.glb'):
  if name.replace('LOD1','LOD0').replace('LOD2','LOD0') in hidden:continue
  mid=v.mean(0)
  if (mid[0]>limite)!=(lev=='_LOD2'):continue
  key=math.floor(mid[0]/450),math.floor(mid[2]/600)
  ctx2.setdefault(key,Grupo('ctr_'+str(key[0])+'_'+str(key[1]))).add(v,ix,[209,209,203])
emit(P/'centro_movil.glb',[g.data() for g in ctx2.values()])
protect=sh.union_all([p for r,p in edif if r['gid'] in ct and ct[r['gid']]['zona']=='A'])
save(W/'muros.json',walls+[w for w in rd(C/'fuente_visor/dsF.json')['walls'] if (np.mean(w[2],axis=0)[0]>cut(np.mean(w[2],axis=0)[1]) or protect.covers(Point(np.mean(w[2],axis=0)))) and np.mean(w[2],axis=0)[0]<700])
