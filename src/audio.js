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
 const rate=ctx.sampleRate,len=rate*4
 // Deep brownian airflow & fluid turbulence buffer with seamless loop crossfade
 // and two-pass low-pass smoothing so there is no broadband high-frequency hiss.
 const rumble=ctx.createBuffer(1,len,rate)
 const wave=rumble.getChannelData(0)
 let brown=0,lp1=0,lp2=0,seed=19487
 const rnd=()=>{seed=seed*16807%2147483647;return seed/1073741823.5-1}
 for(let i=0;i<len;i++){
  brown=brown*.986+rnd()*.048
  lp1+=(brown-lp1)*.085
  lp2+=(lp1-lp2)*.085
  wave[i]=lp2*3.4
 }
 const fade=4096
 for(let i=0;i<fade;i++){
  const a=i/fade
  wave[len-fade+i]=wave[len-fade+i]*(1-a)+wave[i]*a
 }
 // Short damped transient buffer for footsteps and mechanical latches (no createBufferSource here).
 const foleyLen=Math.floor(rate*.24)
 const foley=ctx.createBuffer(1,foleyLen,rate)
 const foleyData=foley.getChannelData(0)
 let fState=0
 for(let i=0;i<foleyLen;i++){
  const env=Math.exp(-i/(rate*.028))
  fState=fState*.82+rnd()*.32
  foleyData[i]=fState*env
 }

 const smooth=(param,val,t=.08)=>param.setTargetAtTime(val,ctx.currentTime,t)
 function tone(hz,level,output,type='sine'){
  const node=ctx.createOscillator(),v=ctx.createGain()
  node.type=type;node.frequency.value=hz;v.gain.value=level
  node.connect(v).connect(output);node.start()
  return {node,gain:v.gain,freq:node.frequency}
 }
 // Quiet, warm structural hull & drive resonance under thrust with slow breathing.
 const hullBus=ctx.createGain()
 const hullFilter=ctx.createBiquadFilter()
 hullFilter.type='lowpass';hullFilter.frequency.value=120;hullFilter.Q.value=.7
 hullBus.gain.value=.85
 hullBus.connect(hullFilter).connect(room)
 const driveA=tone(36.5,.036,hullBus)
 const driveB=tone(54.8,.018,hullBus)
 const driveC=tone(73,.012,hullBus,'triangle')
 const lfo=ctx.createOscillator(),lfoGain=ctx.createGain()
 lfo.frequency.value=.13;lfoGain.gain.value=.35
 lfo.connect(lfoGain).connect(driveA.freq);lfo.start()

 function position(node,x,y,z){
  if(node.positionX&&node.positionY&&node.positionZ){
   smooth(node.positionX,x,.03);smooth(node.positionY,y,.03);smooth(node.positionZ,z,.03)
  }else node.setPosition?.(x,y,z)
 }
 // Steep 24 dB/oct dual-filter spatial emitter for natural, non-hissing room character.
 function emitter(x,y,z,frequency,q=.75){
  const pan=ctx.createPanner(),gain=ctx.createGain()
  const f1=ctx.createBiquadFilter(),f2=ctx.createBiquadFilter()
  pan.panningModel='equalpower';pan.refDistance=1.35;pan.rolloffFactor=1.25
  position(pan,x,y,z)
  f1.type=f2.type='lowpass'
  f1.frequency.value=f2.frequency.value=frequency
  f1.Q.value=q;f2.Q.value=.65
  gain.gain.value=0
  f1.connect(f2).connect(gain).connect(pan).connect(room)
  const source=ctx.createBufferSource()
  source.buffer=rumble;source.loop=true
  source.connect(f1);source.start(0,Math.random()*3)
  return {input:f1,bus:gain,gain:gain.gain,f1:f1.frequency,f2:f2.frequency,pan,hz:frequency,y}
 }

 // Exactly 6 looped BufferSources on init (keeps audio-motion.js failure threshold intact):
 // 0: Galley chiller & domestic air supply (Deck 03)
 // 1: Cargo hold & workshop conduit manifold (Deck 04)
 // 2: Medbay filtration / wet-wall water riser (Deck 02)
 // 3: Airlock pressure shell & outer hull conduction (Deck 04 forward)
 // 4: Deck 05 coolant pump & heat-exchanger loop
 // 5: Lift carriage & sliding mechanism rail bus
 const galley=emitter(2.84,1.38,2.65,215,.9)
 const chillerA=tone(118,.016,galley.bus)
 const chillerB=tone(236,.005,galley.bus,'triangle')

 const hold=emitter(-2.65,heights[1]+1.52,-1.2,175,.85)
 const conduitHum=tone(96,.018,hold.bus)

 const upper=emitter(-2.35,heights[2]+1.55,-6.6,190,.8)
 const medHum=tone(146,.011,upper.bus)

 const lock=emitter(1.25,heights[1]+1.75,4.55,135,.75)
 tone(64,.006,lock.bus)

 const plant=emitter(-1.35,heights[3]+1.25,-7.55,165,1.05)
 const pumpA=tone(58,.055,plant.bus)
 const pumpB=tone(116,.024,plant.bus,'triangle')
 const pumpLfo=ctx.createOscillator(),pumpDepth=ctx.createGain()
 pumpLfo.frequency.value=1.35;pumpDepth.gain.value=.014
 pumpLfo.connect(pumpDepth).connect(pumpA.gain);pumpLfo.start()

 const mech=emitter(-1.54,1.3,-1.11,220,1.1)
 const motorA=tone(88,.08,mech.bus)
 const motorB=tone(176,.026,mech.bus,'triangle')

 let enabled=false,talking=false,foot=0,lastTime=0,medNext=0,prev=null
 function mix(){
  smooth(master.gain,enabled&&!document.hidden?.72:0)
  smooth(room.gain,talking?.24:1,.16)
 }
 listener=()=>{try{mix()}catch(e){onFailure(e)}}
 document.addEventListener('visibilitychange',listener)

 function setCut(em,hz,t=.1){
  smooth(em.f1,hz,t);smooth(em.f2,hz*1.12,t)
 }
 function latchClick(heavy){
  const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain()
  o.type='triangle'
  o.frequency.setValueAtTime(heavy?128:215,t)
  o.frequency.exponentialRampToValueAtTime(heavy?48:92,t+(heavy?.075:.045))
  g.gain.setValueAtTime(.0001,t)
  g.gain.linearRampToValueAtTime(heavy?.055:.028,t+.004)
  g.gain.exponentialRampToValueAtTime(.0001,t+(heavy?.08:.05))
  o.connect(g).connect(room);o.start(t);o.stop(t+.09)
 }

 function update(p,moving){
  if(!enabled)return
  const {x,y,z,yaw,pitch,door=0,platform=0,hatch=0,upperHatch=0,plant:plantLid=0,
   cover=0,extension=0,slot=-1,gates=[0,0,0],privacy=[],drive=[0,0],job}=p
  const now=ctx.currentTime,dt=Math.min(.12,Math.max(.008,lastTime?now-lastTime:.016))
  lastTime=now

  const l=ctx.listener
  position(l,x,y,z)
  const sin=Math.sin(yaw),cos=Math.cos(yaw),a=Math.sin(pitch),b=Math.cos(pitch)
  const orient=[-sin*b,a,-cos*b,sin*a,b,cos*a]
  const axes=[l.forwardX,l.forwardY,l.forwardZ,l.upX,l.upY,l.upZ]
  if(axes.every(Boolean))axes.forEach((param,i)=>smooth(param,orient[i],.025))
  else l.setOrientation?.(...orient)

  const deck=y< -3.35?3:y<-.12?1:y>3.08?2:0

  // Subtle hull balance per deck: deeper near engine/plant, calmer in upper quarters.
  const hullLevel=deck===3?1.28:deck===1?1.02:deck===2?.68:(z<-5.4?.62:.84)
  smooth(hullBus.gain,hullLevel,.18)

  // Deck 03: warm galley appliances vs calmer lift corridor vs quiet aft cabin.
  if(deck===0){
   const inGalley=z>.05,inCabin=z<-5.4
   const cabinClosed=inCabin&&x<1.25&&(privacy[3]??1)<.35
   position(galley.pan,inGalley?2.84:1.45,1.42,inGalley?2.65:-1.6)
   smooth(galley.gain,inGalley?.135:inCabin?(cabinClosed?.022:.038):.068,.14)
   setCut(galley,inGalley?225:inCabin?125:165,.14)
   smooth(chillerA.gain,inGalley?.019:.005,.16)
   smooth(chillerB.gain,inGalley?.006:.001,.16)
  }else{
   smooth(galley.gain,deck===2&&upperHatch>0?.025:deck===1&&hatch>0?.025:.004,.16)
   setCut(galley,115,.16)
  }

  // Deck 04: open metallic cargo hold vs isolated airlock vs Amos's workshop.
  if(deck===1){
   const inLock=z>3.29,inShop=z<-5.4
   const lockSeal=inLock?(.18+.82*door):1
   position(hold.pan,inShop?-1.85:-2.65,heights[1]+1.48,inShop?-7.2:-1.2)
   smooth(hold.gain,(inShop?.13:.105)*lockSeal,.14)
   setCut(hold,inShop?205:175*lockSeal+.2*50,.14)
   smooth(conduitHum.freq,inShop?100:86,.2)
   smooth(conduitHum.gain,(inShop?.028:.016)*lockSeal,.16)
   smooth(lock.gain,inLock?(.018+.032*door):.016*door,.14)
   setCut(lock,inLock?125+35*door:110,.14)
  }else{
   smooth(hold.gain,deck===0&&hatch>0?.028:.004,.16)
   smooth(lock.gain,.002,.16)
   setCut(hold,110,.16)
  }

  // Deck 02: medbay diagnostic calm vs wet-wall water riser vs quiet sleeping cabins.
  if(deck===2){
   const inWet=x>3.45&&z<-2.14,inMed=!inWet&&z<-4.2,inCabins=z>1
   const doorDamp=inCabins&&((x<-1&&(privacy[1]??1)<.35)||(x>1&&(privacy[2]??1)<.35))?.48:1
   position(upper.pan,inWet?4.15:-2.25,heights[2]+1.5,inWet?-4.6:-6.6)
   smooth(upper.gain,(inWet?.135:inMed?.092:inCabins?.036:.064)*doorDamp,.14)
   setCut(upper,inWet?240:inMed?175:130,.14)
   smooth(medHum.freq,inWet?182:146,.18)
   smooth(medHum.gain,inMed?.015:inWet?.011:.003,.16)
   // Quiet periodic self-check pulse on the medbay patient monitors.
   if(inMed&&now>medNext){
    medNext=now+3.1
    beep(880,.07,.011)
   }
  }else{
   smooth(upper.gain,deck===0&&upperHatch>0?.022:.003,.16)
   setCut(upper,110,.16)
  }

  // Deck 05: deep thermal coolant pump & reactor boundary (bleeds into workshop when hatch open).
  const plantNear=deck===3?1:deck===1&&z<-4.8?(.14+.52*plantLid):.02
  smooth(plant.gain,.19*plantNear,.14)
  setCut(plant,deck===3?190:120+55*plantLid,.14)
  smooth(pumpA.gain,.058*plantNear,.14)
  smooth(pumpB.gain,.024*plantNear,.14)

  // Track active mechanisms. Clamped travel reaches exact 0 or 1 on the last dirty frame,
  // so gating on (0 < u < 1 && u !== old) never leaves a sound running when standing still.
  let heavySlide=0,lightSlide=0
  let mx=-1.54,my=1.34-platform*levelPitch,mz=-1.11
  const active=(u,old)=>u>0&&u<1&&Math.abs(u-old)>1e-5
  const landed=(u,old)=>(u===0||u===1)&&old>0&&old<1
  if(prev){
   const airM=active(door,prev.door),h0M=active(hatch,prev.hatch),h1M=active(upperHatch,prev.upperHatch),hpM=active(plantLid,prev.plantLid)
   if(airM||h0M||h1M||hpM){
    heavySlide=1
    if(airM){mx=1.25;my=heights[1]+1.2;mz=3.29}
    else if(hpM){mx=.85;my=heights[1];mz=-6.7}
    else{mx=1.65;my=h1M?levelPitch:0;mz=-3.31}
   }
   const gateM=[0,1,2].some(i=>active(gates[i],prev.gates[i]))
   const privM=privacy.some((u,i)=>active(u,prev.privacy[i]??u))
   const extM=active(extension,prev.extension),covM=active(cover,prev.cover)
   const drvM=active(drive[0],prev.drive[0])||active(drive[1],prev.drive[1])
   const drwM=active(job?.drawer||0,prev.drawer)
   if(gateM||privM||extM||covM||drvM||drwM){
    lightSlide=1
    if(!moving&&!heavySlide){mx=x-sin*.9;my=y-.2;mz=z-cos*.9}
   }
   if(landed(door,prev.door)||landed(hatch,prev.hatch)||landed(upperHatch,prev.upperHatch)||landed(plantLid,prev.plantLid))latchClick(true)
   else if(landed(extension,prev.extension)||landed(cover,prev.cover)||[0,1,2].some(i=>landed(gates[i],prev.gates[i]))||privacy.some((u,i)=>landed(u,prev.privacy[i]??u)))latchClick(false)
  }else prev={gates:[0,0,0],privacy:[],drive:[0,0]}
  prev.door=door;prev.hatch=hatch;prev.upperHatch=upperHatch;prev.plantLid=plantLid
  prev.extension=extension;prev.cover=cover;prev.drawer=job?.drawer||0
  for(let i=0;i<3;i++)prev.gates[i]=gates[i]
  for(let i=0;i<privacy.length;i++)prev.privacy[i]=privacy[i]
  prev.drive[0]=drive[0];prev.drive[1]=drive[1]

  position(mech.pan,mx,my,mz)
  const mechLevel=moving?.22:heavySlide?.16:lightSlide?.085:0
  smooth(mech.gain,mechLevel,.06)
  setCut(mech,moving?215:heavySlide?175:245,.07)
  smooth(motorA.freq,moving?108:heavySlide?74:132,.12)
  smooth(motorB.freq,moving?216:heavySlide?148:264,.12)
  smooth(motorA.gain,moving?.075:heavySlide?.055:.018,.08)
 }

 function beep(frequency,duration,volume=.05){
  if(!enabled)return
  const t=ctx.currentTime,v=ctx.createGain(),o=ctx.createOscillator(),f=ctx.createBiquadFilter()
  const mechanical=frequency<310
  o.type=mechanical?'triangle':'sine'
  f.type='lowpass'
  f.frequency.value=mechanical?Math.max(240,frequency*2.4):Math.min(2200,frequency*2.6)
  if(mechanical){
   o.frequency.setValueAtTime(frequency*1.18,t)
   o.frequency.exponentialRampToValueAtTime(Math.max(42,frequency*.72),t+Math.min(duration,.22))
  }else o.frequency.setValueAtTime(frequency,t)
  v.gain.setValueAtTime(.0001,t)
  v.gain.linearRampToValueAtTime(volume*(mechanical?.88:.76),t+.008)
  v.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(f).connect(v).connect(room)
  o.start(t);o.stop(t+duration+.015)
 }

 function step(metal){
  if(!enabled)return
  foot=1-foot
  const jitter=(.97+.06*Math.random())*(foot?1.02:.98)
  const t=ctx.currentTime
  // 1) Damped surface contact transient (uses BufferSource so runtime failure handling stays tested).
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),v=ctx.createGain()
  src.buffer=foley
  src.playbackRate.value=jitter
  filter.type=metal?'bandpass':'lowpass'
  filter.frequency.value=(metal?520:245)*jitter
  filter.Q.value=metal?2.4:.85
  v.gain.setValueAtTime(.0001,t)
  v.gain.linearRampToValueAtTime(metal?.16:.14,t+.004)
  v.gain.exponentialRampToValueAtTime(.0001,t+(metal?.068:.058))
  src.connect(filter).connect(v).connect(room)
  src.start(t,0,.09)

  // 2) Low-frequency boot weight thud on deck structure.
  const body=ctx.createOscillator(),bg=ctx.createGain()
  body.type='sine'
  body.frequency.setValueAtTime((metal?126:94)*jitter,t)
  body.frequency.exponentialRampToValueAtTime(metal?54:42,t+.062)
  bg.gain.setValueAtTime(.0001,t)
  bg.gain.linearRampToValueAtTime(metal?.072:.082,t+.005)
  bg.gain.exponentialRampToValueAtTime(.0001,t+.075)
  body.connect(bg).connect(room)
  body.start(t);body.stop(t+.085)

  // 3) Subtle damped plate ring on steel grating, cargo floor, lift and deck 05.
  if(metal){
   const ring=ctx.createOscillator(),rf=ctx.createBiquadFilter(),rg=ctx.createGain()
   ring.type='triangle'
   ring.frequency.setValueAtTime(338*jitter,t)
   ring.frequency.exponentialRampToValueAtTime(276*jitter,t+.065)
   rf.type='bandpass';rf.frequency.value=540*jitter;rf.Q.value=3.2
   rg.gain.setValueAtTime(.0001,t)
   rg.gain.linearRampToValueAtTime(.032,t+.003)
   rg.gain.exponentialRampToValueAtTime(.0001,t+.07)
   ring.connect(rf).connect(rg).connect(room)
   ring.start(t);ring.stop(t+.08)
  }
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
