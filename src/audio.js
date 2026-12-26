import {heights,pitch as levelPitch} from './standard.js'
// All sound is generated locally. Listener and fixtures share the model's metres.
export function makeAmbience(onFailure){
 const ctx=new (window.AudioContext||window.webkitAudioContext)()
 let listener
 function dispose(){
  if(listener)document.removeEventListener('visibilitychange',listener)
  if(ctx.state!=='closed')ctx.close?.().catch(()=>{})
 }
 try{
 const master=ctx.createGain(),room=ctx.createGain()
 room.connect(master).connect(ctx.destination);master.gain.value=0
 const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 const wave=noise.getChannelData(0)
 for(let i=0;i<wave.length;i++)wave[i]=Math.random()*2-1
 const smooth=(param,val,t=.06)=>param.setTargetAtTime(val,ctx.currentTime,t)
 function tone(hz,level,output){
  const node=ctx.createOscillator(),v=ctx.createGain()
  node.frequency.value=hz;v.gain.value=level
  node.connect(v).connect(output);node.start()
  return node
 }
 for(const hz of [43,44.4,65,87])tone(hz,hz<50?.035:.009,room)
 function position(node,x,y,z){
  if(node.positionX&&node.positionY&&node.positionZ){
   smooth(node.positionX,x,.027);smooth(node.positionY,y,.027);smooth(node.positionZ,z,.027)
  }else node.setPosition?.(x,y,z)
 }
 function emitter(x,y,z,frequency){
  const pan=ctx.createPanner(),gain=ctx.createGain(),filter=ctx.createBiquadFilter()
  pan.panningModel='equalpower';pan.refDistance=1.1;pan.rolloffFactor=1.35
  position(pan,x,y,z)
  gain.gain.value=0;gain.connect(pan).connect(room)
  const source=ctx.createBufferSource()
  source.buffer=noise;source.loop=true;filter.type='lowpass';filter.frequency.value=frequency
  source.connect(filter).connect(gain);source.start(0,Math.random()*2)
  return {input:gain,gain:gain.gain,filter:filter.frequency,pan,hz:frequency,y}
 }
 const vents=[emitter(2.94,1.96,2.1,710),emitter(2.78,heights[1]+1.62,1.72,510),
  emitter(-2.85,heights[2]+2.1,-6.8,940),emitter(.41,heights[1]+2.16,4.44,830),
  emitter(-1.38,heights[3]+1.25,-7.69,425)]
 tone(81,.1,vents[4].input)
 const motor=emitter(-1.54,1.3,-1.11,340)
 const hum=tone(99,.28,motor.input)
 let enabled=false,talking=false
 function mix(){
  smooth(master.gain,enabled&&!document.hidden?.69:0)
  smooth(room.gain,talking?.23:1,.16)
 }
 listener=()=>{try{mix()}catch(e){onFailure(e)}}
 document.addEventListener('visibilitychange',listener)
 function update(p,moving){
  if(!enabled)return
  const {x,y,z,yaw,pitch,door,platform}=p
  const l=ctx.listener
  position(l,x,y,z)
  const sin=Math.sin(yaw),cos=Math.cos(yaw),a=Math.sin(pitch),b=Math.cos(pitch)
  const orient=[-sin*b,a,-cos*b,sin*a,b,cos*a]
  const axes=[l.forwardX,l.forwardY,l.forwardZ,l.upX,l.upY,l.upZ]
  if(axes.every(Boolean))axes.forEach((param,i)=>smooth(param,orient[i],.023))
  else l.setOrientation?.(...orient)
  for(const [i,v] of vents.entries()){
   const across=(i===1&&z>3.29)||(i===3&&z<3.29)
   const gap=across?.13+.87*door:1
   const otherDeck=Math.abs(y-v.y)>1.85
   smooth(v.gain,otherDeck?.005:.32*gap)
   smooth(v.filter,otherDeck?148:v.hz*(.23+.77*gap))
  }
  position(motor.pan,-1.54,1.34-platform*levelPitch,-1.11)
  smooth(motor.gain,moving?.34:0,.14)
  smooth(hum.frequency,moving?122:68,.26)
 }
 function beep(frequency,duration,volume=.05){
  if(!enabled)return
  const v=ctx.createGain(),o=ctx.createOscillator(),t=ctx.currentTime
  o.frequency.value=frequency;v.gain.value=.0001
  v.gain.linearRampToValueAtTime(volume,t+.008)
  v.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(v).connect(room);o.start();o.stop(t+duration+.01)
 }
 function step(metal){
  if(!enabled)return
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),v=ctx.createGain(),t=ctx.currentTime
  src.buffer=noise;filter.type='bandpass'
  filter.frequency.value=metal?1040:330;filter.Q.value=metal?2.8:.79
  v.gain.value=.001;v.gain.linearRampToValueAtTime(.29,t+.009)
  v.gain.exponentialRampToValueAtTime(.0001,t+.17)
  src.connect(filter).connect(v).connect(room)
  src.start(t,Math.random()*2,.18)
  beep(metal?145:83,.14,.067)
 }
 // Never propagate an audio failure into physics, input or rendering.
 function safe(fn){
  return (...args)=>{try{return fn(...args)}catch(e){onFailure(e)}}
 }
 return {dispose,update:safe(update),beep:safe(beep),step:safe(step),
  toggle(){enabled=!enabled;if(enabled)ctx.resume?.().catch(onFailure);mix();return enabled},
  narrate:safe(active=>{talking=active;mix()})}
 }catch(error){dispose();throw error}
}
