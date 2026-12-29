from pathlib import Path
import numpy as np,struct,json
from scipy.spatial.transform import Rotation
from scipy.sparse import coo_matrix,diags
from scipy.spatial import cKDTree
from math import sin,cos,pi,atan2,acos,hypot
import argparse
cli=argparse.ArgumentParser(description='Recrear los nueve esqueletos del Centro a partir de los GLB de etapas 10, 11 y 14.1.')
cli.add_argument('original',type=Path,help='Carpeta con los nueve GLB originales o articulados')
cli.add_argument('destino',type=Path,help='Carpeta de salida distinta de la de entrada')
args=cli.parse_args()
original=args.original.resolve()
root=args.destino.resolve()
if root==original:cli.error('Elegí otra carpeta de salida.')
root.mkdir(exist_ok=True,parents=True)
# Forward +X, up +Y, right +Z. Coordinates normalized to measured height.
config={
 'ironclad':(15,.526,.287,.081,.071,.122,.795,.642,.535,.131,.232,.288,-.012,-.024,.032,-.009,-.018,-.016),
 'neon':(16,.51,.282,.077,.056,.084,.765,.609,.485,.091,.107,.124,-.018,-.009,.034,-.026,-.008,-.026),
 'shadow':(17,.52,.296,.073,.061,.112,.783,.63,.535,.112,.16,.162,-.008,-.023,.041,-.014,.008,-.018),
 'inventor':(18,.521,.293,.078,.052,.076,.773,.768,.764,.108,.273,.402,.001,-.01,-.001,.008,.021,-.006),
 'sombrero':(4,.511,.28,.069,.058,.075,.78,.615,.515,.111,.14,.15,-.026,-.011,.008,-.015,.003,-.019),
 'viajera':(5,.531,.294,.071,.057,.084,.797,.626,.512,.084,.109,.124,-.022,-.029,-.011,-.008,-.005,-.023),
 'cy7x':(2,.515,.331,.085,.052,.082,.789,.662,.526,.107,.147,.168,-.015,-.046,-.002,-.008,.002,-.018),
 'centinela':(11,.552,.31,.089,.064,.094,.792,.657,.516,.108,.151,.182,-.038,-.04,.004,.006,.008,-.042),
 'n7':(1,.551,.329,.091,.044,.038,.798,.644,.506,.083,.102,.113,-.031,-.043,-.009,-.006,.012,-.01)
}
def smooth(x):
 x=np.clip(x,0,1);return x*x*(3-2*x)
