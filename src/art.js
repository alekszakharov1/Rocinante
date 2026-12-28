import * as T from 'three'

const chalk='#fff4d8',orange='#ff8141',cyan='#b1f5ff',dark='#0a161c'
export function art(id,w,h,mark,salt=0){
 if(id==='space')return exterior()
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 const W=canvas.width=id==='horse'?1536:w<.7?512:1024,H=canvas.height=Math.round(W*h/w)
 // The wear strokes fit inside the middle half of the transfer. Draw
 // at the original texel density, without allocating transparent gutters.
 if(id==='wear'){
  canvas.width=W/2
  ctx.translate(-W/4,0)
 }
 let seed=5+salt
 const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 function rect(x,y,a,b,color){
  ctx.fillStyle=color;ctx.fillRect(x*W,y*H,a*W,b*H)
 }
 function text(label,x,y,r,color=chalk,align='center',style='Russo One',max=.96){
  ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.font=r*H+'px "'+style+'"'
  ctx.fillText(label,x*W,y*H,max*W)
 }
 function arc(x,y,r,color,weight=3,t=0,k=2*Math.PI){
  ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.beginPath();ctx.arc(x*W,y*H,r*H,t,k);ctx.stroke()
 }
 function scrape(x,y,w,h,n){
  for(let i=0;i<n;i++){
   ctx.save();ctx.translate((x+w*rnd())*W,(y+h*rnd())*H)
   ctx.rotate(-.8+rnd());ctx.fillStyle=rnd()<.48?'#171a1d66':'#e7e1d477'
   ctx.fillRect(0,0,rnd()*17+1,rnd()*2.9);ctx.restore()
  }
 }
 function pressureDisplay(state){
  const color=state==='LATCHED'||state==='OPEN'?'#8fdbca':'#ebb669'
  rect(0,0,1,1,'#0c191e')
  text(id==='upperPanel'?'DECK   02 / 03':id==='interdeck'?'DECK   03 / 04':'AIRLOCK   01',.07,.113,.108,cyan,'left','IBM Plex Mono',.87)
  rect(.074,.224,.852,.006,'#658182')
  text('ΔP',.08,.416,.141,chalk,'left')
  text('0.0',.527,.412,.229,chalk)
  text('kPa',.807,.44,.087,cyan,'left')
  rect(.078,.588,.844,.017,color)
  rect(.078,.712,.047,.145,color)
  text(state,.199,.786,.141,color,'left','IBM Plex Mono',.709)
 }
 if(id==='orchard'){
  rect(.028,.052,.95,.926,'#c7af86')
  rect(.06,.09,.89,.54,'#67818b')
  rect(.06,.43,.89,.20,'#726b40')
  for(let i=0;i<22;i++){
   const x=.11+rnd()*.79,y=.35+rnd()*.13
   rect(x,y,.009,.12,'#423728')
   ctx.fillStyle=i%2?'#434e2e':'#58613b'
   ctx.beginPath();ctx.ellipse(x*W,y*H,20,28,0,0,Math.PI*2);ctx.fill()
  }
  rect(.38,0,.24,.13,'#9b9686dc')
  text('HOME  /  LATE SUMMER',.5,.78,.099,'#3b3426','center','IBM Plex Mono')
  scrape(.03,.07,.91,.86,140)
 }else if(id.startsWith('manifold')){
  const code=id.slice(8)
  rect(.015,.096,.97,.808,'#161e23')
  rect(.032,.128,.936,.744,'#acb0a7')
  rect(.043,.152,.914,.696,'#263039')
  rect(.065,.19,.87,.274,'#dfa547')
  text('CAUTION',.5,.331,.236,'#231f18')
  text('ISOLATE BEFORE SERVICE',.5,.584,.119,'#e1ddc9','center','IBM Plex Mono',.84)
  text('LINE   /   '+code,.5,.75,.113,'#9cc9c9','center','IBM Plex Mono')
  scrape(.046,.16,.9,.676,94)
  for(const x of [.052,.948])for(const y of [.17,.83]){
   arc(x,y,.019,'#11191e',7)
   arc(x,y,.019,'#c7c7b9',3)
   rect(x-.008,y-.004,.016,.009,'#0e171c')
  }
 }else if(id==='voltsDial'||id==='ampsDial'){
  // Fixed indications on the unpowered actuator, fed from the hotel bus.
  const volts=id==='voltsDial'
  const sweep=t=>Math.PI*(.77+1.46*t)
  const point=(t,r)=>[W*(.5+r*Math.cos(sweep(t))),H*(.51+r*Math.sin(sweep(t)))]
  function stroke(t,a,b,w,ink){
   ctx.strokeStyle=ink;ctx.lineWidth=w
   ctx.beginPath();ctx.moveTo(...point(t,a));ctx.lineTo(...point(t,b));ctx.stroke()
  }
  ctx.beginPath();ctx.arc(.5*W,.5*H,.499*W,0,Math.PI*2);ctx.clip()
  const face=ctx.createRadialGradient(W*.52,H*.65,24,W*.5,H*.5,W*.52)
  face.addColorStop(0,'#2c3c42');face.addColorStop(.79,'#19262e');face.addColorStop(1,'#080d12')
  rect(0,0,1,1,face)
  arc(.5,.51,.445,'#829391',4,sweep(0),sweep(1))
  arc(.5,.51,.444,volts?'#76c9b5':'#de804c',13,sweep(volts?.72:.85),sweep(volts?.88:1))
  const steps=volts?30:20
  for(let i=0;i<=steps;i++){
   const major=i%(volts?5:4)===0,t=i/steps
   stroke(t,major?.351:.391,.424,major?7:3,'#e1e6d9')
   if(major){
    const [x,y]=point(t,.281)
    text(String(volts?i:i/2),x/W,y/H,.089,chalk)
   }
  }
  text(volts?'V':'A',.5,.695,.157,'#d7e3dd')
  text(volts?'BUS':'DRIVE',.5,.829,.064,'#90a6a6','center','IBM Plex Mono')
  const t=volts?.8:0
  stroke(t,-.074,.391,13,'#11191a')
  stroke(t,-.074,.392,8,'#ff6c30')
  arc(.5,.51,.042,'#a5abba',12);arc(.5,.51,.017,dark,15)
  const glass=ctx.createLinearGradient(0,0,.26*W,.66*H)
  glass.addColorStop(0,'#d2f3ff44');glass.addColorStop(.59,'#d2f3ff10');glass.addColorStop(.61,'#d2f3ff00')
  rect(0,0,1,1,glass)
 }else if(id==='airlock'||id==='interdeck'||id==='upperPanel'){
  pressureDisplay('LATCHED')
 }else if(['seat','fasteners','lamp','equalize'].includes(id)){
  const label={seat:'RESTRAINT   /   PULL',fasteners:'ACCESS   3B',lamp:'24 V   /   L-03',equalize:'EQ  MAN'}[id]
  text(label,.5,.5,.457,'#c7c3ac','center','IBM Plex Mono')
 }else if(['panel','loop','workshop','return'].includes(id)){
  const signs={panel:'ACCESS   /   04-B',loop:'H₂O    02',workshop:'WORKSHOP',return:'CARGO'}
  text(signs[id],.5,.51,.63)
  if(id==='workshop'||id==='return'){
   rect(.022,.17,.041,.66,orange)
   rect(.937,.17,.041,.66,orange)
  }
 }else if(id.startsWith('linen')||id.startsWith('drive')){
  const signs={linen:'LINEN',linenA:'CREW   /   01',linenB:'CREW   /   02',drive03:'03-A   /   HATCH',drive04:'04-A   /   HATCH',driveLabel:'DRIVE    ACCESS'}
  rect(.026,.177,.034,.65,id==='driveLabel'?chalk:orange)
  text(signs[id],.53,.511,id==='linen'?.61:.5,id==='driveLabel'?chalk:cyan,'center','Russo One',.84)
 }else if(id==='scope'){
  rect(0,0,1,1,'#0a1a1e')
  for(let i=1;i<17;i++)rect(i/17,.17,.001,.7,'#30505a')
  for(let j=0;j<9;j++)rect(.03,.17+.087*j,.94,.002,'#30505a')
  text('ROCINANTE    /    BUS  B',.04,.087,.063,cyan,'left','IBM Plex Mono')
  text('24.08 V',.95,.087,.073,orange,'right')
  for(let i=0;i<2;i++){
   ctx.beginPath()
   ctx.strokeStyle=i?'#ffa551':'#7ce4d9'
   ctx.lineWidth=3.5
   for(let j=0;j<900;j++){
    const a=(j+58*i)%230
    const signal=.112*Math.tanh((a-29)*.39)*Math.tanh((a-114)*.39)
    const ring=.043*Math.sin(a*.51)*Math.exp(-Math.abs(a-114)*.053)
    ctx.lineTo((.04+j*.00102)*W,(.357+i*.321+signal+ring+rnd()*.006)*H)
   }
   ctx.stroke()
  }
  text('CH1   5.0 V         CH2   5.0 V          20 ms',.04,.933,.051,cyan,'left','IBM Plex Mono')
 }else if(id==='lockSerial'){
  rect(.017,.17,.044,.66,'#ed9842')
  text('R O C I    /    A L   •   0 1',.534,.512,.514,'#b4c8c8','center','IBM Plex Mono',.825)
  scrape(.03,.02,.94,.96,160)
 }else if(id.startsWith('lid')){
  const slot=+id.at(-1)
  rect(.04,.04,.92,.92,'#18232b')
  rect(.06,.069,.88,.142,'#b5b4a7')
  text('MCR   /   TRANSIT',.104,.146,.094,dark,'left','IBM Plex Mono',.78)
  text('0'+slot,.078,.452,.493,'#dfdac6','left')
  text(['','WATER','FILTERS','SPARES'][slot],.083,.752,.114,'#bbc3bb','left')
  rect(.086,.851,.827,.025,'#b06a38')
  scrape(0,0,1,1,424)
 }else if(id==='freight'){
  rect(0,0,1,1,'#b4b1a2')
  text('CARGO    /    SECURE',.5,.245,.324,dark)
  for(let j=0;j<93;j++)rect(.04+j*.01,.51,rnd()*.009,.321,dark)
  scrape(0,0,1,1,418)
 }else if(id.startsWith('tin')){
  const j=Number(id.at(-1))
  rect(.047,.031,.906,.027,'#2f3937')
  text(['SALT','TEA','SOY','MIX'][j],.5,.329,.32,'#252f2c')
  text('G   /   0'+(j+4),.52,.605,.135,'#444537','center','IBM Plex Mono')
  for(let k=0;k<34;k++)rect(.084+k*.025,.752,rnd()*.021,.16,'#3f433d')
 }else if(id==='galSector'){
  rect(.03,.07,.94,.86,'#1c282f')
  rect(.08,.18,.05,.64,orange)
  text('G A L   /   03',.19,.42,.29,chalk,'left')
  text('M E S S    •    0 4',.19,.74,.134,'#9aa8a6','left','IBM Plex Mono')
 }else if(id==='brew'){
  text('LOCK CUP BEFORE BREW',.5,.51,.637,'#c8d4cd','center','IBM Plex Mono')
 }else if(id==='chart'){
  rect(0,0,1,1,'#0b171f')
  for(let i=1;i<30;i++)rect(i/30,.12,.0006,.786,'#192e37')
  for(let i=0;i<13;i++)rect(0,.12+i*.066,1,.0013,'#192e37')
  for(let i=0;i<570;i++)rect(rnd(),.125+.76*rnd(),rnd()*.0015,.002,'#74919c')
  ctx.save()
  ctx.beginPath();ctx.rect(0,.115*H,W,.77*H);ctx.clip()
  const cx=.322*W,cy=.546*H,r=.315*H
  // Shaded albedo globe on the navigation console. All terrain is synthetic.
  const tile=ctx.getImageData(0,0,W,H)
  const grid=Float32Array.from({length:65536},()=>rnd()-.5)
  function noise(x,y){
   const u=Math.floor(x),v=Math.floor(y),a=x-u,b=y-v
   const get=(i,j)=>grid[(i&255)+256*(j&255)]
   return (1-b)*((1-a)*get(u,v)+a*get(u+1,v))+b*((1-a)*get(u,v+1)+a*get(u+1,v+1))
  }
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const x=(i-cx)/r,y=(j-cy)/r,rr=x*x+y*y
   if(rr>1)continue
   const z=Math.sqrt(1-rr),u=Math.atan2(x,z)*3.1+9,v=Math.asin(y)*3.1+8
   let f=0
   for(let p=1;p<=64;p*=2)f+=noise(u*p,v*p)/p**.52
   const light=Math.max(0,-x*.73-y*.46+z*.44)**.65
   const dust=(.8+.66*f+.06*rnd())*light,ice=Math.max(0,Math.abs(y)+f*.055-.886)*4.1*light
   const haze=(1-z)**3.6*(.45+light)
   const k=4*(i+j*W)
   tile.data[k]=13+218*dust+112*ice+141*haze
   tile.data[k+1]=24+108*dust+171*ice+112*haze
   tile.data[k+2]=30+59*dust+194*ice+98*haze
  }
  ctx.putImageData(tile,0,0)
  for(const s of [-1,1]){
   ctx.strokeStyle=s===1?'#e98b59':'#79c1d0'
   ctx.lineWidth=1.6;ctx.beginPath()
   ctx.ellipse(cx,cy,r*(s===1?1.86:2.43),r*(s===1?1.15:1.55),-.368,0,Math.PI*2);ctx.stroke()
  }
  arc(.58,.47,.008,chalk,5)
  rect(.58,.469,.076,.003,chalk)
  text('R O C I',.603,.439,.029,chalk,'left','IBM Plex Mono')
  ctx.restore()
  rect(0,0,1,.094,'#233c46')
  text('SOL    /    TRANSIT',.028,.051,.05,cyan,'left')
  text('03     •     NAV',.965,.051,.041,orange,'right')
  rect(.684,.15,.29,.69,'#0c1d26')
  text('M A R S',.715,.236,.071,orange,'left')
  for(const [j,label] of ['MEAN RADIUS','GRAVITY','DAY LENGTH'].entries()){
   const y=.363+j*.146
   text(label,.716,y,.031,'#83a0af','left','IBM Plex Mono')
   text(['3 389.5 KM','3.71 M/S²','24 H  39 M'][j],.716,y+.053,.04,cyan,'left','IBM Plex Mono')
  }
  rect(.03,.926,.127,.013,orange)
  rect(.16,.926,.805,.013,'#436777')
 }else if(id==='pilotCard'||id==='shiftCard'){
  const pilot=id==='pilotCard'
  rect(.017,.018,.966,.97,pilot?'#263f4c':'#b8ab8b')
  const ink=pilot?'#d2d7cd':'#302e2a'
  text(pilot?'MARINER  /  04':'PUMP   •   06-B',.08,.16,.098,ink,'left','IBM Plex Mono',.82)
  rect(.075,.254,.85,.009,ink)
  if(pilot){
   arc(.44,.637,.281,'#c27c4b',9)
   for(let j=0;j<52;j++)rect(.084+.827*rnd(),.284+.644*rnd(),.006,.007,ink)
   for(let i=0;i<6;i++)arc(.44,.637,.2+i*.013,'#d7c593',4,.14+i*.34,.77+i*.34)
   text('M A R S',.694,.802,.071,ink)
  }else{
   for(let j=0;j<5;j++){
    const y=.357+j*.123
    rect(.097,y,.051,.041,'#715035')
    rect(.214,y,.311+rnd()*.252,.013,ink)
    rect(.214,y+.035,.177+rnd()*.281,.008,ink)
    if(j<3)text('✓',.806,y+.023,.074,'#274545')
   }
  }
  scrape(.03,.03,.92,.89,167)
 }else if(id==='montana'||id==='belt'){
  const earth=id==='montana'
  rect(0,0,1,1,'#cfc7ab')
  ctx.save()
  ctx.beginPath();ctx.rect(.04*W,.05*H,.92*W,.78*H);ctx.clip()
  const sky=ctx.createLinearGradient(0,0,0,.7*H)
  sky.addColorStop(0,earth?'#457996':'#09141e')
  sky.addColorStop(1,earth?'#ffd69b':'#254057')
  rect(0,0,1,1,sky)
  if(earth){
   arc(.74,.37,.075,'#fff6c1',.14*H)
   for(const [j,color] of ['#807883','#4c5961','#354543','#a79451','#73602e'].entries()){
    ctx.beginPath()
    for(let i=0;i<=W;i++){
     const x=i/W
     ctx.lineTo(i,H*(.35+.098*j+(.105-j*.021)*Math.sin(14*x+j)+.024*Math.sin(32*x+j*3)+rnd()*.018))
    }
    ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fillStyle=color;ctx.fill()
   }
   rect(.31,.58,.144,.084,'#96442b');rect(.35,.598,.032,.066,dark)
   rect(.297,.561,.17,.025,'#e4d3b1')
   for(let i=0;i<800;i++)rect(rnd(),.68+rnd()*.16,.004,.03*rnd(),'#ffdf8566')
  }else{
   for(let i=0;i<360;i++)rect(rnd(),rnd(),.003,.003+rnd()*.003,chalk)
   const rock=ctx.createRadialGradient(.21*W,.27*H,0,.51*W,.58*H,.45*H)
   rock.addColorStop(0,'#f2d6ad');rock.addColorStop(.52,'#89776c');rock.addColorStop(.69,'#1b2431');rock.addColorStop(1,'#0c1820')
   ctx.beginPath();ctx.arc(.5*W,.59*H,.397*H,0,2*Math.PI);ctx.fillStyle=rock;ctx.fill()
   for(let i=0;i<500;i++){
    const a=rnd()*6.28,r=rnd()*.366
    arc(.5+Math.cos(a)*r*H/W,.59+Math.sin(a)*r,.019*rnd(),'#080f193d',rnd()*5)
   }
   for(let i=0;i<170;i++)rect(.269+rnd()*.34,.57+rnd()*.12,.005,.006,rnd()<.6?'#ffbf6a':'#d0ecff')
  }
  ctx.restore()
  text(earth?'MONTANA   /   EARTH':'CERES   /   BELT',.5,.91,.072,dark,'center','IBM Plex Mono')
  scrape(0,0,1,1,320)
 }else if(/^seal[012]$/.test(id)){
  text(['S–03','S–04','S–05'][Number(id.at(-1))],.5,.52,.7,dark)
 }else if(id==='sealLog'||id==='marsMap'){
  const mars=id==='marsMap'
  rect(0,0,1,1,mars?'#964b32':'#cab68c')
  for(let i=0;i<20;i++){
   rect(i*.05,0,.002,1,'#26303b33');rect(0,i*.1,1,.004,'#26303b33')
  }
  if(mars){
   for(let i=0;i<16;i++){
    ctx.beginPath()
    for(let j=0;j<=200;j++){
     const a=j*Math.PI/100,r=.043+i*.026+.025*Math.sin(a*4+i*.12)+.01*Math.sin(a*13)
     ctx.lineTo((.65+r*.88*Math.cos(a))*W,(.51+r*Math.sin(a))*H)
    }
    ctx.lineWidth=1.5;ctx.strokeStyle='#ffcb86b0';ctx.stroke()
   }
   text('VALLES',.05,.2,.13,chalk,'left')
   text('MARINERIS',.05,.36,.13,chalk,'left')
   arc(.54,.42,.041,chalk)
  }else{
   text('S–04   /   PUMP',.06,.21,.17,dark,'left')
   for(let i=0;i<4;i++){
    arc(.147+i*.224,.54,.129,dark,6)
    if(i<3)text('×',.147+i*.224,.53,.28,'#973e26')
   }
  }
  scrape(0,0,1,1,155)
 }else if(id==='note'||id==='photo'){
  rect(0,.04,1,.96,id==='note'?'#ffcd79':'#d1cebb')
  if(id==='note'){
   text('BUY',.15,.239,.142,dark,'left')
   text('coffee!',.126,.529,.136,dark,'left')
   rect(.126,.663,.718,.015,'#974d26')
  }else{
   rect(.049,.091,.902,.736,'#436075')
   arc(.471,.53,.225,'#d7894f',76)
   rect(.049,.575,.902,.25,'#253441')
   for(let j=0;j<20;j++)rect(.05+rnd()*.82,.438+rnd()*.16,.033,.223,'#253441')
   text('MARINER',.5,.907,.08,dark)
  }
  rect(.36,0,.276,.115,'#a3afadbe')
 }else if(id==='enamel'){
  // Wear gathers at panel edges. Keep the centre under the stencil clean.
  for(let i=0;i<620;i++){
   const u=rnd(),v=rnd(),x=i%2?u:(u>.5?1:-1)*rnd()**3*.047+(u>.5?0:1)
   const y=i%2?(v>.5?1:-1)*rnd()**3*.046+(v>.5?0:1):v
   rect(x,y,.001+rnd()**4*.016,.0018+rnd()*.002,rnd()>.65?'#e7c7a263':'#1f1b1a65')
  }
  for(let j=0;j<125;j++){
   const x=rnd(),y=rnd()
   ctx.strokeStyle=j%3?'#1f17151a':'#ffe0b015'
   ctx.lineWidth=rnd()*1.8
   ctx.beginPath();ctx.moveTo(x*W,y*H)
   ctx.lineTo(x*W+Math.pow(rnd(),2)*51,y*H+5-rnd()*10);ctx.stroke()
  }
  for(const s of [-1,1]){
   const x=s>0?.94:.06
   for(let j=0;j<6;j++){
    const y=.124+j*.153
    arc(x,y,.014,'#28190978',4)
    rect(x-.004,y-.001,.008,.003,'#ffe8c48a')
   }
  }
 }else if(id.startsWith('pantry')){
  const i=+id.at(-1)
  rect(.024,.082,.942,.828,'#323736')
  rect(.047,.154,.023,.685,['#b6b495','#c26436','#bc9947','#7ab7b4'][i])
  text(['WATER','COFFEE','TOOLS','CUPS'][i],.11,.434,.33,'#eee8d5','left')
  text('G A L   /   0'+(i+1),.115,.722,.118,'#bbcbc5','left','IBM Plex Mono')
  for(let j=0;j<19;j++)rect(.744+j*.01,.58,.002+rnd()*.004,.197,'#bfcbc4')
  scrape(.03,.13,.9,.71,156)
 }else if(['hygiene','wash','washer','vac','used'].includes(id)){
  if(id==='used')rect(0,0,1,1,dark)
  text(({hygiene:'HEAD   02',wash:'LAUNDRY   /   HEAD   →',washer:'RINSE       00:18',vac:'VAC  /  READY',used:'SOILED'})[id],.514,.527,.538,id==='washer'||id==='vac'?cyan:chalk,'center','Russo One',.847)
  rect(.022,.18,.029,.641,id==='used'?orange:'#8bd7c4')
 }else if(id==='horse'){

  ctx.drawImage(mark,(W-H*.554)*.5,0,H*.554,H*.554)
  ctx.globalCompositeOperation='source-in';rect(0,0,1,1,chalk);ctx.globalCompositeOperation='source-over'
  text('R O C I N A N T E',.5,.733,.219)
  for(const s of [-1,1]){
   rect(.5+s*.293-.151,.296,.302,.008, chalk)
   rect(.5+s*.231-.089,.317,.178,.004, chalk)
   rect(.5+s*.35-.018,.264,.036,.009,chalk)
  }
  text('I N D E P E N D E N T   /   C O R V E T T E',.5,.929,.054,chalk,'center','IBM Plex Mono')
  ctx.globalCompositeOperation='destination-out';scrape(0,0,1,1,4600)
 }else if(id==='pump'){
  rect(0,0,1,1,'#0c1a21')
  rect(.03,.05,.94,.18,'#193d43')
  text('FLOW  /  STANDBY',.065,.149,.112,'#8dc9c9','left','IBM Plex Mono')
  text('0.0',.062,.492,.372,'#b5dfcd','left')
  text('mL/h',.784,.55,.129,'#77c0c3','center','IBM Plex Mono')
  for(let i=0;i<24;i++)rect(.07+i*.036,.749,.029,.087,i<4?'#dda169':'#27464b')
  rect(.07,.897,.81,.007,'#42636a')
 }else if(['trace','scan','parts','orbit'].includes(id)){
  rect(0,0,1,1,'#0b2029')
  const aqua='#80dcca',faint='#25505b'
  for(let i=1;i<32;i++)rect(i/32,.151,.001,.757,faint)
  for(let i=0;i<16;i++)rect(.03,.151+i/21,.94,.0017,faint)
  text(({scan:'IMAGING    /    REFERENCE',trace:'VITALS    /    SELF TEST',parts:'PUMP    /    06-B',orbit:'MARINER    /    TRANSFER'})[id],.033,.078,.069,cyan,'left','IBM Plex Mono')
  rect(.03,.144,.94,.005,aqua)
  if(id==='trace'){
   for(let j=0;j<3;j++){
    const hue=['#7bceaa','#efac78','#82badc'][j],y=.291+j*.252
    ctx.beginPath();ctx.strokeStyle=hue;ctx.lineWidth=3
    for(let i=0;i<720;i++){
     const a=i/143%1
     const v=[Math.sin(a*6.28)*.016+Math.exp(-((a-.34)**2)*811)*.102-Math.exp(-((a-.39)**2)*1101)*.059,
      .026*Math.sin(i/17)+.019*Math.sin(i/9),.048*Math.sin(i/62)][j]
     ctx.lineTo((.041+i*.00096)*W,(y-v)*H)
    }
    ctx.stroke()
    text(['ECG   /   II','SpO2','RESP'][j],.046,y-.084,.036,hue,'left','IBM Plex Mono')
    text(['BPM','%','RPM'][j],.938,y-.089,.036,hue,'right','IBM Plex Mono')
    text(['72','98','14'][j],.89,y+.012,.145,hue)
    rect(.774,y-.107,.002,.212,faint)
   }
  }else if(id==='orbit'){
   for(let i=0;i<133;i++)rect(rnd(),.169+rnd()*.751,.002,.003,cyan)
   for(let j=0;j<4;j++)arc(.394,.556,.112+j*.081,'#578493',2)
   arc(.39,.55,.067,'#fc9262',35)
   arc(.611,.73,.339,orange,4,3.04,5.658)
   text('SOL   119',.846,.31,.053,orange)
   text('MARS',.611,.568,.056)
  }else if(id==='parts'){
   for(let j=0;j<5;j++){
    const x=.146+.164*j
    arc(x,.539,.111,j===2?orange:cyan,5)
    arc(x,.539,.071,aqua,4)
    for(let n=0;n<6;n++)arc(x+.052*Math.cos(n*1.047),.539+.097*Math.sin(n*1.047),.009,cyan)
    text('0'+j,x,.825,.057)
   }
  }else{
   // Reference phantom. Vary cross sections along the axis. These are
   // generated calibration graphics, never patient data.
   rect(.022,.16,.956,.762,'#08151d')
   const mono='IBM Plex Mono'
   function section(x,y,r,z){
    ctx.save();ctx.translate(x*W,y*H);ctx.scale(r*H,r*H)
    const ellipse=(a,b,u,v,t,col)=>{
     ctx.beginPath();ctx.ellipse(a,b,u,v,t,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()
    }
    const scale=.9+.1*Math.sin(z*3)
    ellipse(0,0,1,.785,0,'#a8c1cb')
    ellipse(0,0,.98,.766,0,'#465f71')
    ellipse(0,.01,.916,.701,0,'#69818e')
    for(const side of [-1,1]){
     ellipse(.426*side,-.064,.343*scale,.559*scale,-.25*side,'#aac1c6')
     ellipse(.426*side,-.064,.311*scale,.524*scale,-.25*side,'#102732')
     for(let t=0;t<52;t++){
      const n=rnd()*Math.PI*2,dist=rnd()*.8
      ellipse(side*(.425+Math.cos(n)*.32*dist),-.07+Math.sin(n)*.47*dist,.009,.012,n,'#698593')
     }
     for(let t=0;t<7;t++)ellipse(.849*side*Math.cos(t*.436-1.3),Math.sin(t*.436-1.3)*.65,.035,.087,side*(t*.436-1.3),'#cadae0')
    }
    ellipse(0,.48,.167,.149,0,'#e1e9e9')
    ellipse(0,.48,.095,.089,0,'#829bab')
    ellipse(-.034,-.175,.159+.086*z,.28,-.38,'#839eaa')
    ctx.restore()
   }
   section(.312,.535,.364,.7)
   for(let j=0;j<4;j++)section(.682+.181*(j%2),.358+.301*Math.floor(j/2),.117,j*.35)
   text('AXIAL   /   024',.045,.21,.036,cyan,'left',mono)
   text('SIM    •    CALIBRATION',.946,.855,.036,aqua,'right',mono)
   for(let j=0;j<11;j++)rect(.055+j*.013,.858,.0016,j%5?.011:.022,aqua)
  }
  rect(.03,.952,.18,.012,aqua)
 }else if(id==='to03'||id==='ladder'){
  text(id==='to03'?'03':'↑ 02',.5,.32,.433)
  text(id==='to03'?'HAB  ↓':'↓ 04',.5,.754,.311,orange)
 }else if(['amos','alex','medbay','reserve','triage','pharmacy','bedA','bedB'].includes(id)){
  const signs={amos:'A. BURTON',alex:'A. KAMAL',medbay:'MED BAY',reserve:'BERTHS',triage:'EXAM',pharmacy:'MED STORES',bedA:'MED   /   01',bedB:'MED   /   02'}
  text(signs[id],.538,.539,.592,chalk,'center','Russo One',.792)
  rect(.024,.146,.039,.726,['amos','alex','reserve'].includes(id)?orange:'#63c8bb')
 }else if(id==='down'){
  text('04',.5,.31,.632);text('C A R G O',.5,.713,.152)
  text('▼',.5,.903,.134,orange)
 }else if(id==='passage'){
  text('HAB   /   CARGO',.372,.53,.592)
  text('↓ 04',.871,.53,.541,orange)
 }else if(id==='stripe'){
  rect(0,0,1,1,dark);ctx.transform(1,0,-.55,1,0,0)
  for(let i=0;i<14;i++)rect(i*.089,0,.044,1,'#efa430')
  scrape(0,0,1,1,360)
 }else if(id==='wear'){
  for(let s of [-1,1]){for(let j=0;j<390;j++){const t=6.28*rnd(),r=rnd()**1.5;scrape(.49+.12*r*Math.cos(t),.51+s*.351+.086*r*Math.sin(t),.014,.012,1)}}
  scrape(.328,.18,.31,.657,115)
 }else if(id==='stains'){
  for(let i=0;i<7;i++){
   const x=.119+rnd()*.746,y=.216+rnd()*.56
   arc(x,y,.066,'#54271251',2,1.08,2+4*rnd())
   arc(x+.0005,y+.001,.071,'#efe0b22b',2,.12,3.8)
   for(let j=0;j<11;j++)arc(x+.037*(rnd()-.5),y+.128*(rnd()-.5),rnd()*.002,'#4e231450',rnd()*2)
  }
  for(let j=0;j<1450;j++){
   const x=rnd(),y=rnd(),r=1+rnd()*3
   ctx.fillStyle=rnd()>.67?'#351f1420':'#f7d8b420'
   ctx.fillRect(x*W,y*H,r*r*r,.72)
  }
  for(let j=0;j<118;j++){
   const x=.048+rnd()*.904,y=.007+rnd()*.985,t=rnd()*2-1
   ctx.strokeStyle=j%3?'#231c181d':'#ffeecc39';ctx.lineWidth=rnd()*1.6
   ctx.beginPath();ctx.moveTo(x*W,y*H);ctx.lineTo(x*W+54*rnd(),y*H+31*t);ctx.stroke()
  }
  scrape(.07,.1,.79,.87,545)
 }else if(id==='glass'){
  const glass=ctx.createLinearGradient(0,0,W*.5,H)
  glass.addColorStop(0,'#9cc8d540')
  glass.addColorStop(.38,'#71899214')
  glass.addColorStop(.42,'#d7e3ed21')
  glass.addColorStop(1,'#25425334')
  rect(0,0,1,1,glass)
  rect(.028,.03,.212,.004,'#a9cbc984')
 }else if(id.startsWith('landing')){
  text('0'+id.slice(-1),.47,.5,.9)
  rect(.867,.136,.045,.728,orange)
  scrape(0,0,1,1,496)
 }else if(id.startsWith('lift')){
  text('LIFT',.27,.53,.734,cyan)
  text(id==='lift02'?'02   /   MED':id==='lift03'?'03   /   HAB':'04   /   CARGO',.738,.53,.348,chalk,'center','IBM Plex Mono',.45)
  rect(.02,.17,.041,.66,orange)
  rect(.483,.12,.005,.76,'#779692')
 }else if(['loops','filter','up04','isolate','spares05'].includes(id)){
  const signs={up04:'↑   04',loops:'L–02   RETURN    /    05    /    SUPPLY   L–01',filter:'F–05',isolate:'RESTRICTED',spares05:'SERVICE    /    SPARES     05'}
  if(id==='isolate'){
   rect(0,0,1,1,'#291810')
   for(let j=0;j<20;j++)rect(j*.05,.03,.029,.054,orange)
   text('ENGINEERING  •  05',.5,.30,.156,orange,'center','IBM Plex Mono')
   text(signs[id],.5,.61,.298,chalk)
   text('NO  THROUGH  ACCESS',.5,.868,.092,cyan)
  }else{
   rect(0,0,1,1,dark)
   rect(.022,.14,.034,.72,id==='filter'?'#b8df8f':id==='loops'?'#66dbea':orange)
   text(signs[id],.52,.52,.561,chalk,'center','Russo One',.86)
  }
 }else if(['plantView','buses','flowA','flowB'].includes(id)){
  const warm=id==='flowB',meter=id.startsWith('flow')
  rect(0,0,1,1,'#071c23')
  rect(.015,.018,.97,.131,'#1c373d')
  text(meter?'LOOP   /   0'+(warm?2:1):id==='buses'?'SERVICE BUS   /   B':'MARINER    /    05',.06,.087,.07,id==='buses'?'#ffad68':cyan,'left','IBM Plex Mono')
  for(let i=0;i<13;i++)rect(.06+i*.073,.224,.002,.49,'#224449')
  for(let i=0;i<8;i++)rect(.06,.224+i*.07,.878,.003,'#224449')
  if(meter){
   arc(.5,.492,.275,'#304950',16,2.38,7.045)
   arc(.5,.492,.275,warm?orange:cyan,13,2.38,warm?5.8:5.11)
   text(warm?'44°':'21°',.5,.498,.166)
  }else{
   for(let i=0;i<16;i++){
    const h=.14+.194*Math.abs(Math.sin(i*.32+(id==='buses'?0:1)))
    rect(.069+i*.055,.7-h,.039,h,i%6===0?orange:'#68bdb0')
   }
   text(id==='buses'?'B   /   28.1 V':'PWR   68 %',.08,.285,.087,chalk,'left','IBM Plex Mono')
  }
  rect(.05,.81,.9,.008,'#31535a')
  text(meter?'FLOW   •   STABLE':'LOAD    /    NOMINAL',.5,.898,.075,cyan,'center','IBM Plex Mono')
 }else if(['cabin','owners','head','plant','suits'].includes(id)){
  const signs={cabin:'CREW   /   03',owners:'CABIN   01',head:'HEAD',plant:'05   /   PLANT',suits:'EVA   /   SUITS'}
  text(signs[id],.5,.51,.59,chalk,'center','Russo One',.84)
  rect(.016,.16,.037,.68,orange)
 }else if(id==='cargo'){
  text('04',.49,.409,.95);text('C A R G O    /    A F T',.5,.916,.113)
  ctx.globalCompositeOperation='destination-out';scrape(0,0,1,1,2108)
 }else if(id==='lock'){
  text('AIRLOCK     /     01',.5,.53,.749);rect(.012,.138,.04,.728,orange);rect(.948,.138,.04,.728,orange)
 }else if(id==='outer'||id==='pressure'){
  rect(0,0,1,1,'#9b321a')
  text(id==='outer'?'▲  OUTER  •  SEALED':'▲  PRESSURE',.5,.536,.591)
 }else if(id==='coffee'){
  rect(0,0,1,1,'#101c22')
  rect(.026,.054,.948,.181,'#263941')
  text('GALLEY  /  BREW',.057,.154,.09,cyan,'left','IBM Plex Mono')
  text('READY',.945,.154,.088,'#99dcc2','right','IBM Plex Mono')
  text('92°',.058,.555,.429,chalk,'left')
  text('C',.35,.603,.183,orange,'left')
  text('BLACK   /   220 ML',.509,.465,.104,cyan,'left','IBM Plex Mono')
  text('CUP   01   LOCKED',.509,.65,.089,'#94b2b7','left','IBM Plex Mono')
  for(let i=0;i<42;i++)rect(.054+i*.0214,.843,.015,.045,i<37?orange:'#34535a')
 }else if(id==='tablet'){
  rect(0,0,1,1,'#0e1a20')
  rect(.032,.044,.937,.115,'#21363d')
  text('ROCINANTE    /    CABIN AIR',.058,.103,.057,cyan,'left','IBM Plex Mono')
  text('O2',.072,.365,.202,chalk,'left')
  text('20.9 %',.334,.372,.128,'#8bdac8','left','IBM Plex Mono')
  text('101.3 kPa',.932,.374,.07,cyan,'right','IBM Plex Mono')
  for(let j=0;j<6;j++)rect(.068,.54+.061*j,.864,.003,'#30434c')
  for(let i=0;i<140;i++){
   const y=.683+.058*Math.sin(i*.128)+.036*Math.sin(i*.54)+rnd()*.036
   rect(.069+.0061*i,y,.0064,.012,orange)
  }
  text('03     /     TREND    •    24 H',.069,.919,.046,cyan,'left','IBM Plex Mono')
 }else if(id==='heat'){

  rect(0,0,1,1,dark)
  for(let i=1;i<17;i++)rect(i/17,0,.001,1,'#294451')
  text('HEAT   /   03:00',.077,.158,.146,cyan,'left','IBM Plex Mono',.85)
  rect(.073,.287,.836,.009,cyan)
   for(let j=0;j<41;j++)rect(.084+j*.02,.76,.012,-.071-rnd()*.33,j<27?cyan:orange)
   rect(.084,.849,.336,.037,orange)
 }else if(id.startsWith('case')){
  rect(0,0,1,1,'#d7d2c2')
  rect(0,0,.098,1,['','#2a676a','#b46331','#46545a'][+id.at(-1)])
  text('C  /  0'+id.slice(-1),.53,.279,.375,dark)
  rect(.14,.491,.783,.013,dark)
  for(let i=0;i<47;i++)rect(.14+i*.0167,.588,rnd()*.014,.272,dark)
  scrape(0,0,1,1,288)
 }else if(id.startsWith('supplyDoor')){
  // Light stencil paint against the dark brushed steel. Keep the workshop
  // decals dark on their pale doors.
  rect(.052,.185,.896,.028,'#9bafb4')
  text('SUPPLY',.357,.574,.414,'#c7ceca','center','Russo One',.604)
  rect(.702,.386,.017,.38,'#d88751')
  text('0'+id.slice(-1),.85,.58,.395,'#d3d5ca','center','IBM Plex Mono',.182)
  scrape(.04,.16,.91,.64,111)
 }else if(id.startsWith('valve')){
  const i=+id.at(-1)
  rect(.028,.12,.042,.76,i<2?'#2a676a':'#9b4424')
  text(['L–02  /  A','L–02  /  B','L–01  /  A','L–01  /  B'][i],.535,.51,.52,'#222d34','center','Russo One',.86)
  rect(.11,.83,.84,.028,'#222d34')
 }else{
  const title=id.startsWith('bunk')?'BERTH  /  0'+id.slice(-1):id.startsWith('locker')?'L  /  0'+(2+Number(id.slice(6))):({service:'CAUTION',food:'RATIONS',stores:'SUPPLY'})[id]
  text(title,.5,.533,.532,'#28323a')
  rect(.05,.178,.9,.026,'#28323a')
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const material=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-.2,polygonOffsetUnits:-1,side:T.FrontSide})
 if(id==='airlock'||id==='interdeck'||id==='upperPanel'){
  material.userData.draw=state=>{
   pressureDisplay(state)
   tex.needsUpdate=true
  }
 }else if(id.startsWith('supplyDoor')){
  material.opacity=.82
 }else if(id==='horse'||id==='cargo'||id==='down'){
  material.opacity=id==='horse'?.83:.85
  material.color.set('#e5d7c6')
 }else if(['scan','trace','pump'].includes(id)){
  material.color.set('#ccdedf')
 }else if(id==='chart'||id==='tablet')material.color.set('#c6d6d7')
 else if(id.startsWith('lid')||id==='stripe'||id.startsWith('case')||id==='freight')material.opacity=.8
 return material
}

