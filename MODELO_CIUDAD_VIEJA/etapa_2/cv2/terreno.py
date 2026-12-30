from formato import *
import triangle as tri
def un(gs):
 return clean(sh.union_all([clean(p.simplify(.18)) for p in gs if not p.is_empty],grid_size=.03))
roads=rd(W/'calles.json')
aceras=un(g for r,g in layer(0) if g.area<42000 and g.intersects(land))
blocks=un(g for r,g in layer(3) if g.area<42000 and g.intersects(land))
plazas=un(g for r,g in layer(12) if g.area<28000 and g.intersects(land) and r['tipo_espac'] in ['PLAZA','PLAZOLETA','PLAZUELA','EXPLANADA','PARQUE'])
peaton=un(LineString(l).buffer(3.6,quad_segs=2) for gid,n,t,c,f,m,l,*_ in roads if t=='PEATONAL')
# Thematic regions form a single planar subdivision.
zones=[blocks,aceras,plazas,peaton]
g=clean(land)
L=[g.boundary,*[p.simplify(.26).boundary.intersection(g)for p in zones],LineString(border).intersection(g)]
# Include changes of plane of the reference GLB at the join.
line=LineString(border).intersection(land)
parts=[]
for a,b in zip(border[:-1],border[1:]):
 d=b-a;ts=[0,1]
 for w in [[1,0],[0,1],[1,-1]]:
  x=(a-c0[[0,2]])@w/10;y=(b-c0[[0,2]])@w/10
  if abs(x-y)>.0001:ts.extend((i-x)/(y-x) for i in range(math.ceil(min(x,y)),math.ceil(max(x,y))))
 parts.extend([a+d*t for t in sorted(set(ts))[:-1]])
L[-1]=LineString([*parts,border[-1]]).intersection(g)
lns=sh.union_all(L,grid_size=.0001)
lines=sh.get_parts(lns)
coords,ids=sh.get_coordinates(lines,return_index=True)
inds=np.where(ids[:-1]==ids[1:])[0]
segs=np.c_[inds,inds+1]
x,z=np.meshgrid(np.arange(-2240,1380,8),np.arange(-870,770,8))
mask=sh.contains_xy(land,x,z)&((x<0)|((x%16==0)&((z+870)%16==0)))
vs,ix=np.unique(np.vstack([coords,np.c_[x[mask],z[mask]]]),axis=0,return_inverse=True)
segs=ix[segs];segs=segs[segs[:,0]!=segs[:,1]]
print('vertices',len(vs),len(segs),flush=True)
result=tri.triangulate(dict(vertices=vs,segments=segs),'pcQ')
q=result['vertices'];faces=result['triangles'][:,::-1]
m=q[faces].mean(axis=1);faces=faces[sh.contains_xy(land,*m.T)]
m=q[faces].mean(1);tag=np.zeros(len(m),int)
for j,p in enumerate(zones):
 sh.prepare(p);tag[sh.contains_xy(p,*m.T)]=j+1
westside=sh.contains_xy(west,*m.T)
# paint service apron, southern coast and port differently from urban asphalt
dist=sh.STRtree([LineString(r[6])for r in roads])
ix=dist.query(sh.points(m[tag==0]),predicate='dwithin',distance=12)[0]
outside=np.flatnonzero(tag==0);tag[outside]=5;tag[outside[ix]]=0;tag[(tag==5)&(m[:,0]>-160)]=0
ys=height(*q.T);raised=np.isin(tag,[1,2,3])
zup=ys+.1
names=['calzada','manzanas','aceras','plazas','peatonales','muelles']
colors=[[108,120,126],[161,163,159],[203,201,190],[194,197,180],[201,183,160],[145,153,153]]
# include the exact triangulation of both finished surfaces in a sidecar
e=np.vstack([faces[:,[0,1]],faces[:,[1,2]],faces[:,[2,0]]])
edge=np.sort(e,axis=1);order=np.lexsort((edge[:,1],edge[:,0]));a=order[:-1];b=order[1:]
same=(edge[a]==edge[b]).all(axis=1);a=a[same];b=b[same]
aa=a%len(faces);bb=b%len(faces);match=(westside[aa]!=westside[bb])
common=e[a[match]]
sel=np.unique(common);seam=q[sel[np.argsort(q[sel,1])]]
print('costura',len(common),seam[0],seam[-1],line.length,LineString(seam).length)
save(P/'borde.json',np.round(seam,4).tolist())
# One edge strip per change in sidewalk level.
def strip(group,lines,bot,top,col):
 n=len(lines);points=lines.flatten();p=q[points];u=np.c_[p[:,0],bot[points],p[:,1]]
 v=u.copy();v[:,1]=top[points]
 l=np.arange(n)*2;r=l+1
 group.add(np.vstack([u,v]),np.vstack([np.c_[l,r,r+2*n],np.c_[l,r+2*n,l+2*n]]),col)
