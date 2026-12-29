// node INTEGRACION_MAPAS/lamina.mjs > /tmp/lamina.svg
import {readFileSync as read} from 'node:fs'
const archivo=p=>read(new URL('../'+p,import.meta.url))
const {orig,puntos}=JSON.parse(archivo('MODELO_CIUDAD_VIEJA/referencia.json'))
const [res,,,dy,E,N]=archivo('MODELO_CENTRO/base_urbana/ortofoto.jgw').toString().trim().split(/\s+/).map(Number)
const jpg=archivo('MODELO_CENTRO/base_urbana/ortofoto.jpg').toString('base64')
const ox=E-orig.este_m-res/2,oz=orig.norte_m-N+dy/2
const x0=-393.4459,z0=-510,k=1.1,px=x=>50+(x-x0)*k,pz=z=>184+(z-z0)*k
const navy='#102e3a',muted='#44616a',green='#00776f',gold='#ad4a10',light='#f5f6f0'
const num=(n,i=2)=>n.toFixed(i).replace('.',',').replace('-','−')
let svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1240" height="1030" font-family="DejaVu Sans"><defs><clipPath id="map"><rect x="50" y="184" width="480" height="702" rx="10"/></clipPath></defs>'
const rect=(x,y,w,h,c,r=0)=>svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
function txt(x,y,t,s=18,c=navy,b=400,a='start'){
  svg+='<text x="'+x+'" y="'+y+'" font-size="'+s+'" fill="'+c+'" font-weight="'+b+'" text-anchor="'+a+'">'+t+'</text>'
}
rect(0,0,1240,1030,light)
txt(50,48,'MONTEVIDEO 2127     /     CIUDAD VIEJA     ·     ETAPA 0',17,green,700)
txt(48,106,'Seis referencias para unir los mapas',44,navy,700)
txt(50,148,'Altura del terreno del Centro en PC y móvil, medida en los mismos puntos de cada calle.',22,muted)
svg+='<g clip-path="url(#map)"><image x="'+px(ox)+'" y="'+pz(oz)+'" width="'+4160*res*k+'" height="'+2680*res*k+'" xlink:href="data:image/jpeg;base64,'+jpg+'"/><rect x="50" y="184" width="480" height="702" fill="#001726" opacity=".23"/></g>'
rect(67,200,50,43,navy,6);txt(92,229,'↑ N',17,'white',700,'middle')
rect(389,824,123,48,navy,5);rect(396,859,110,3,'white');txt(451,848,'100 m',16,'white',700,'middle')
txt(568,210,'EJE VIAL',15,muted,700)
txt(913,210,'PC · m',15,muted,700,'end')
txt(1048,210,'MÓVIL · m',15,muted,700,'end')
txt(1187,210,'DIF. · cm',15,muted,700,'end')
for(const [i,p] of puntos.entries()){
  const x=px(p.x),y=pz(p.z),r=260+79*i,c=p.diferencia_cm>5?gold:green
  svg+='<circle cx="'+x+'" cy="'+y+'" r="18" fill="'+c+'" stroke="white" stroke-width="3"/>'
  txt(x,y+6,i+1,18,'white',700,'middle')
  rect(568,r-34,619,1,'#ccd7d2')
  rect(568,r-15,31,31,c,16)
  txt(583.5,r+6,i+1,16,'white',700,'middle')
  txt(614,r+7,p.nombre,21,navy,700)
  txt(913,r+7,num(p.pc_m,3),19,navy,400,'end')
  txt(1048,r+7,num(p.movil_m,3),19,navy,400,'end')
  txt(1187,r+7,num(p.diferencia_cm),22,c,700,'end')
  rect(614,r+21,573,4,'#d9e2df',2);rect(614,r+21,p.diferencia_cm*25,4,c,2)
}
rect(568,715,619,171,navy,10)
txt(590,752,'PRUEBA OBLIGATORIA  /  PENDIENTE',18,'#8ce0cb',700)
txt(590,790,'En cuatro puntos, simplificar el relieve cambia',20,'white')
txt(590,818,'la altura más de 5 cm. Falta medir la unión con',20,'white')
txt(590,846,'Ciudad Vieja cuando exista su terreno.',20,'white')
txt(50,927,'Los puntos indican extremos de ejes del Centro. El borde definitivo se trazará por manzanas.',19,navy,700)
txt(50,962,'Alturas relativas a la cota 21,135 m. Diferencias absolutas calculadas antes del redondeo.',17,muted)
txt(50,992,'Ortofoto IDE Uruguay 2017–2018  ·  Ejes IM  ·  EPSG 32721  ·  MODELO CENTRO v1.0.0',17,muted)
console.log(svg+'</svg>')
