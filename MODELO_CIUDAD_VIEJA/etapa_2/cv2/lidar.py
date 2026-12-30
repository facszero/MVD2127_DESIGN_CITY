import numpy as np, glob, laspy, scipy.ndimage as nd,rasterio as rio
E,N,H=573203.4459015274,6137040.063471816,21.135345458984375
top=np.zeros((4000,5200),np.float32)
ground=np.zeros((1000,1300),np.float64); count=np.zeros_like(ground)
veg=np.zeros_like(ground,dtype=np.float32)
for f in sorted(glob.glob('cv1/*.laz')+glob.glob('raw/O*.laz')):
 print(f,flush=True)
 with laspy.open(f) as reader:
  for a in reader.chunk_iterator(450000):
   i=((N+1100-np.asarray(a.y))*2).astype(int);j=((np.asarray(a.x)-E+2350)*2).astype(int)
   ok=(i>=0)&(i<4000)&(j>=0)&(j<5200)
   if not ok.any():continue
   i=i[ok];j=j[ok];z=np.asarray(a.z)[ok];c=np.array(a.classification)[ok]
   m=(c==6)&(z>1)&(z<175)
   np.maximum.at(top,(i[m],j[m]),z[m])
   m=(c==2)&(z>.3)&(z<40)
   np.add.at(ground,(i[m]//4,j[m]//4),z[m]);np.add.at(count,(i[m]//4,j[m]//4),1)
   m=(c>=4)&(c<=5)
   np.maximum.at(veg,(i[m]//4,j[m]//4),z[m])
np.save('cv2/top',top);np.save('cv2/veg',veg)
with rio.open('cv1/t.vrt') as f:
 data=f.read(1)
 x,z=np.meshgrid(np.arange(-2349,251,2)+E,N-np.arange(-1099,901,2))
 dt=nd.map_coordinates(data,[(f.bounds.top-z)-.5,(x-f.bounds.left)-.5],order=1,mode='constant',cval=-999)
use=(count>=3);mean=ground/np.maximum(1,count)
med=nd.median_filter(np.where(use,mean,np.clip(dt,1.3,29)),3)
ok=(dt>.2)&(dt<34)
t=np.where(ok,dt,np.where(use,mean,1.8))
t=np.where(use&(abs(mean-med)<.65)&(abs(mean-t)<1.2),.65*t+.35*mean,t)
t=np.where((abs(t-nd.median_filter(t,3))>1.3),nd.median_filter(t,3),t)
t=nd.gaussian_filter(t,.85)
np.save('cv2/t',t-H)
print(t.min(),t.max())
