// Local shopfronts. Coordinates in this file are pixels in a shared texture.
export const shops=[
 ['EL ANDÉN','CAFÉ   •   BAR   /   DESDE 1986','#782e29','#ffe6a0','bar'],
 ['SURCO','DISCOS   +   CASSETTES','#202934','#ff8a4e','records'],
 ['LIBERTADOR','FARMACIA   24 H','#086354','#adffd4','pharmacy'],
 ['LA ESPIGA','PANADERÍA   •   CONFITERÍA','#a55127','#fff0c1','bread'],
 ['NORTE','GARAJE   /   ACCESO','#293745','#ffb947','garage'],
 ['RÍO DE TINTA','LIBRERÍA   •   USADOS','#224750','#fff0c5','books'],
 ['ÓPTICA LUZ','CRISTALES   /   TALLER','#364365','#9cf9ff','optics'],
 ['FÉNIX','REPUESTOS   /   MOTORES','#812d20','#ffdfb6','shut'],
 ['PLAZA','KIOSCO    •    PRENSA','#176775','#fff187','news'],
 ['ONDA 91','AUDIO   /   VIDEO','#191c37','#ff7fbd','records'],
 ['LA PROA','PIZZERÍA   •   BAR','#195447','#fff0ca','bar'],
 ['ALTAMAR','HOSPEDAJE','#232937','#e9c292','hotel'],
 ['AERO 7','SERVICIO   DE   VUELO','#18304b','#74faff','garage'],
 ['MERCADO 18','ALMACÉN   •   FIAMBRERÍA','#834632','#fae0b9','news'],
 ['DEL CENTRO','TALLER   DE   RELOJERÍA','#263e3e','#ffcf80','shut'],
 ['BRUMA','CAFÉ   /   TOSTADERO','#312b29','#ffd1aa','bar'],
 ['LA FAROLA','PANES   •   MASAS','#41575b','#ffe5a1','bread'],
 ['PUERTO','RADIO   •   ELECTRÓNICA','#762841','#ffd6dd','records'],
 ['ESQUINA','DIARIOS   Y   REVISTAS','#194973','#c3f9ff','news'],
 ['PORTERÍA','EDIFICIO   /   LIBERTADOR','#363531','#f0d7ad','hotel'],
 ['DOS ORILLAS','LIBROS   /   MAPAS','#28473c','#f9d998','books'],
 ['EL FAROL','CAFÉ    •    BILLARES','#572d27','#f7dc9a','bar'],
 ['FLUJO','ENERGÍA   /   CARGA','#124447','#7cfff3','power'],
 ['PÍXEL','INFORMÁTICA  •  24 H','#2a2848','#b6a1ff','power'],
 ['MARGEN','PAPELERÍA    •    IMPRENTA','#703452','#ffe5bc','books'],
 ['LA AGUADA','BIZCOCHOS   •   CAFÉ','#62392c','#ffc872','bread'],
 ['SANTA RITA','FARMACIA   DE   TURNO','#006769','#c0ffda','pharmacy'],
 ['LA BÓVEDA','CINE CLUB    /    VIDEO','#1f3441','#fbc259','records'],
 ['VÍA ÓPTICA','LABORATORIO   DIGITAL','#214768','#9ddcf8','optics'],
 ['DÁRSENA','ESTACIONAMIENTO','#30343b','#ffb944','garage'],
 ['SOLARIS','TALLER   DE   DRONES','#20313b','#bfe75e','power'],
 ['LOS TILOS','FLORERÍA   /   VIVERO','#355544','#ffcda8','flowers'],
 ['ARTIGAS','ALMACÉN   DE   RAMOS','#73533a','#ffefc3','news'],
 ['SINTONÍA','AUDIO   •   HI-FI','#503854','#ffbded','records'],
 ['MÉDANOS','PENSIÓN   FAMILIAR','#40434b','#ffd7a9','hotel'],
 ['TALLER 09','BOBINADOS  /  MOTORES','#394047','#ffa173','shut'],
 ['ORBITAL','TERMINAL DE DATOS','#203c66','#90fcee','power'],
 ['LUCERO','FLORES  •  REGALOS','#6e3338','#ffe0b2','flowers'],
 ['PUNTO SUR','CAFÉ   AL   PASO','#251e28','#fe9274','bar'],
 ['MICRÓN','LENTES  /  SENSORES','#23353d','#92f6fc','optics'],
 ['EL PUENTE','ROTISERÍA   •   MINUTAS','#614327','#ffebbf','bread'],
 ['NÁCAR','FERRETERÍA  /  HOGAR','#473229','#ffbd71','news']
]
export function shopSheet(night){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=2048
 const c=canvas.getContext('2d')
 let seed=14127
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function line(x,y,u,v,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function disk(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function grad(x,y,u,v,a,b){const g=c.createLinearGradient(x,y,u,v);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 function label(s,x,y,size,color,w,font='sans-serif',weight=800){
  c.textBaseline='middle';c.textAlign='center';c.fillStyle=color;c.font=weight+' '+size+'px '+font;c.fillText(s,x,y,w)
 }
 function section(x,y,w,h){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
 }
 function glow(color,amount){c.shadowBlur=night?amount:0;c.shadowColor=color}
 const ink='#111c25',brass='#d6a562',paper='#ffecc5'
 const covers=['#ac5144','#184457','#f5d699','#e0b58b','#287882','#c0bdb2','#303145','#e99450']
 function poster(x,y,w,h,j){
  rect(x,y,w,h,covers[j%8]);disk(x+w*.5,y+h*.38,w*.27,covers[(j+3)%8])
  rect(x+w*.13,y+h*.76,w*.72,h*.07,paper);rect(x+w*.13,y+h*.87,w*.49,h*.035,paper)
 }
 for(let i=0;i<shops.length;i++){
  const [name,copy,bg,fg,kind]=shops[i],cold=['pharmacy','optics','records','garage'].includes(kind)
  section(i%6*340,Math.floor(i/6)*204,340,204);c.scale(340/512,204/288)
  const shut=kind==='shut'||kind==='garage',lit=!shut&&(!night||![5,6,16,18,24,31,39].includes(i))
  const light=lit?(cold?'#c6faff':'#ffdf9c'):'#526171'
  // Sign band and a small bespoke emblem at the left.
  rect(0,0,512,288,bg)
  rect(6,5,500,2,fg);rect(6,73,500,2,fg)
  glow(fg,night&&lit?10:0)
  if(kind==='pharmacy'){rect(19,31,47,15,fg);rect(35,15,15,47,fg)}
  else if(kind==='optics'){for(let x of [29,56]){disk(x,38,13,fg);disk(x,38,10,bg)}line(40,37,45,37,fg,3)}
  else if(kind==='bar'){
   rect(20,30,35,22,fg);disk(56,40,9,fg);disk(56,40,6,bg);rect(16,55,50,3,fg)
   for(let k=0;k<3;k++)line(25+k*9,26,29+k*9,16,fg,2)
  }else if(kind==='books'){for(let k=0;k<4;k++)rect(19+k*12,18+k%2*5,9,38-k%2*5,fg)}
  else if(kind==='records'){disk(42,39,24,fg);disk(42,39,19,bg);disk(42,39,7,fg)}
  else label(name[0],42,43,51,fg,56,'serif')
  label(name,285,33,43,fg,397,cold||shut?'sans-serif':'serif')
  c.shadowBlur=0;label(copy,284,61,13,fg,385,'monospace',600)
  // Perspective lines, back wall, stock and a foreground counter, behind glass.
  section(0,80,512,208)
  rect(0,0,512,208,grad(0,0,0,208,lit?(cold?'#487489':'#79513a'):ink,ink))
  rect(64,28,374,129,lit?(cold?'#72989e':'#a36940'):'#384458')
  for(let k=0;k<10;k++){
   line(k*63-50,0,256+(k*63-306)*.62,29,'#141f2877',2)
   line(k*130-310,208,256+(k*130-566)*.3,148,'#ffa96140',2)
  }
  if(kind==='bar'||kind==='hotel'){
   for(let j=0;j<3;j++){
    rect(71,52+j*28,159,3,ink)
    for(let k=0;k<14;k++){
     const x=73+k*11,y=51+j*28
     rect(x+2,y-19,3,8,'#344537');rect(x,y-14,7,14,k%3?'#2f3527':'#5e261b');rect(x,y-10,7,5,k%2?brass:paper)
    }
   }
   rect(241,33,116,75,brass);rect(245,37,108,67,'#192e2d')
   label(kind==='hotel'?'RECEPCIÓN':'MENÚ',299,52,14,paper,95,'serif')
   for(let k=0;k<4;k++)rect(261,66+7*k,45+rnd()*36,2,'#ffddae88')
   rect(25,121,312,54,'#482719');rect(21,116,321,6,brass)
   for(let k=0;k<3;k++){
    const x=65+k*108
    rect(x,150,5,44,ink);rect(x-18,147,41,7,'#9e4934');rect(x-14,192,34,3,ink)
   }
   for(const x of [54,175,300,435]){
    line(x,0,x,41,ink,2);glow(light,18);disk(x,42,10,light);c.shadowBlur=0
    rect(x-15,31,30,10,ink)
   }
  }else if(kind==='flowers'){
   for(let row=0;row<2;row++){
    const y=91+row*85
    rect(15,y,470,10,'#492923')
    for(let k=0;k<7;k++){
     const x=k*66+47
     rect(x-16,y-25,32,25,k%2?'#b36036':'#e0ba84')
     for(let n=0;n<19;n++)disk(x+rnd()*46-23,y-30-rnd()*30,10+rnd()*4,n%2?'#466831':'#253f2c')
     for(let n=0;n<11;n++)disk(x+rnd()*38-19,y-49-rnd()*23,4+rnd()*1.5,['#ea8369',paper,'#efb536'][k%3])
    }
   }
  }else if(kind==='power'){
   for(let j=0;j<3;j++){
    const x=23+156*j
    rect(x,31,136,134,'#091622')
    rect(x+5,35,126,93,'#123649')
    for(let m=0;m<9;m++)rect(x+12,78+5*m,20+rnd()*89,2,m%4?fg:'#6d7787')
    glow(fg,9);label(['◈','◉','✦'][j]+'  0'+(j+1),x+66,56,22,fg,111,'monospace')
    rect(x+8,140,118,5,fg);c.shadowBlur=0
   }
   rect(0,165,512,6,brass)
  }else if(!shut){
   for(let k=0;k<4;k++){
    const y=59+k*30
    rect(34,y-27,417,30,'#161d25aa');rect(34,y,417,4,ink)
    for(let x=38;x<437;){
     let j=Math.floor(rnd()*8),w=kind==='books'?5+rnd()*9:kind==='bread'?34:kind==='optics'?49:26
     if(kind==='bread'){
      c.fillStyle=k%2?'#eda958':'#cc7730';c.beginPath();c.ellipse(x+15,y-9,15,8,.04,0,7);c.fill()
      for(let m=0;m<3;m++)line(x+7+m*6,y-10,x+11+m*6,y-15,paper,2)
     }else if(kind==='optics'){
      for(let q of [10,24]){disk(x+q,y-11,7,ink);disk(x+q,y-11,5,'#a0c1cb')}
     }else if(kind==='books'||kind==='pharmacy'){
      const h=kind==='books'?13+rnd()*14:20
      rect(x,y-h,w,h,kind==='books'?covers[j]:paper);rect(x,y-h+4,w,4,kind==='books'?paper:bg)
     }else poster(x,y-26,24,25,j)
     x+=w+2
    }
   }
   for(let k=0;k<3;k++){glow(light,14);rect(22+k*172,13,115,4,light);c.shadowBlur=0}
   rect(5,161,327,44,cold?'#304454':'#73533a');rect(5,158,330,5,light)
   if(kind==='records'){disk(181,122,47,ink);disk(181,122,16,fg);disk(181,122,3,ink)}
   if(kind==='pharmacy'){glow(fg,14);rect(61,81,63,21,fg);rect(82,60,21,63,fg);c.shadowBlur=0}
  }
  if(shut){
   for(let y=0;y<210;y+=7)rect(0,y,512,7,grad(0,y,0,y+7,'#849293','#394651'))
   if(kind==='garage'){
    for(let j=0;j<6;j++){rect(20+j*83,35,60,29,ink);rect(23+j*83,38,54,23,'#29404a')}
    disk(251,123,37,'#c32d29');disk(251,123,31,'#e7e3ce');label('E',251,124,44,ink,44)
    line(226,147,277,99,'#c32d29',6)
    for(let x=0;x<512;x+=38)line(x,208,x+16,190,'#f5be63',14)
   }else{
    c.save();c.translate(66,111);c.rotate(-.17);label('MVD',111,11,68,'#f3cf9055',225,'serif');c.restore()
    poster(398,72,40,61,i);poster(436,96,42,58,i+1)
   }
  }else{
   rect(0,0,512,208,night?'#16334425':'#17345055')
   for(const x of [-80,9,278,400]){
    line(x,208,x+102,0,night?'#d6faff0b':'#d6faff2b',44)
    line(x+30,208,x+132,0,'#d6faff1e',5)
   }
   rect(0,0,512,57,grad(0,0,0,57,'#050e1985','#050e1900'))
   for(let x of [0,162,330,482,504]){rect(x,0,9,208,ink);rect(x+1,0,1,208,'#99b8bf')}
   rect(0,28,512,6,ink);rect(0,199,512,9,ink)
   rect(349,87,4,48,brass);rect(385,65,65,21,bg)
   label(lit?'ABIERTO':'CERRADO',417,76,11,fg,61)
   rect(489,65,14,37,'#a7987c');for(let y=70;y<100;y+=6)rect(492,y,8,3,ink)
  }
  if(night&&!lit)rect(0,0,512,208,'#071225b3')
  c.restore();c.restore()
 }

 for(let i=0;i<8;i++){
  section(i*256,1440,256,240)
  const lit=night&&(i===2||i===5||i===7)
  rect(0,0,256,240,ink)
  rect(8,8,240,224,grad(0,0,0,230,lit?'#ffedac':night?'#233855':'#254457',lit?'#d78345':night?'#111725':'#658494'))
  if(i===6||i===4)for(let k=0;k<240;k+=17)rect(k+2,0,10,240,'#f1dfc23d')
  if(i%2){
   for(let x of [7,197])for(let j=0;j<5;j++)rect(x+j*11,0,12,233,grad(x+j*11,0,x+12+j*11,0,'#73675b96','#fff2d99c'))
  }
  for(let x of i===4?[74,182]:[124])rect(x,0,7,240,ink)
  if(i!==4)rect(5,55,245,6,ink)
  if(i===0||i===3||i===7)for(let y=5;y<(i===0?196:i===7?75:112);y+=9)
   rect(4,y,248,9,grad(0,y,0,y+9,night?'#4e5160':'#d5c8ad',night?'#191b2a':'#776858'))
  if(lit){
   rect(96,0,2,39,'#955d34');disk(97,44,9,paper)
   rect(40,202,110,32,'#724537');rect(60,186,40,25,'#633c2d')
  }
  rect(0,0,256,46,grad(0,0,0,46,'#02071198','#02071100'))
  c.restore()
 }
 // Rendered plaster, masonry, shutters, vents, brass panels and entrance doors.
 for(let i=0;i<8;i++){
  section(i*256,1680,256,200)
  rect(0,0,256,200,'#f6f3eb')
  if(i===1)for(let y=0;y<200;y+=20)for(let x=y%40?-32:0;x<256;x+=64)
   rect(x+1,y+1,62,18,rnd()<.4?'#d9c4b6':'#c9b19e')
  if(i===2){
   for(let y=0;y<200;y+=40)rect(0,y,256,2,'#b2a89f')
   rect(126,0,2,200,'#d9d1bf')
  }
  if(i===3){
   rect(0,0,256,200,'#c5c4b7');disk(99,100,85,'#45515a')
   for(let y=20;y<187;y+=7)rect(9,y,179,3,'#a8a99c')
   for(let y=34;y<155;y+=7)rect(198,y,44,4,'#70726c')
   rect(201,10,38,11,'#62636a')
  }
  if(i===4){
   rect(0,0,256,200,ink)
   for(let x=8;x<256;x+=16)rect(x,0,5,200,'#968776')
   for(let y=0;y<200;y+=40)rect(0,y,256,4,'#7a745d')
  }
  if(i===5){
   rect(0,0,256,200,'#182731')
   for(let x of [38,130]){
    rect(x,10,87,172,grad(0,10,0,182,night?'#feb75c':'#728d96','#192a31'))
    for(let k=0;k<5;k++)rect(x+5+k*18,0,3,183,'#292e2d')
    rect(x,44,87,6,ink);rect(x,138,87,5,ink)
   }
   for(let x of [109,139])rect(x,88,6,44,brass)
   rect(222,66,27,49,'#b19c76');for(let j=0;j<7;j++)rect(225,69+6*j,20,3,ink)
  }
  if(i===6){
   rect(0,0,256,200,'#37383a')
   for(let j=0;j<4;j++)poster(63*j,20+9*(j%2),62,122,j+3)
   label('CENTRO    /    2127',128,177,19,paper,234,'monospace')
  }
  if(i===7){
   rect(0,0,256,200,'#f0ebe4')
   for(let x=0;x<256;x+=32)rect(x,0,15,200,'#782828')
  }
  if(i===7){
   rect(0,0,256,200,'#d3c3a8')
   for(let j=0;j<52;j++){
    const x=rnd()*256,y=rnd()*200
    for(let k=0;k<6;k++)disk(x+rnd()*12,y+rnd()*10,rnd()*6,'#664d3a39')
   }
   for(const x of [36,154]){line(x,0,x+7,32,'#664d3a94',2);line(x+7,32,x+1,45,'#73513b94');line(x+1,45,x+14,57,'#73513b94')}
   rect(0,119,256,81,grad(0,119,0,200,'#37201800','#422e2264'))
  }
  if(i<3){
   for(let k=0;k<2300;k++)rect(rnd()*256,rnd()*200,1+rnd()*2,1+rnd()*3,'#624f3f18')
   for(let k=0;k<16;k++)rect(rnd()*256,0,1+rnd()*5,5+rnd()*60,'#5039210b')
   rect(0,0,256,45,grad(0,0,0,45,'#38271954','#30231600'))
  }
  c.restore()
 }
 // A row of blade signs. Draw their text upright even when the sign is narrow.
 for(let i=0;i<shops.length;i++){
  const [name,,bg,fg,kind]=shops[i]
  section(i*45,1880,45,168);c.scale(45/96,1)
  rect(0,0,96,168,bg);rect(6,5,84,158,fg);rect(9,8,78,152,bg)
  glow(fg,8)
  if(kind==='pharmacy'){rect(14,71,68,24,fg);rect(36,50,24,66,fg)}
  else{
   let s=({bar:'BAR',garage:'P',hotel:'HOTEL',news:'K',bread:'PAN',books:'LIBRO',records:'FM'})[kind]||name[0]
   for(let j=0;j<s.length;j++)label(s[j],48,86+(j-(s.length-1)/2)*(136/s.length),Math.min(80,136/s.length),fg,68)
  }
  c.restore()
 }
 rect(1920,1880,128,168,night?'#68768e':'#ffffff')
 rect(1984,1880,64,168,'#ffffff')
 if(night){
  rect(0,1680,1280,200,'#09183195');rect(1792,1680,256,200,'#0c173881')
 }
 return canvas
}