out=[[],[]]
for side,cond in enumerate([westside,~westside]):
 prefix='cvj' if side==0 else 'ctr'
 for j,n in enumerate(names):
  idx=faces[cond&(tag==j)]
  if not len(idx):continue
  out[side].append((prefix+'_ABC_'+n+'_0_base_LOD0',np.c_[q[:,0],zup if j in [1,2,3] else ys,q[:,1]],idx,colors[j]))
 sel=(raised[aa]!=raised[bb])&cond[aa]
 cur=Grupo(prefix+'_ABC_cordones_0_010_LOD0');strip(cur,e[a[sel]],ys,zup,[181,180,169]);out[side].append(cur.data())
 # outer wall from pavement to water
 used=np.ones(len(e),bool);used[a]=False;used[b]=False
 outer=e[used&np.tile(cond,3)]
 muro=Grupo(prefix+'_C_costanera_0_muro_LOD0');strip(muro,outer,np.full_like(ys,-24),ys,[112,117,118]);out[side].append(muro.data())
# paint broken lane lines on sufficiently wide sections using interpolation on the exact faces
from scipy.spatial import cKDTree
sp=sh.STRtree(sh.polygons(q[faces]))
marks=Grupo('cvj_ABC_marcas_0_viales_LOD0')
ps=[]
for gid,nom,t,cal,fac,mode,points,*_ in roads:
 l=LineString(points)
 if not cal or cal<7.6 or t=='PEATONAL' or l.length<23:continue
 for v in np.arange(8,l.length-7,6):
  p,u=[np.array(l.interpolate(s).coords[0]) for s in [v,v+2.65]]
  d=u-p;n=np.array([d[1],-d[0]])*.025
  ps.extend([p+n,p-n,u-n,u+n])
if ps:
 ps=np.array(ps);i,j=sp.query(sh.points(ps),predicate='intersects')
 good=np.zeros(len(ps),bool);good[i]=(tag[j]==0)&westside[j]
 y=np.zeros(len(ps));tr=faces[j];v=q[tr];a0=v[:,0];dd=v[:,1:]-a0[:,None]
 l=np.linalg.solve(dd.transpose(0,2,1), (ps[i]-a0)[:,:,None])[:,:,0]
 y[i]=ys[tr[:,0]]*(1-l.sum(1))+(ys[tr[:,1:]]*l).sum(1)
 a=np.flatnonzero(good.reshape(-1,4).all(1))*4
 marks.add(np.c_[ps[:,0],y+.036,ps[:,1]],np.vstack([np.c_[a,a+1,a+2],np.c_[a,a+2,a+3]]),[239,233,207])
out[0].append(marks.data())
out[0].append(('cvj_C_agua_0_bahia_LOD0',[[-9800,-21.08,-9800],[9800,-21.08,-9800],[9800,-21.08,9800],[-9800,-21.08,9800]],[[0,2,1],[0,3,2]],[54,122,138]))
emit(P/'ciudad_vieja_terreno_calles.glb',out[0]);emit(P/'centro_relieve_integrado.glb',out[1])
print('f',collections.Counter(tag.tolist()),flush=True)
def sample(points):
 j=sp.nearest(sh.points(points));tr=faces[j];v=q[tr];a0=v[:,0];dd=v[:,1:]-a0[:,None]
 l=np.linalg.solve(dd.transpose(0,2,1),(points-a0)[:,:,None])[:,:,0];l=np.maximum(l,0);l/=np.maximum(1,l.sum(1))[:,None]
 return ys[tr[:,0]]*(1-l.sum(1))+(ys[tr[:,1:]]*l).sum(1)+.10*raised[j]
x,z=np.meshgrid(np.arange(-2240,601,4),np.arange(-872,773,4))
inside=sh.contains_xy(land,x,z)
t=height(x,z);t[inside]=sample(np.c_[x[inside],z[inside]])
np.save('cv2/floor',np.rint(t*100).astype(int))
save(P/'costas.json',np.round(land.exterior.coords,3).tolist())
