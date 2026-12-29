// Non-musical, reactive city soundscape. Audio is created only after opting in.
export function ambience(button){
 let ac,master,engine,hum,air,road,shower,enabled=false,seen=true
 function init(){
  ac=new AudioContext()
  master=ac.createGain();master.gain.value=0;master.connect(ac.destination)
  const noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate)
  const a=noise.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  function band(hz,q,type='bandpass'){
   const source=ac.createBufferSource(),eq=ac.createBiquadFilter(),level=ac.createGain()
   source.buffer=noise;source.loop=true;source.playbackRate.value=.9+Math.random()*.2
   eq.type=type;eq.frequency.value=hz;eq.Q.value=q
   level.gain.value=0;source.connect(eq).connect(level).connect(master);source.start()
   return level.gain
  }
  road=band(214,.52);air=band(845,.45);shower=band(3500,.38,'highpass')
  engine=ac.createOscillator();engine.type='triangle';hum=ac.createGain()
  hum.gain.value=0;engine.connect(hum).connect(master);engine.start()
 }
 function sync(){
  if(!ac)return
  const live=enabled&&seen&&!document.hidden
  if(live){ac.resume().catch(()=>{button.checked=enabled=false});master.gain.setTargetAtTime(.44,ac.currentTime,.19)}
  else{master.gain.value=0;ac.suspend().catch(()=>{})}
 }
 button.onchange=()=>{
  try{enabled=button.checked;if(enabled&&!ac)init();sync()}
  catch{button.checked=enabled=false;button.disabled=true;button.parentNode.lastChild.textContent='Audio no disponible'}
 }
 document.addEventListener('visibilitychange',sync)
 return {
  screen(on){seen=on;sync()},
  update(speed,near,raining,night,taxi){
   if(!ac||!enabled)return
   const pass=Math.max(0,1-near/40)**2
   const adjust=(node,v)=>node.setTargetAtTime(v,ac.currentTime,.16)
   adjust(road,(night?.22:.29)+pass*.32);adjust(shower,.119*raining)
   adjust(air,.025+speed*.006+pass*.18+(.08*raining))
   adjust(engine.frequency,58+speed*2.4+pass*36)
   adjust(hum,(taxi?.071:.006)+pass*.054)
  }
 }
}
