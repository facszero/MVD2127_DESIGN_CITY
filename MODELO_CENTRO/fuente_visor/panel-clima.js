import {avenue} from './ciudad.js'
const $=id=>document.getElementById(id),key='mvd-centro-clima-v1'
export function weatherPanel(field,d,clock,redraw,setDay,jump){
 const mode=$('weatherMode'),seed=$('weatherSeed'),rain=$('rain'),panel=$('wx'),msg=$('wxMsg')
 panel.ontoggle=()=>{if(panel.open)redraw()}
 const strip=$('wxStrip'),ctx=strip.getContext('2d')
 const points=Array.from({length:180},(_,i)=>avenue(d,i*d.length/179))
 let start=0,config,changed=true,lastTick=-1
 function apply(settings,notice='',retainWater=false){
  config={mode:settings.mode,seed:settings.seed,rain:settings.mode==='manual'&&settings.rain}
  mode.value=config.mode;seed.value=config.seed;rain.checked=config.rain
  $('manualRain').hidden=mode.value!=='manual'
  $('wxSeedRow').hidden=mode.value==='manual'
  $('wxHelp').textContent={manual:'Elegí sol o lluvia para todo el recorrido.',random:'Zonas fijas durante el recorrido. Otra semilla cambia su ubicación.',dynamic:'Los chaparrones se desplazan y la calle se seca poco a poco.'}[mode.value]
  start=clock();lastTick=-1;changed=true;field.reset(config,retainWater);msg.textContent=notice
  redraw()
 }
 function reset(mode='dynamic',seed=2115,rain=false){apply({mode,seed,rain})}
 function fresh(){reset(mode.value,Math.floor(Math.random()*999999)+1)}
 mode.onchange=()=>mode.value==='random'?fresh():reset(mode.value,config.seed)
 rain.onchange=()=>apply({...config,rain:rain.checked},rain.checked?'':'La vía se está secando.',true)
 $('wxNew').onclick=fresh
 function validate(){
  if(!seed.checkValidity()){seed.reportValidity();return false}
  return true
 }
 seed.onkeydown=e=>{if(e.key==='Enter')$('wxApply').click()}
 $('wxApply').onclick=()=>{if(validate())apply({...config,seed:+seed.value},'Clima reiniciado.')}
 const settings=()=>({...config,night:$('night').textContent.includes('Día'),mist:$('mist').checked})
 try{$('wxRestore').disabled=!localStorage.getItem(key)}catch{}
 $('wxSave').onclick=()=>{
  if(!validate())return
  if(+seed.value!==config.seed)apply({...config,seed:+seed.value})
  try{
   localStorage.setItem(key,JSON.stringify(settings()));$('wxRestore').disabled=false
   msg.textContent='Guardado en este navegador.'
  }catch{msg.textContent='El navegador bloqueó el guardado. Anotá el modo y la semilla.'}
 }
 $('wxRestore').onclick=()=>{
  try{
   const c=JSON.parse(localStorage.getItem(key))
   if(!['manual','random','dynamic'].includes(c.mode)||!Number.isInteger(c.seed)||c.seed<1||c.seed>999999)throw Error()
   $('mist').checked=!!c.mist;setDay(!!c.night)
   apply(c,'Configuración recuperada desde el inicio.')
  }catch{msg.textContent='No se pudo recuperar el clima.'}
 }
 $('wxClose').onclick=()=>{panel.open=false;panel.querySelector('summary').focus()}
 document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target))panel.open=false})
 panel.onkeydown=e=>{if(e.key==='Escape'){panel.open=false;e.stopPropagation()}}
 $('wxTravel').onclick=()=>{
  if(!validate())return
  apply({...config,seed:+seed.value});jump(0,true);panel.open=false
 }
 $('wxSeek').onclick=e=>{
  const el=e.currentTarget,b=el.getBoundingClientRect()
  jump((e.detail?Math.min(1,Math.max(0,(e.clientX-b.left)/b.width)):.5)*d.length,false)
  panel.open=false
 }
 function update(active,camera,night){
  panel.hidden=!active
  if(!active)return false
  const due=field.advance(clock()-start)||changed;changed=false
  const {x,z}=camera.position
  const s=field.sample(x,z),shade=field.sample(x,z,1),wet=field.humidityAt(x,z)
  const label=s>.72?'Chaparrón':s>.13?'Lluvia':s>.015?'Llovizna':shade>.36?'Nublado':night?'Despejado':'Soleado'
  const sky=s>.015?'rain':shade>.36?'cloud':night?'night':'sun'
  if(panel.dataset.sky!==sky)panel.dataset.sky=sky
  if($('wxNow').textContent!==label)$('wxNow').textContent=label
  if(lastTick!==field.tick){
   for(let i=0;i<points.length;i++){
    const [u,,v]=points[i],a=field.sample(u,v),b=field.sample(u,v,1)
    ctx.fillStyle='rgb('+Math.round(250-b*124-a*76)+' '+Math.round(188-b*31+a*40)+' '+Math.round(104+b*70+a*81)+')'
    ctx.fillRect(2*i,0,2,12)
   }
   lastTick=field.tick
  }
  $('wxPin').style.left=Math.min(100,Math.max(0,(x-.079*z)/1.003116/d.length*100))+'%'
  const stats=Math.round(s*100)+' % de intensidad · '+Math.round(wet*100)+' % de humedad en la vía'
  if($('wxWet').textContent!==stats)$('wxWet').textContent=stats
  return due
 }
 return {update,reset}
}
