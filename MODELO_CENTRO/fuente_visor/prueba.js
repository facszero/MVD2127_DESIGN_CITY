// Intervals between rendered frames in the foreground. Never estimate device FPS from geometry.
export function benchmark(button,output,prepare,launch,stop){
 let run=null,token=0
 const fmt=x=>x.toLocaleString('es-UY',{maximumFractionDigits:1})
 function finish(text){
  token++;run=null;button.textContent='Probar a 144 km/h';output.textContent=text
 }
 button.onclick=async()=>{
  if(run){stop();return}
  const id=++token
  run={ready:false};button.textContent='Cancelar prueba';output.textContent='Precargando los 18 modelos…'
  try{
   const missing=await prepare()
   if(id!==token)return
   if(missing.length)return finish('Faltan modelos · '+missing.join(', ')+'. Reintentá en 30 segundos.')
   launch()
   run={ready:true,last:null,start:null,times:[],peak:0,calls:0,lastPrint:-Infinity}
   output.textContent='Cabina · 14 m · Noche con lluvia'
  }catch(err){finish('Prueba interrumpida · '+err.message)}
 }
 function frame(now,info,done){
  if(!run?.ready)return
  const r=run
  if(r.last!==null)r.times.push(now-r.last)
  else r.start=now
  r.last=now;r.peak=Math.max(info.triangles,r.peak);r.calls=Math.max(info.calls,r.calls)
  if(!r.times.length||(!done&&now-r.lastPrint<500))return
  r.lastPrint=now
  const fps=1000*r.times.length/(now-r.start)
  const label=fmt(fps)+' FPS medios · '+fmt(r.peak)+' triángulos máx. · '+r.calls+' llamadas máx.'
  if(!done){output.textContent=label;return}
  const sorted=r.times.sort((a,b)=>a-b),p95=sorted[Math.ceil(sorted.length*.95)-1]
  finish('1.088 m · '+label+' · P95 '+fmt(p95)+' ms · '+sorted.filter(dt=>dt>100).length+' cuadros de más de 100 ms')
 }
 return {frame,active:()=>!!run,cancel(){if(run)finish('Prueba cancelada. Podés volver a iniciarla.')}} 
}
