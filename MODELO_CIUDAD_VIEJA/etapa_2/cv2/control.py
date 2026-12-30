from base import *
def test():
 pts=np.array(rd(P/'borde.json'),dtype='<f4')
 ids={tuple(p):i for i,p in enumerate(pts)}
 def edges(file):
  out={}
  for name,v,ix in glb(P/file):
   if '_base_' not in name:continue
   nn=np.array([ids.get((x,z),-1) for x,y,z in v])
   for a,b,c in ix[(nn[ix]>=0).sum(1)>=2]:
    for i,j in [(a,b),(b,c),(c,a)]:
     if nn[i]<0 or nn[j]<0 or abs(nn[i]-nn[j])!=1:continue
     if nn[i]>nn[j]:i,j=j,i
     out[int(nn[i])]=[float(v[i,1]),float(v[j,1]),name.split('_')[2]]
  return out
 a=edges('ciudad_vieja_terreno_calles.glb');b=edges('centro_relieve_integrado.glb')
 missing=sorted(set(range(len(pts)-1))-(a.keys()&b.keys()))
 dif={i:round(max(abs(a[i][j]-b[i][j]) for j in [0,1])*100,5) for i in a.keys()&b.keys()}
 streets=rd(W/'calles.json')
 axes=[]
 for e in ends:
  pt=np.array([e['x'],e['z']]);r=next((s for s in streets if s[0]==e['gid']),None)
  d=lambda ar:round(float(np.linalg.norm(np.array(ar)-pt,axis=1).min()),6)
  axes.append(dict(eje=e['nombre'],gid=e['gid'],extremo_a_referencia_m=d([r[6][0],r[6][-1]]) if r else None,vertice_a_referencia_m=d(pts)))
 result=dict(alcance='Diagnóstico del borde de los dos terrenos integrados de etapa 2. La comparación de extremos municipales no certifica continuidad de recorridos ni prueba el terreno original sin recortar.',longitud_m=round(LineString(pts).length,3),vertices=len(pts),aristas_verificadas=len(dif),ausentes=missing,desnivel_max_cm=max(dif.values()),superiores_a_5cm=[i for i,d in dif.items() if d>5],ejes=axes)
 print(str(result)[:1200]);save(P/'control_borde.json',result)
 with open(P/'borde.csv','w')as f:
  w=csv.writer(f,lineterminator="\n");w.writerow(['tramo','x1','z1','x2','z2','y1_cv','y2_cv','uso_cv','y1_centro','y2_centro','uso_centro','delta_max_cm'])
  for i,d in sorted(dif.items()):w.writerow([i,*pts[i],*pts[i+1],*a[i],*b[i],d])
if __name__=='__main__':test()
