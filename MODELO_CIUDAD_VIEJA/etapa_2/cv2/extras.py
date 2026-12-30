from formato import *
from scipy.ndimage import maximum_filter,gaussian_filter
from scipy.spatial import ConvexHull
rng=np.random.default_rng(2127)
floor=np.load('cv2/floor.npy')
def y0(x,z):return map_coordinates(floor.astype('f') if False else floor,[[(z+872)/4],[(x+2240)/4]],order=1,mode='nearest')[0]/100
def cyl(b,x,z,y,h,r,s,c,n=10):
 a=np.arange(n)*np.pi*2/n
 p=np.c_[np.sin(a),np.cos(a)]
 i=np.arange(n);j=(i+1)%n
 q=np.r_[p*r,p*s]+[x,z]
 tris=np.vstack([np.c_[i,j,j+n],np.c_[i,j+n,i+n],np.c_[i[1:-1]+n,j[1:-1]+n,np.full(n-2,n)]])
 b.add(np.c_[q[:,0],np.repeat([y,y+h],n),q[:,1]],tris,c)
def beam(b,a,c,w,col):
 a=np.array(a);c=np.array(c);d=c-a;d=d/np.linalg.norm(d)
 u=np.cross(d,[1,0,0] if abs(d[1])>.9 else [0,1,0]);u=u/np.linalg.norm(u)*w*.5;s=np.cross(d,u)
 q=np.array([u+s,s-u,-s-u,u-s]);i=np.arange(4);j=(i+1)%4
 b.add(np.r_[q+a,q+c],np.vstack([np.c_[i,j,j+4],np.c_[i,j+4,i+4],[[0,1,2],[0,2,3],[4,5,6],[4,6,7]]]),col)
def crown(b,x,z,y,r,t,col):
 verts=rng.normal(size=(16,3));verts/=np.linalg.norm(verts,axis=1)[:,None]
 verts=np.vstack([verts,[0,1,0],[0,-.85,0]])*[r,t,r]*rng.uniform(.85,1.09,(18,1))
 b.add(verts+[x,y,z],ConvexHull(verts).simplices,col)
ar=Grupo('cvj_ABC_plazas_0_arbolado_LOD0');mu=Grupo('cvj_A_plazas_0_referencias_LOD0');pt=Grupo('cvj_C_puerto_0_gruas_LOD0')
v=np.load('cv2/veg.npy');t=np.load('cv2/t.npy')
h=gaussian_filter(np.clip(v-t-H,0,24),.7)
ii,jj=np.where((h>3.3)&(maximum_filter(h,3)==h))
walk=sh.union_all([p for r,p in layer(0)if p.area<35000]+[p for r,p in layer(12)if p.area<24000])
muros=[w for w in rd(W/'muros.json') if len(w)==3]
pared=sh.STRtree([Polygon(w[2]) for w in muros])
sh.prepare(walk)
trees=[]
for i,j in zip(ii,jj):
 x,z=j*2-2349,i*2-1099;p=Point(x,z)
 if x>80 or not walk.contains(p) or not land.contains(p) or len(pared.query(p.buffer(1.35),predicate='intersects')):continue
 ht0=float(min(17,max(4,v[i,j]-t[i,j]-H)));r=min(5,ht0*.31);y=y0(x,z)
 trees.append([int(x),int(z),round(ht0,2)])
 cyl(ar,x,z,y-.35,ht0*.69,.24,.15,[123,126,113],6)
 col=int(rng.integers(117,153))
 crown(ar,x,z,y+ht0*.7,r,ht0*.31,[col-10,col+12,col-5])
print('trees',len(trees));save(V/'arboles.json',trees)
for x,z,n in [(-442.1,10.7,0),(-863.5,132.4,1),(-2213.43,752.77,2)]:
 y=y0(x,z)-.2
 dims=[[(4.9,4.9,.38),(4.25,4.5,.47),(1.75,.95,1.7),(.7,2.5,.53),(.55,.38,1.55),(.35,1.25,.4),(.23,.11,.7)],[(4,4,.55),(3.3,3,.7),(2.65,1.8,3.2),(2.25,2.3,.58),(1.45,1.32,2.3)],[(2.2,2.1,.65),(1.55,.97,8),(1.65,1.65,.45),(.82,.82,1.35),(.9,.2,.72)]][n]
 for k,(r,s,hgt)in enumerate(dims):
  cyl(mu,x,z,y,hgt,r,s,[172,170,159] if k<3 or n==2 else [111,128,121],6 if n==1 else 18);y+=hgt
for typ,i,t,p in osm:
 if t.get('man_made')!='crane':continue
 x,z=(np.mean(p,axis=0)-[E,N])*[1,-1]
 angle=.58 if x<-1500 else -.35
 def pos(u,h,w):
  return [x+u*math.cos(angle)-w*math.sin(angle),-18+h,z+u*math.sin(angle)+w*math.cos(angle)]
 def bar(a,b,width,c=[170,123,86]):beam(pt,pos(*a),pos(*b),width,c)
 scale=.66 if x>-1500 else 1
 for a in [-5,5]:
  for j in [-1,1]:
   bar((a,-2,j*12),(a,27*scale,j*6),1.6)
   bar((a,27*scale,j*6),(a,45*scale,-5),1.1)
  bar((a,27*scale,-38),(a,27*scale,22),1.35,[183,141,98])
  for wd in [-37,-20,19]:bar((a,45*scale,-5),(a,28*scale,wd),.36,[103,103,95])
 for wd in [-37,-10,16]:bar((-5,27*scale,wd),(5,27*scale,wd),1.3)
 bar((-5,45*scale,-5),(5,45*scale,-5),1.2)
 bar((-5,29*scale,15),(5,29*scale,15),4.5,[166,164,149])
for x,z,r in [(x,z,.22) for x,z,h in trees]+[(-442.1,10.7,4.9),(-863.5,132.4,4),(-2213.43,752.77,2.2)]:
 y=y0(x,z)
 muros.append([y-.4,y+3,np.round(Point(x,z).buffer(r,quad_segs=3).exterior.coords,3).tolist(),'referencia'])
save(W/'muros.json',muros)
emit(P/'referencias.glb',[ar.data(),mu.data(),pt.data()])
# geography for the navigator
def ring(p):return np.round(p.exterior.coords,2).tolist()
places=[['Bahía de Montevideo',-1320,-635,228,-870,17,8],['Plaza Constitución',-418,7,28,-519,68,19],['Cabildo',-435,25,23,-365,9,8],['Puerta de la Ciudadela',-217,8.5,5,-380,39,3],['Peatonal Sarandí',-609,134,5,-836,221,3],['Plaza Zabala',-872,162,31,-876,48,17],['Mercado del Puerto',-1123,4,30,-1190,-95,11],['Aduana',-1320,-372,57,-1214,-207,34],['Banco República',-969,-221,63,-909,-113,20],['Rambla Sur',-545,595,48,-440,320,11],['Escollera Sarandí',-2161,795,39,-2188,726,6],['Plaza Independencia',-149,24,36,22,-4,37],['Unión con Centro',-65,-128,144,-256,31,0]]
save(W/'base.json',dict(places=places,coast=ring(land),cv=ring(cv),seam=rd(P/'borde.json'),hitos=rd('cv1/reporte.json')['hitos'],axes=ends))
(W/'suelo.bin').write_bytes(gzip.compress(floor.astype('<i2').tobytes(),6,mtime=0))
save(W/'plantas.json',[np.round(np.array(p[2]),1).tolist() for p in rd(V/'walls.json')])
