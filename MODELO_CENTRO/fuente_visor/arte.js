// Atlas of original local campaigns. Each cell is 512 × 384, with a safe margin.
export function graphic(c,i) {
 const tau=Math.PI*2
 function ring(x,y,r,col,w=3){c.beginPath();c.arc(x,y,r,0,tau);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 function disc(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function poly(p,col){c.fillStyle=col;c.beginPath();p.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
 function type(str,x,y,h,ink,w=460){c.fillStyle=ink;c.font='900 '+h+'px Arial,sans-serif';c.fillText(str,x,y,w)}
 const dark='#0c1028',mint='#67fff1',salmon='#ff4164',gold='#ffc869',cream='#fff6d8',blue='#2865d9'
 c.save();c.beginPath();c.rect(0,0,512,384);c.clip()
 let g=c.createLinearGradient(0,0,0,384)
 const colors=[[blue,dark],['#992957',dark],['#0a623e','#011130'],['#170939','#9d265c'],['#138988',dark],['#4232af','#ea4059']]
 g.addColorStop(0,colors[i%6][0]);g.addColorStop(1,colors[i%6][1]);rect(0,0,512,384,g)
 const k=i%6
 if(k===0){
  let sun=c.createLinearGradient(0,0,0,243);sun.addColorStop(0,cream);sun.addColorStop(.51,gold);sun.addColorStop(1,salmon)
  disc(320,140,112,sun)
  for(let j=0;j<9;j++)rect(191,138+j*13,267,2+j*.64,'#642269')
  for(let j=0;j<38;j++){let h=30+Math.sin(7.2*j)*14+(j*93)%52;rect(j*14,252-h,14,h,dark)}
  for(let side of [-1,1]){let x=314+side*24;rect(x,136,15,111,dark);disc(x+7,135,8,dark)}
  for(let j=0;j<7;j++)rect(272+j*5,191-j*19,96-10*j,64+j*18,dark)
  disc(320,72,19,dark);rect(318,23,4,50,dark)
  for(let j=0;j<4;j++)rect(310+j*6,104,2,69,gold)
  poly([[18,120],[153,91],[220,39],[243,39],[207,90],[264,101],[136,117],[49,140]],mint)
 }else if(k===1){
  for(let n=-6;n<8;n++)poly([[320,194],[n*75,0],[n*75+30,0]],'#ff93562b')
  for(let [x,y,r] of [[162,154,81],[321,114,104]]){
   disc(x,y,r,gold);disc(x,y,r-6,dark);disc(x,y,r-10,salmon)
   for(let m=0;m<6;m++)disc(x+r*.62*Math.cos(m*tau/6),y+r*.62*Math.sin(m*tau/6),r*.24,dark)
   ring(x,y,r*.21,cream,6)
  }
  rect(0,208,512,39,dark);for(let x=3;x<512;x+=24)rect(x,216,14,5,cream)
 }else if(k===2){
  c.save();c.translate(318,141)
  for(let j=0;j<12;j++){c.rotate(tau/12);c.beginPath();c.ellipse(5,-83,30,60,.31,0,tau);c.fillStyle=j%2?'#de1953':'#ff5267';c.fill();c.strokeStyle='#ffbd78';c.lineWidth=3;c.stroke()}
  disc(0,0,42,gold);disc(0,0,24,dark);c.restore()
  for(let j=0;j<3;j++)ring(116,139,34+12*j,mint,4)
 }else if(k===3){
  for(let j=0;j<98;j++)disc(j*379%512,j*j*47%240,1+(j%3),cream)
  disc(302,132,111,'#ffd482');disc(320,130,104,'#f15169')
  for(let j=-3;j<=3;j++){c.beginPath();c.ellipse(288,143,221,21+j*4,-.36,0,tau);c.strokeStyle=j===0?cream:mint;c.lineWidth=2;c.stroke()}
  disc(119,66,32,mint);disc(112,61,24,blue)
 }else if(k===4){
  for(let j=-6;j<10;j++)poly([[290,201],[j*80,0],[j*80+34,0]],'#71ffe747')
  poly([[330,192],[412,-12],[432,-12],[352,214]],cream)
  disc(272,169,93,'#131937');rect(186,95,172,64,'#171936')
  c.beginPath();c.ellipse(272,99,92,18,0,0,tau);c.fillStyle='#addb52';c.fill();c.strokeStyle=cream;c.lineWidth=10;c.stroke()
  for(let t=0;t<3;t++)rect(185+t*5,155+t*17,174-t*10,6,gold)
  type('UY',44,211,71,cream)
 }else{
  c.save();c.translate(279,130);c.rotate(-.16);rect(-164,-91,328,193,dark);rect(-157,-84,314,154,'#ffcda8')
  for(let j=0;j<6;j++)rect(-152,-71+j*10,304,8,j%2?salmon:gold)
  rect(-129,-22,258,76,dark)
  for(let x of [-88,88]){disc(x,14,30,cream);disc(x,14,18,dark);ring(x,14,35,mint)}
  rect(-39,-1,78,30,mint);rect(-31,4,42,20,dark);c.restore()
 }
 rect(0,246,512,138,dark)
 const names=['RÍO SUR','CINE REX','CEIBO','ORBITAL','MATE','BRUMA','SOLÍS','CINE 18','FLORA','SATÉLITE','YERBA','CINTA 90']
 const lines=['AEROTAXI    •    MONTEVIDEO','ÚLTIMA FUNCIÓN   23.45','RED METROPOLITANA','RADIO   /   96.5 FM','COSECHA DEL ESTE','SONIDO ANALÓGICO','TEMPORADA   2127','CICLO DE MEDIANOCHE','JARDÍN EN ALTURA','SEÑAL DEL SUR','SIN PALO   /   URUGUAY','GRABÁ TU PROPIA HISTORIA']
 type(names[i],18,324,86,cream,473);type(lines[i],24,363,24,k%2?gold:mint)
 for(let j=2;j<384;j+=5)rect(0,j,512,1,'#0a072049')
 c.restore()
}

// Edge wear and joints in the transport system's painted alloy.
export function industrial(c,rand){
 const colors=['#537081','#90583a','#425465','#36575e']
 for(let i=0;i<4;i++){
  let x=1024+i*256,y=1744
  c.save();c.translate(x,y)
  c.fillStyle=colors[i];c.fillRect(0,0,256,304)
  for(let j=0;j<8;j++){
   c.fillStyle='#070f22';c.fillRect(0,j*38,256,3);c.fillStyle='#bbd7d861';c.fillRect(0,j*38+3,256,2)
   for(let k=0;k<5;k++){c.fillStyle='#141d34';c.fillRect(9+k*58,8+j*38,4,4);c.fillRect(35+k*58,j*38,2,38)}
  }
  for(let k=0;k<2800;k++){
   c.fillStyle=rand()>.35?'#0a102829':'#ffe2b025';c.fillRect(rand()*253,rand()*293,rand()*3,rand()*11)
  }
  c.fillStyle='#121d2f';c.fillRect(14,189,225,78)
  for(let j=0;j<7;j++){c.fillStyle='#465067';c.fillRect(22,197+9*j,210,4)}
  c.restore()
 }
}