// Evaluate the view on the ray through the port. The planet stays at infinity
// when the observer steps sideways, including through the inner door's glass.
function exterior(){
 return new T.ShaderMaterial({
  vertexShader:`
   varying vec3 ray;
   varying vec2 pane;
   void main(){
    pane=uv;
    vec4 p=modelMatrix*vec4(position,1.);
    ray=p.xyz-cameraPosition;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 ray;
   varying vec2 pane;
   float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
   }
   float noise(vec2 p){
    vec2 a=floor(p),u=fract(p);
    u=u*u*(3.-2.*u);
    return mix(mix(hash(a),hash(a+vec2(1,0)),u.x),
               mix(hash(a+vec2(0,1)),hash(a+vec2(1,1)),u.x),u.y);
   }
   float terrain(vec2 p){
    float h=0.,scale=.5;
    for(int i=0;i<7;i++){
     h+=noise(p)*scale;
     p=mat2(1.69,1.22,-1.22,1.69)*p+vec2(7.2,3.);
     scale*=.52;
    }
    return h;
   }
   void main(){
    if(length(pane-.5)>.497)discard;
    vec3 dir=normalize(ray);
    vec2 stars=dir.xy*125.;
    float flux=hash(floor(stars));
    float dotSize=length(fract(stars)-.5);
    float star=smoothstep(.991,1.,flux)*exp(-dotSize*dotSize*150.);
    vec3 col=vec3(.0009,.0015,.0026)+star*vec3(.56,.68,.77);
    vec3 origin=normalize(vec3(.29,-.89,.59));
    float along=dot(origin,dir);
    float height=along-.684;
    if(height>=0.){
     float depth=sqrt(max(0.,along*along-.684*.684));
     vec3 normal=normalize((along-depth)*dir-origin);
     vec2 ground=normal.xz*vec2(14.,21.);
     float basins=terrain(ground);
     float dust=terrain(ground*vec2(4.,13.)+basins*5.);
     float relief=smoothstep(.22,.91,basins*.71+dust*.42);
     vec3 rock=mix(vec3(.094,.043,.028),vec3(.69,.304,.144),relief);
     float sun=max(0.,dot(normal,normalize(vec3(.85,.41,.26))));
     col=rock*(.11+sun*1.52);
     col=mix(col,vec3(.87,.51,.28),.32*exp(-depth*5.));
    }
    col+=vec3(.57,.4,.273)*exp(-abs(height)*270.);
    col*=1.-.56*smoothstep(.455,.5,length(pane-.5));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 })
}