def convert(name):
 i,H,K,A,Z,F,S,E,W,U,V,B,ux,vx,bx,hx,kx,ax=config[name]
 raw=(original/(name+'.glb')).read_bytes()
 size=struct.unpack_from('<I',raw,12)[0];g=json.loads(raw[20:20+size]);buf=bytearray(raw[28+size:])
 # Only the suffix after the original mesh and image data changes in stage 11.
 if g.get('skins'):
  if not g['asset']['generator'].endswith(('Etapa 11','Etapa 14.1')):raise ValueError('Esqueleto desconocido')
  start=g['skins'][0]['inverseBindMatrices']
  view=g['accessors'][start]['bufferView']
  del buf[g['bufferViews'][view]['byteOffset']:]
  del g['accessors'][start:],g['bufferViews'][view:],g['nodes'][3:]
  for scene in g['scenes']:scene['nodes'].remove(3)
 if len(g['nodes'])!=3 or len(g['meshes'])!=3:raise ValueError('Se esperaban tres niveles de detalle')
 def read(index):
  a=g['accessors'][index];v=g['bufferViews'][a['bufferView']]
  return np.frombuffer(buf[v['byteOffset']:v['byteOffset']+v['byteLength']],'<f4' if a['componentType']==5126 else '<u2').copy().reshape(a['count'],-1)
 def store(data,typ='VEC4',kind=5126,target=None):
  arr=np.asarray(data,dtype='<f4' if kind==5126 else 'u1')
  assert np.isfinite(arr).all()
  bv={'buffer':0,'byteOffset':len(buf),'byteLength':arr.nbytes}
  if target:bv['target']=target
  buf.extend(arr.tobytes());buf.extend(b'\0'*(-len(buf)%4));g['bufferViews'].append(bv)
  a=dict(bufferView=len(g['bufferViews'])-1,componentType=kind,count=len(arr),type=typ)
  if typ=='SCALAR':a.update(min=[float(arr.min())],max=[float(arr.max())])
  g['accessors'].append(a);return len(g['accessors'])-1
 height=float(read(0)[:,1].max())
 bones=[];parents=[];points=[]
 def bone(tag,par,x,y,z=0):
  bones.append(tag);parents.append(bones.index(par) if par else -1);points.append(np.array([x,y,z]))
 bone('Hips',None,hx,H);bone('Spine','Hips',hx,.609);bone('Chest','Spine',ux,.725);bone('Head','Chest',ux,.844)
 for side,q in [('Right',1),('Left',-1)]:
  # Offset the resting leg planes on the asymmetric figures.
  hip=[hx,H,Z*q];knee=[kx,K,(Z+F)*q*.5];ankle=[ax,A,F*q]
  shoulder=[ux,S,U*q];elbow=[vx,E,V*q];hand=[bx,W,B*q]
  if i==16:
   hip=[hx,H,.022+q*.053];knee=[-.017-.018*q,K,.094*q];ankle=[-.025-.007*q,A,-.007+.084*q]
   shoulder=[-.014,S,.032+U*q];elbow=[-.008,E,.035+V*q];hand=[.035,W,.034+B*q]
  if i==1:
   hip=[-.012-.023*q,H,.041*q];knee=[.022-.053*q,K,.014*q-.012];ankle=[-.011-.059*q,A,.007*q-.034]
   shoulder=[-.032-.021*q,S,.086*q-.011];elbow=[-.029-.038*q,E,.094*q-.01];hand=[.014-.026*q,W,.111*q-.004]
  if i==5:
   hip[2]+=.009;knee[2]+=.006;ankle[2]-=.009
   ankle[0]=-.022-.02*q;knee[0]=-.012-.013*q
   elbow[0]=-.007-.015*q;hand[0]=.012-.022*q
  bone(side+'Thigh','Hips',*hip);bone(side+'Shin',side+'Thigh',*knee);bone(side+'Foot',side+'Shin',*ankle)
  bone(side+'Arm','Chest',*shoulder);bone(side+'Forearm',side+'Arm',*elbow);bone(side+'Hand',side+'Forearm',*hand)
 P=np.array(points);N=len(P);inv=np.tile(np.eye(4),(N,1,1));inv[:,3,:3]=-P*height
 for j,tag in enumerate(bones):
  node=dict(name=tag,translation=((P[j]-(P[parents[j]] if j else 0))*height).tolist())
  children=[k+3 for k,p in enumerate(parents) if p==j]
  if children:node.update(children=children)
  g['nodes'].append(node)
 g['skins']=[dict(name=name+'Rig',joints=list(range(3,N+3)),skeleton=3,inverseBindMatrices=store(inv,'MAT4'))]
 g['animations']=[]
 def weights(v,tri):
  vs,idx=np.unique(v,axis=0,return_inverse=True);idx=idx.flatten()
  x,y,z=vs.T
  # Segment limbs, then diffuse over the connected surface, including UV seams.
  w=np.zeros((len(vs),N))
  leg=smooth((H+.036-y)/.093)
  if i==1:leg*=smooth((.569-y)/.122)
  chest=smooth((y-.634)/.105);spine=smooth((y-H+.008)/.096)
  head=smooth((y-.824)/.045)
  w[:,0]=(1-leg)*(1-spine);w[:,1]=(1-leg)*spine*(1-chest)
  w[:,2]=chest*(1-head);w[:,3]=head
  for k,sign in [(4,1),(10,-1)]:
   if i==1:
    ratio=np.interp(y,[.12,.28,.37,.448,.535],[0,.10,.24,.7,1])
    split=ratio*(z+.008)-(1-ratio)*(x-np.interp(y,[.12,.30,.39,.46],[-.016,.011,.018,0]))
   elif i==16:split=z-np.interp(y,[.25,.36,.5],[0,.011,.021])
   else:split=z
   fraction=smooth(.5+sign*split/(.018 if i!=1 else .027))
   lower=smooth((K+.036-y)/.078);foot=smooth((A+.029-y)/.055)
   w[:,k]=leg*fraction*(1-lower);w[:,k+1]=leg*fraction*lower*(1-foot);w[:,k+2]=leg*fraction*foot
  for k,sign in [(7,1),(13,-1)]:
   cut=np.interp(y,[.43,.50,.565,E,.719,S,.835],{
    15:[.21,.202,.194,.16,.14,.115,.115],
    16:[.111,.103,.093,.075,.07,.069,.075],
    17:[.146,.131,.129,.12,.095,.083,.085],
    18:[.19,.19,.19,.14,.12,.095,.105],
    1:[.092,.091,.077,.071,.073,.078,.083],
    2:[.131,.131,.119,.105,.094,.085,.092],
    4:[.124,.119,.106,.099,.09,.087,.091],
    5:[.109,.108,.097,.084,.076,.075,.088],
    11:[.138,.155,.143,.119,.094,.085,.09]}[i])
   if i==1:cut+=(-.008*sign)
   if i==5:cut+=.007*sign
   if i==16:cut+=.035*sign
   arm=smooth(.5+(z*sign-cut)/.013)*smooth((y-.363)/.014)*smooth((S+.061-y)/.074)
   if i==16:
    arm*=smooth((y-.388)/.052)
    if sign==1:arm*=np.maximum(smooth((y-.536)/.045),smooth((x-.021)/.034))
    else:arm*=np.maximum(smooth((y-.495)/.075),smooth((x+.011)/.034))
   if i==18:
    lateral=z*sign
    arm=smooth((lateral-.082)/.069)*smooth((y-.669)/.057)*smooth((.875-y)/.058)
   if i==1:arm*=1-smooth((y-.561)/.058)*smooth((-x-.082)/.02)*(sign>0)
   w*=(1-arm[:,None])
   fore=smooth((E+.033-y)/.069);hand=smooth((W+.025-y)/.047)
   if i==18:
    fore=smooth((lateral-V+.033)/.066);hand=smooth((lateral-B+.019)/.038)
   w[:,k]=arm*(1-fore);w[:,k+1]=arm*fore*(1-hand);w[:,k+2]=arm*hand
  if i==16:
   bag=smooth((z-.095)/.026)*smooth((y-.29)/.05)*smooth((.585-y)/.05)*smooth((.056-x)/.04)
   w*=1-bag[:,None];w[:,0]+=.9*bag;w[:,4]+=.1*bag
  if i==18:
   # Coat panels follow the corresponding thigh with a softer central seam.
   skirt=np.maximum(smooth((abs(z)-.105)/.04),smooth((-.05-x)/.034))*smooth((.489-y)/.085)*smooth((y-.135)/.033)
   w*=1-skirt[:,None]
   w[:,0]+=.43*skirt
   right=smooth((z+.042)/.084)
   w[:,4]+=.57*skirt*right;w[:,10]+=.57*skirt*(1-right)
  f=idx[tri].reshape(-1,3)
  a=f.flatten();b=np.roll(f,1,1).flatten();vals=1/np.maximum(.008,np.linalg.norm(vs[a]-vs[b],axis=1))
  mat=coo_matrix((vals,(a,b)),shape=(len(vs),)*2).tocsr();mat+=mat.T
  mat=diags(1/np.maximum(1,mat.sum(1).A1))@mat
  ref=w
  for _ in range(7):w=ref*.16+.84*(mat@w)
  return w[idx]
 for lod,m in enumerate(g['meshes']):
  g['nodes'][lod]['skin']=0;g['scenes'][lod]['nodes'].append(3)
  prim=m['primitives'][0];attr=prim['attributes'];v=read(attr['POSITION'])/height;f=read(prim['indices'])
  if lod==0:
   w=weights(v,f);near=cKDTree(v);baseline=w;v0=v
  else:
   dd,ids=near.query(v,k=5);coeff=1/(dd+.001)**2
   w=(coeff[:,:,None]*baseline[ids]).sum(1)/coeff.sum(1)[:,None]
  j=np.argsort(-w,axis=1)[:,:4];w=np.take_along_axis(w,j,axis=1);w/=w.sum(1)[:,None]
  if not lod:j0,w0=j,w
  attr['JOINTS_0']=store(j,kind=5121,target=34962);attr['WEIGHTS_0']=store(w,target=34962)
 def pose(u,mode):
  walking=mode=='Walk';turn=mode=='Pivot';t=u*2*pi;drive=1 if walking else 0
  stride=.159 if i!=1 else .125
  swing=sin(t);roll=cos(t)
  rot=np.zeros((N,3))
  bob=-(.013+.019*swing**2)*drive
  shift=.012*roll if walking else .004*sin(t)
  pos=P[0]+[0,bob,shift]
  rot[1]=[.021*roll*drive,.061*swing*drive+.027*sin(t),.037*drive]
  rot[2]=[.015*sin(t),.05*swing*drive-.12*sin(t/2)**2*turn,.009*sin(t+.3)]
  rot[3]=[-.016*roll*drive,-.085*swing*drive+(.125 if not walking else .012)*sin(t)-.21*sin(t/2)**2*turn,-.026*drive+.022*cos(t)]
  if i==16:rot[3,1]-=.66
  for k,q in [(4,1),(10,-1)]:
   alpha=t+(pi if q<0 else 0)
   # Stance follows the ground linearly; the swing curves back under the pelvis.
   w=(u+(.5 if q<0 else 0)+.25)%1
   h=max(0,(w-.5)*2)
   lift=.071*sin(pi*h)**1.65
   forward=stride*((1-4*w) if w<=.5 else (-1-h*2+12*h*h-8*h**3))
   if turn:lift=.031*sin(pi*h)**2;forward=.013*sin(alpha)
   if mode=='Idle':lift=forward=0
   X,Y,Z0=P[k];knee=P[k+1];ank=P[k+2]
   l1=np.linalg.norm(knee-P[k]);l2=np.linalg.norm(ank-knee)
   dx=forward if walking else ank[0]-X+forward
   spread={15:.072,16:.059,17:.058,18:.054,1:.032}.get(i,.041)
   dz=(q*spread+(.014 if i==16 else 0)-Z0-shift) if walking else ank[2]-Z0-shift
   dy=Y+bob-A-lift
   if i==1 and walking:dy-=.001
   length=min(l1+l2-1e-6,hypot(dx,dy,dz))
   base=atan2(dx,dy);ad=acos(np.clip((length**2+l1*l1-l2*l2)/(2*length*l1),-1,1));bd=acos(np.clip((length**2+l2*l2-l1*l1)/(2*length*l2),-1,1))
   a=knee-P[k];b=ank-knee
   if walking or turn:
    for index,bone,ang in [(k,a,base+ad),(k+1,b,base-bd)]:
     rot[index]=[-atan2(dz,dy)+atan2(bone[2],-bone[1]),0,ang-atan2(bone[0],-bone[1])]
    rot[k+1]-=rot[k]
    rot[k+2]=-(rot[k]+rot[k+1])
    rot[k+2,2]+=(.03*sin(alpha)-.29*sin(pi*h)**2) if walking else 0
   else:
    rot[k,0]=shift/(H-A);rot[k+2,0]=-rot[k,0]
   if i==16 and q<0:rot[k+2,1]-=1.13
   sw=sin(alpha-.15)
   power=1 if walking else .27 if turn else .045
   rot[k+3]=[-q*(.051*drive+.014),0,.32*sw*power-.04*drive]
   rot[k+4,2]=(.13+.106*sw)*power
   rot[k+5,2]=.036*sw*power
  rotations=Rotation.from_euler('XYZ',rot)
  # Relax the A and T poses before adding the counter-swing in the sagittal plane.
  for k,q in [(7,1),(13,-1)]:
   if i==16:
    rotations[k]=Rotation.from_rotvec([-.059*q,0,rot[k,2]*.59])
    rotations[k+1]=Rotation.from_rotvec([0,0,rot[k+1,2]*.6])
   if i in (15,17,18):
    rx={15:.407,17:.048,18:1.35}[i]
    rotations[k]=Rotation.from_rotvec([0,0,rot[k,2]])*Rotation.from_rotvec([q*rx,0,0])
    rotations[k+1]=Rotation.from_rotvec([0,0,rot[k+1,2]])*Rotation.from_rotvec([q*{15:-.068,17:-.09,18:.165}[i],0,0])
  if i==16 and walking:
   # Correct the angled left sole using the lowest skinned vertices.
   sole=v0[:,1]<.085
   M=rotations.as_matrix();world=np.zeros((N,3));world[0]=pos
   for j in range(1,N):
    parent=parents[j];M[j]=M[parent]@M[j];world[j]=world[parent]+M[parent]@(P[j]-P[parent])
   joint=j0[sole]
   footY=np.einsum('nkj,nkj->nk',M[joint][:,:,1],v0[sole,None,:]-P[joint])+world[joint][:,:,1]
   pos[1]-=(footY*w0[sole]).sum(1).min()
  return pos,rotations
 for mode,duration in [('Walk',1.0),('Idle',4.2),('Pivot',1.1)]:
  anim=dict(name=mode,samplers=[],channels=[]);n=33
  frames=[pose(u,mode) for u in np.linspace(0,1,n)]
  time=store(np.linspace(0,duration,n),'SCALAR')
  def add(j,path,vs):
   index=len(anim['samplers'])
   anim['samplers'].append(dict(input=time,output=store(vs,'VEC3' if path=='translation' else 'VEC4'),interpolation='LINEAR'))
   anim['channels'].append(dict(sampler=index,target=dict(node=3+j,path=path)))
  add(0,'translation',np.array([p for p,r in frames])*height)
  for j in range(1,N):add(j,'rotation',[r[j].as_quat() for p,r in frames])
  g['animations'].append(anim)
 def sample(u):
  p,R=pose(u,'Walk');m=R.as_matrix();positions=np.zeros((N,3));positions[0]=p
  for j in range(1,N):
   parent=parents[j];m[j]=m[parent]@m[j];positions[j]=positions[parent]+m[parent]@(P[j]-P[parent])
  res=(np.einsum('nkij,nkj->nki',m[j0],v0[:,None,:]-P[j0])+positions[j0])
  return (res*w0[:,:,None]).sum(1)
 print(name,'ground',np.round([sample(t)[:,1].min()*height for t in np.arange(0,.99,.125)],3))
 g['asset']['generator']='Montevideo 2127 · Etapa 14.1' if i>=15 else 'Montevideo 2127 · Etapa 11'
 g['asset']['extras']={'stride':(.5 if i==1 else .636)*height}
 g['buffers'][0]['byteLength']=len(buf)
 meta=json.dumps(g,separators=(',',':')).encode();meta+=b' '*(-len(meta)%4)
 data=struct.pack('<I4s',len(meta),b'JSON')+meta+struct.pack('<I4s',len(buf),b'BIN\0')+buf
 (root/(name+'.glb')).write_bytes(struct.pack('<4sII',b'glTF',2,len(data)+12)+data)
for name in config:
 if (original/(name+'.glb')).is_file():convert(name)
