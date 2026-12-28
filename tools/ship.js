import {pillow,quilt,restraint,curtain,mattress} from './textiles.js'
import {doors} from '../src/privacy.js'
import {heights,hullLayers,gateLayers} from '../src/standard.js'
import {pad as cushion,box as b,cyl as c,group as G,harness,section,random as R,solid as S,label as L,ring,messDetail,tube as T,leaf,light} from './model.js'
const P=Math.PI,H=P/2
const black='10161c',rubber='202831/9',base='323e48',steel='657078/5',alloy='aab1ae/5',ivory='c2c2b8',white='ded9c8',rust='873f2b',red='b95127',gold='d69a45',teal='394947',cloth='3a4143/2'
const warm='ffcf91/1',cool='c5e1f4/1',mint='54e1c0/1'
const sides=[-1,1]
function handle(x,y,z,w,col=alloy,vertical=false){
 let u=vertical?0:w/2,v=vertical?w/2:0
 T([[x-u,y-v,z],[x-u,y-v,z+.062],[x+u,y+v,z+.062],[x+u,y+v,z]],.014,col,.028)
 for(const s of sides)b(x+u*s,y+v*s,z,.05,.058,.02,black,.006)
}
function bolts(x,y,z,w,h){
 for(let i of sides)for(let j of sides)c(x+i*w*.5,y+j*h*.5,z,.011,.006,base,H,0,6)
}
function vent(x,y,z,w,h){
 b(x,y,z,w,h,.02,black,.008)
 const n=Math.floor(h/.03)
 for(let i=0;i<n;i++)b(x,y-h/2+(i+.5)*h/n,z+.012,w-.04,.012,.02,steel,0,-.3)
}
function cabinet(x,y,z,w,h,col=ivory,id=''){
 b(x,y,z-.02,w-.012,h-.012,.048,col,.009)
 for(const side of sides){
  b(x+side*(w*.5-.049),y-h*.5+.042,z+.006,.04,.019,.009,steel,.003)
 }
 if(h>.35)bolts(x,y,z+.006,w-.088,h-.12)
 const a=y+(h/2-.078)*(h>.7?-1:1)
 b(x,a,z+.005,.245,.068,.018,base,.009)
 b(x,a,z+.016,.197,.028,.012,black)
 b(x,a+.014,z+.024,.198,.014,.013,alloy)
 b(x+.096,a,z+.026,.018,.03,.004,red)
 if(id)L(id,x,y,z+.0043,w*.6,Math.min(.2,h*.33))
}
function frame(x,z,w,h,y=0,col=steel,depth=1){
 for(const s of sides){
  const u=x+s*(w/2+.065)
  b(u,y+h/2,z,.135,h,.25*depth,black,.024)
  b(u,y+h/2,z,.115,h,.29*depth,col,.016)
  b(u,y+h*.47,z+.148*depth,.04,h*.78,.02,base,.008)
  b(u,y+.19,z,.155,.38,.32*depth,rubber,.02)
  b(u-s*.121,y+h-.081,z,.109,.346,.276*depth,col,.016,0,0,s*.785)
  for(const height of [.41,1.15,1.89]){
   b(u,y+height,z+.164*depth,.111,.094,.035,steel,.008)
   c(u,y+height,z+.184*depth,.024,.016,black,H,0,8)
   c(u,y+height,z+.192*depth,.015,.013,alloy,H,0,6)
  }
  for(const a of [.75,1.66])b(u,y+a,z+.15*depth,.114,.05,.024,gold)
 }
 b(x,y+h+.064,z,w+.32,.16,.29*depth,col,.024)
 b(x,y+h,z,w-.19,.041,.19*depth,black)
 b(x,y+.017,z,w,.032,.29*depth,alloy,.01)
}
function fixture(x,y,z,w,d,col,r,g,bl,aim=null){
 b(x,y+.035,z,w+.14,.105,d+.13,black,.04)
 b(x,y-.009,z,w+.06,.06,d+.052,alloy,.024)
 b(x,y-.036,z,w,.032,d,col,.014)
 light(x,y-.13,z,r,g,bl,w*.95,.02,d*.95,.6,aim)
}
function service(x,z,len,top=2.793){
 G(x,0,z,0,()=>{
  for(let i=0;i<5;i++){
   let u=(i-2)*.111
   c(u,2.66,0,.048,len,[steel,alloy,rust,steel,black][i],H,0,16,.048,Math.ceil(len/.48))
   for(let j of sides)c(u,2.66,j*len*.33,.054,.09,rubber,H)
  }
  // The cradle bears against all five runs. Hangers tie it to the liner.
  for(const a of [-.42,0,.42]){
   b(0,2.593,len*a,.64,.04,.055,base,.008)
   for(const side of sides){
    const u=side*.294
    b(u,(top+2.568)/2,len*a,.027,top-2.598,.042,steel,.004)
    b(u,top-.009,len*a,.087,.025,.095,alloy,.004)
    c(u,2.572,len*a,.016,.014,alloy,0,0,6)
   }
  }
 })
}
// Trim the interdeck skin and ribs around the continuous lift shaft.
function cutLift(x,y,z,w,h,d,mat,r=0){
 const left=x-w/2,right=x+w/2,back=z-d/2,front=z+d/2
 const a=Math.max(left,-1.73),b1=Math.min(right,-.21),c=Math.max(back,-1.9),e=Math.min(front,-.32)
 if(a>=b1||c>=e)return b(x,y,z,w,h,d,mat,r)
 for(const [x0,x1,z0,z1] of [[left,a,back,front],[b1,right,back,front],[a,b1,back,c],[a,b1,e,front]]){
  if(x1-x0>.002&&z1-z0>.002)b((x0+x1)/2,y,(z0+z1)/2,x1-x0,h,z1-z0,mat,r)
 }
}
function deck(lower){
 const y=lower?-3.2:0
 G(0,y,0,0,()=>{
 const height=lower?3.04:2.86
 // A single opening through both faces of the interdeck slab.
 function slab(x,z,w,d){
  if(!lower)cutLift(x,-.09,z,w,.118,d,rubber)
  else cutLift(x,3.015,z,w,.05,d,base)
 }
 slab(0,1.39,6.8,8.02);slab(0,-4.7,6.8,1.4);slab(-2.127,-3.31,2.546,1.38)
 if(!lower){
  // Recess the liner below the 12 mm deck plates and above the moving seal.
  b(.003,-.014,-3.31,1.714,.004,1.38,rubber)
  b(.003,-.157,-3.31,1.714,.015,1.38,rubber)
 }
 slab(2.92,-3.31,.96,1.38)
 if(lower){
  cutLift(0,-.09,0,6.8,.12,10.8,black)
  b(-.96,-.201,-1.11,1.67,.1,1.71,black)
 }
 else {
  for(const [x,z,w,d] of [[0,1.39,6.8,8.02],[0,-4.7,6.8,1.4],[-1.27,-3.31,4.26,1.38],[2.92,-3.31,.96,1.38]])
   cutLift(x,2.91,z,w,.1,d,rubber)
 }
 let xs=[-3.4,-2.31,-1.23,-.17,.86,2.44,3.4],zs=[-5.4,-4,-2.62,-1.31,0,1.35,2.7,4.05,5.4]
 for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
  const w=xs[i]-xs[i-1],d=zs[j]-zs[j-1],x=xs[i]-w*.5,z=zs[j]-d*.5
  if(i===5&&j===2)continue
  const pocket=!lower&&j===2&&(i===3||i===4)
  const thickness=pocket?.012:.046
  cutLift(x,-thickness/2,z,w-.009,thickness,d-.009,(lower?'414e59':['56616a','59646b','505c64'][(i+j)%3])+'/3',pocket?.005:.009)
  ;cutLift(x,height-.034,z,w-.018,.065,d-.016,lower?steel:'757e80',.014)
  if(i===5 && j!==3) {
   for(const side of sides){
    b(x+side*.612,height-.074,z,.029,.028,d-.09,black,.006)
    b(x+side*.612,height-.088,z,.013,.012,d-.104,steel)
   }
  }
  for(const s of sides){
   const inWell=(a,b)=>a> -1.76&&a<-.16&&b> -1.93&&b<-.29
   for(const t of sides){
    const u=x+s*(w/2-.057),v=z+t*(d/2-.055)
    if(!inWell(u,v))c(u,.001,v,.016,.002,rubber,0,0,8)
   }
   if(inWell(x+s*(w/2-.081),z))continue
   b(x+s*(w/2-.081),.001,z,.041,.002,.148,black)
   b(x+s*(w/2-.081),.002,z,.017,.002,.106,steel)
  }
 }
 if(lower)b(1.65,-.022,-3.31,1.57,.046,1.37,steel)
 for(const s of sides){
  if(s<0&&!lower){
   // Recess both banks into the hull to leave a usable aisle behind the shaft.
   G(-3.4,0,2.7,H,()=>sidewall(5.4,height,false))
   G(-4.045,0,-2.7,H,()=>sidewall(5.4,height,false))
   for(const z of [-5.4,0])b(-3.72,1.43,z,.65,2.86,.132,steel)
   for(const y of [-.06,2.92])b(-3.72,y,-2.7,.67,.12,5.4,base)
   for(const i of [-1,1])b(-3.713,.006,-2.7+i*2.568,.656,.03,.256,steel)
  }else G(3.4*s,0,0,-s*H,()=>sidewall(10.8,height,lower))
  if(s<0&&!lower){
   for(const [x,w] of [[-2.215,2.37],[1.735,3.33]])G(x,0,-5.4,0,()=>sidewall(w,height,false))
  }else if(lower&&s>0){
   for(const [x,w] of [[-1.7,3.4],[2.95,.9]])G(x,0,5.4,P,()=>sidewall(w,height,true))
  }else if(lower&&s<0){
   for(const side of sides){
    G(side*2.07,0,-5.4,0,()=>sidewall(2.66,height,true))
   }
   b(0,2.947,-5.4,4.7,.214,.23,base)
  }else G(0,0,s*5.4,s<0?0:P,()=>sidewall(6.8,height,lower))
  for(let z of [-4.06,-1.35,1.35,4.06]){
   service(s*2.7,z,2.69,lower?2.974:2.793)
   if(!lower&&s<0&&z<0)continue
   b(s*3.1,height-.3,z,.72,.127,2.67,base,.022,0,0,-s*.78)
  }
 }
 for(const z of [-4.05,-1.32,0,2.7,5.27]){
  cutLift(0,height-.15,z,6.69,.2,.17,base,.027)
  cutLift(0,height-.23,z,6.68,.065,.115,steel,.016)
  for(const s of sides){
   if(!lower&&s<0&&z<0)continue
   const x=3.19*s
   // The lining posts terminate on the sill and header of each service bay.
   // Preserve the full opaque wall behind the removable duct liner.
   const bay=lower?(s<0?Math.abs(z+.427)<2.845:Math.abs(z-1.738)<1.152):
      s>0&&Math.abs(z+2.852)<2.14
   if(!lower&&z===2.7){
    b(x,2.535,z,.23,.148,.22,base,.014)
    b(x-s*.1,2.535,z,.08,.148,.146,steel,.011)
    b(s*3.08,2.473,z,.52,.024,.25,steel,.005)
    b(s*2.96,2.59,z,.18,.36,.22,steel,.024,0,0,s*.8)
    continue
   }
   if(bay){
    for(const [a,d] of [[0,.5],[2.233,2.58]]){
     b(x,(a+d)/2,z,.23,d-a,.22,base,.019)
     b(x-s*.1,(a+d)/2,z,.08,d-a,.146,steel,.013)
     const end=a?2.226:.51
     b(s*3.13,end,z,.374,.026,.26,steel,.005)
     for(const side of sides)c(s*2.939,end,z+side*.09,.009,.012,rubber,0,H,6)
    }
   }else{
    b(x,1.29,z,.23,2.58,.22,base,.03)
    b(x-s*.1,1.29,z,.08,2.5,.146,steel,.02)
   }
   b(s*2.88,height-(bay?.395:.53),z,.24,bay?.784:1.15,.24,steel,.035,0,0,s*.8)
   b(s*2.85,height-.55,z,.26,.23,.26,red,.02,0,0,s*.8)
   b(x,.19,z,.41,.38,.34,rubber,.028)
  }
 }
 // Recessed transport rails and paint along the trolley lane.
 for(let x of [.87,2.43]){
  b(x,.002,lower?-.02:1.26,.072,.005,lower?5.08:7.6,black)
  b(x,.006,lower?-.02:1.26,.03,.004,lower?5.08:7.6,alloy)
  b(x+(x<1?-.083:.083),.003,lower?0:1.26,.036,.004,lower?5.12:7.59,lower?gold:red)
 }
 })
}
function sidewall(len,h,lower){
 b(0,h/2,-.057,len,h,.12,rubber)
 const n=Math.round(len/1.33),w=len/n
 for(let j=0;j<n;j++){
  const u=(j+.5)*w-len/2
  b(u,h/2,.037,w-.018,h-.13,.069,lower?steel:'b6bdba',.019)
  b(u,.89,.075,w-.016,.14,.014,lower?gold:rust)
  b(u,1.54,.085,w-.11,1.04,.04,lower?base:ivory,.014)
  bolts(u,1.54,.109,w-.21,.94)
  if(j%2===0)vent(u,.47,.091,w*.63,.26)
  else handle(u,.65,.1,.33)
 }
 b(0,.075,.117,len,.15,.1,base,.015)
}
function galley(){
 messDetail(true)
 // Pressure partition and open passage.
 for(const [x,w] of [[-1.275,4.25],[2.975,.85]]){
  b(x,1.422,0,w,2.845,.18,base)
  S(x,0,w,.34)
  b(x,1.25,-.11,w-.03,2.46,.074,steel,.024)
 }
 b(1.7,2.55,0,1.71,.56,.18,base)
 frame(1.7,0,1.54,2.22,0,alloy)
 b(1.7,2.413,.131,1.41,.234,.053,black,.018)
 // Bundled utilities run above the traffic envelope. Clamp feet attach to the ribs.
 for(const x of [.48,.54,.605]){
  c(x,2.61,2.695,.022,5.25,x===.54?rust:rubber,H,0,16,.022,12)
  for(const z of [.29,1.32,2.81,4.14,5.09]){
   c(x,2.61,z,.029,.04,alloy,H)
   b(x,2.71,z,.044,.171,.033,base,.004)
  }
 }
 for(const s of sides){
  b(1.7+s*.957,1.33,.15,.168,2.25,.134,rubber,.017)
  for(const y of [.51,1.014,1.61,2.153]){
   b(1.7+s*.957,y,.218,.153,.078,.04,steel,.007)
   c(1.7+s*.957,y,.239,.019,.012,black,H,0,6)
  }
 }
 L('passage',1.7,2.415,.1582,1.29,.17)
 b(1.7,2.23,.155,1.12,.021,.029,cool)
 light(1.7,2.181,.155,.62,1.07,1.62,1,.02,.055,.4,[0,-1,.36])
 for(let s of sides)handle(1.7+s*.966,1.29,.233,.61,gold,true)
 // Rust enamel mess bulkhead with ship insignia.
 G(-1.19,0,0,0,()=>{
  b(0,1.45,.111,3.56,2.62,.08,rubber)
  for(let s of sides){
   let u=s*1.548
   b(u,1.425,.167,.42,2.49,.065,base,.016)
   vent(u,1.393,.212,.31,.277)
   b(u,2.14,.209,.118,.618,.04,black,.012)

   b(u,2.14,.21,.031,.492,.05,warm,.014)
   light(u,2.14,.268,.23,.117,.05,.03,.5,.025,.32,[0,0,1])
   bolts(u,1.54,.207,.28,1.94)
  }
  b(0,1.42,.156,2.64,2.39,.076,'743220/6',.019)
  L('enamel',0,1.758,.19445,2.629,1.227)
  for(const s of sides){
   b(s*1.087,1.765,.21,.023,1.144,.034,base,.004)
   for(let j=0;j<7;j++)b(s*1.088,1.26+j*.168,.23,.033,.024,.016,steel)
   T([[s*1.303,2.453,.332],[s*1.303,2.467,.369],[s*1.303,2.548,.369],[s*.86,2.548,.369],[s*.86,2.716,.369]],.015,black,.038)
  }
  for(const s of sides){
   b(s*.815,2.491,.325,.174,.059,.013,steel)
   b(s*.815,2.491,.335,.123,.032,.011,rubber)
  }
  bolts(0,1.69,.198,2.53,1.59)
  L('horse',0,1.792,.1947,1.926,.817)
  for(const s of sides){
   b(s*1.173,1.762,.196,.035,1.105,.014,'582f23',.007)
   b(s*1.172,1.762,.207,.013,1.048,.013,steel,.006)
   for(let j=0;j<4;j++)c(s*1.266,1.206+j*.345,.198,.013,.012,alloy,H,0,6)
   b(s*.764,1.239,.199,.873,.012,.014,'572f26')
   L('fasteners',s*.994,1.318,.1947,.237,.089)
  }
  b(0,1.151,.23,2.664,.073,.06,base,.009)
  b(0,2.336,.203,2.565,.021,.022,black,.006)
  b(0,2.494,.234,3.36,.157,.171,rubber,.019)
  b(0,2.402,.289,2.54,.026,.067,warm)
  light(0,2.303,.39,.57,.281,.117,2.44,.025,.064,.32,[0,-1,-.38])
  // Segmented reading lights tucked beneath the grip channel.
  for(const a of sides){
   b(.884*a,1.148,.254,.754,.057,.058,steel,.016)
   b(.884*a,1.119,.262,.652,.013,.033,warm)
   light(.884*a,1.081,.382,.135,.071,.032,.64,.018,.02,.116,[0,-1,.45])
   b(1.517*a,1.79,.215,.265,.123,.02,steel,.006)
   L('galSector',1.517*a,1.79,.2254,.238,.091)
  }
  // wraparound crash cushions
  bench(.345,.584,2.78)
  cornerSeat()
  S(-1.435,1.526,.64,1.6)
  G(-1.711,0,1.675,H,()=>bench(0,.28,1.432))
  S(0,.6,3.47,.66)
  b(0,.777,1.526,1.922,.097,1.04,black,.048)
  b(0,.825,1.526,1.94,.043,1.062,'74573e/4',.016)
  b(0,.779,1.526,1.932,.017,1.056,alloy,.006)
  S(0,1.526,1.94,1.07)
  for(let s of sides){
   const x=.618*s
   b(x,.389,1.526,.142,.743,.454,steel,.022)
   b(x,.4,1.753,.088,.427,.021,rubber,.009)
   b(x,.726,1.526,.22,.077,.79,rubber,.018)
   for(const side of sides){
    b(x+side*.087,.422,1.526,.038,.586,.225,base,.01)
    b(x+side*.109,.422,1.526,.008,.342,.143,steel)
    c(x+side*.112,.66,1.526,.03,.013,alloy,0,H,8)
   }
   b(x,.425,1.764,.038,.328,.017,alloy,.004)
   for(const t of sides){
    b(x,.16,1.526+t*.24,.203,.096,.092,base,.014)
    c(x,.167,1.526+t*.289,.027,.014,alloy,H,0,6)
   }
   for(const t of sides)c(x+t*.149,.131,1.756,.022,.02,black,0,0,6)
   b(x,.061,1.526,.437,.118,.704,base,.036)
   b(x,.123,1.526,.34,.041,.594,alloy,.018)
   handle(x,.753,2.045,.32)
  }
  for(let x of [-.61,.26])G(x,0,2.513,0,()=>{
   S(0,0,.636,.59)
   c(0,.208,0,.113,.41,base);c(0,.048,0,.281,.084,rubber)
   b(0,.426,0,.642,.144,.552,'384b4d/7',.064)
   b(0,.41,0,.646,.012,.551,'1e282a/2',.005)
   b(0,.58,.233,.614,.453,.11,base,.045,-.1)
   b(0,.622,.172,.581,.388,.098,'516365/7',.049,-.1)
   b(0,.772,.255,.47,.072,.077,'445355/7',.035,-.1)
   for(const a of sides){
    b(a*.257,.591,.128,.088,.302,.13,'364746/7',.04,-.1)
    b(a*.226,.718,.32,.052,.041,.018,rust,.008,-.1)
    b(a*.226,.718,.331,.033,.01,.004,red)
   }
   handle(0,.689,.301,.237)
   b(0,.554,.298,.352,.102,.015,rubber,.012,-.1)
   for(const a of sides){
    b(a*.226,.621,.295,.043,.363,.028,'897752/8',.006,-.1)
    b(a*.226,.616,.315,.067,.067,.028,alloy,.007,-.1)
    b(a*.226,.616,.331,.04,.027,.014,rubber)
   }
   L('seat',0,.55432,.30623,.279,.059,0,-.1)
   for(const side of sides){
    b(side*.235,.607,.279,.059,.334,.024,steel,.009,-.1)
    for(const h of [.501,.71])c(side*.235,h,.316+(h-.6)*.1,.014,.015,black,H,0,6)
    b(side*.268,.497,-.019,.051,.021,.375,'514a3e/8',.009)
    b(side*.276,.509,.121,.07,.031,.083,steel,.011)
   }
   c(0,.223,0,.119,.078,alloy)
   ring(0,.084,0,.209,.02,steel,H)
  })
  for(const x of sides){
   b(x*.944,.852,1.526,.021,.019,.947,steel,.008)
   b(0,.852,1.526+x*.503,1.847,.019,.022,steel,.008)
  }
  mug(-.675,1.811,'dac7a4/6');mug(.554,1.317,'28605f/6');mug(-.497,1.241,'ad4b27/6')
  G(.292,.859,1.793,-.22,()=>{
   b(0,0,0,.381,.023,.24,rubber,.011)
   for(const side of sides)b(side*.185,0,0,.024,.037,.14,steel,.006)
   L('tablet',0,.013,0,.352,.214,0,-H)
   light(0,.026,0,.004,.012,.016,.323,.012,.19,0,[0,1,0])
  })
  for(let j=0;j<3;j++){
   const x=-.076+j*.076
   c(x,.915,1.193,.031,.13,[white,red,base][j])
   c(x,.975,1.193,.028,.028,steel)
   c(x,.992,1.193,.025,.013,rubber)
   c(x,.946,1.193,.0313,.009,black)
  }
  b(0,.87,1.193,.277,.049,.11,steel,.01)
  b(0,.925,1.234,.261,.017,.013,alloy,.004)
  for(const side of sides)b(side*.124,.905,1.193,.018,.083,.101,base,.008)
  // Thin retaining rails, flush tiedowns and a folded cloth held under webbing.
  for(const a of sides)for(const d of sides){
   c(a*.897,.85,1.526+d*.455,.028,.008,steel,0,0,12)
   b(a*.897,.855,1.526+d*.455,.028,.003,.008,black)
  }
  G(-.22,.858,1.535,.12,()=>{
   for(let i=0;i<3;i++)b(0,.01*i,0,.25+i*.009,.019,.153,'878574/2',.009,0,.025*i)
   b(.036,.034,0,.049,.01,.182,teal,.004)
   for(const a of sides){
    b(.036,.013,a*.087,.049,.049,.013,base)
    b(.036,-.006,a*.095,.093,.018,.021,alloy)
    b(a*.104,.031,0,.008,.003,.147,rust)
   }
  })
  for(const a of sides){
   b(a*.838,.799,2.048,.163,.026,.014,base)
   for(let j=0;j<4;j++)b(a*.838+(j-1.5)*.032,.799,2.057,.011,.015,.008,alloy)
  }
  L('stains',0,.848,1.527,1.869,.996,0,-H)
  // Positive-lock recessed table edge and removable corner guards.
  for(const a of sides){
   b(.732*a,.813,2.055,.187,.041,.024,steel,.008)
   b(.732*a,.813,2.068,.117,.019,.004,black)
   b(.732*a,.813,2.071,.088,.008,.003,rust)
   b(.954*a,.799,1.526,.029,.03,.611,steel,.007)
  }
  // Task light with a ribbed suspension.
  for(let s of sides){
   b(s*.674,2.548,1.51,.049,.52,.123,base,.012)
   b(s*.674,2.46,1.51,.068,.101,.144,red,.014)
  }
  b(0,2.324,1.51,1.881,.122,.386,base,.045)
  b(0,2.298,1.51,1.862,.012,.394,steel,.005)
  for(const side of sides){
   b(side*.779,2.314,1.51,.074,.154,.417,rubber,.012)
   bolts(side*.779,2.323,1.723,.035,.062)
   c(side*.659,2.585,1.433,.013,.411,black)
   vent(side*.421,2.343,1.704,.433,.056)
  }
  // A louvred metal skirt shields the crew from the luminous face.
  for(const a of sides){
   b(0,2.244,1.51+a*.174,1.59,.046,.026,'332e2b/5')
   for(let i=0;i<23;i++)b((i-11)*.064,2.24,1.51+a*.19,.016,.063,.029,steel)
   T([[a*.722,2.657,1.589],[a*.722,2.509,1.589],[a*.6,2.44,1.589],[a*.6,2.383,1.589]],.014,rubber,.051)
  }
  L('lamp',0,2.34,1.708,.243,.047)
  fixture(0,2.225,1.51,1.642,.237,'ffbd77/1',5.63,3.77,2.23,[0,-1,0])
  // Small upper slots on the same pendant illuminate the ceiling cable tray.
  for(const s of sides){
   b(s*.282,2.389,1.51,.49,.011,.078,'e1c49c/1')
   light(s*.282,2.412,1.51,.118,.074,.042,.487,.012,.075,0,[0,1,.06])
  }
  // Partition the diffuser into four serviceable light cassettes.
  for(let i=-1;i<=1;i++)b(i*.41,2.17,1.51,.018,.019,.25,steel)
  for(let side of sides){
   b(0,2.173,1.51+side*.119,1.64,.026,.015,'61504a/5')
   b(.813*side,2.17,1.51,.028,.027,.265,rubber)
  }
 })
 // additional storage and food prep, both sides
 G(-3.39,0,1.482,H,()=>{
  b(0,1.711,.326,1.795,.928,.139,base,.04)
  b(0,1.711,.397,1.734,.871,.035,black,.016)
  L('chart',0,1.711,.4152,1.678,.809)
  light(.01,1.732,.511,.116,.348,.615,1.51,.64,.04,0,[0,0,1])
  for(const s of sides)b(.916*s,1.711,.333,.032,.771,.138,steel,.016)
 })
 // Leave the two corners clear for the drawers and the rear locker doors.
 const end=4.8, portStart=2.547, starboardStart=.224
 G(-3.39,0,(end+portStart)/2,H,()=>kitchen(end-portStart,false))
 G(3.39,0,(end+starboardStart)/2,-H,()=>kitchen(end-starboardStart,true))
 G(0,0,5.4,P,()=>{
  const pitch=.91
  for(let i=-2;i<3;i++){
   G(i*pitch,0,0,0,()=>{
    b(0,1.28,.225,pitch-.009,2.478,.34,base,.04)
    cabinet(0,1.376,.413,pitch-.025,1.776,steel,'stores')
    vent(0,2.372,.411,.671,.135)
    cabinet(0,.278,.405,pitch-.028,.36,alloy)
    S(0,.235,pitch,.481)
   })
  }
 })
 // Valance fixed to the top of the pantry. The lens faces the fronts
 // below the vent grille, leaving the full pull-out stroke unobstructed.
 b(0,2.537,4.934,4.491,.042,.289,base,.009)
 for(const x of [-1.5,0,1.5]){
  b(x,2.509,4.826,1.478,.018,.062,alloy,.004)
  b(x,2.496,4.826,1.425,.012,.049,'f4e1c4/1')
  light(x,2.461,4.806,.668,.611,.529,1.397,.017,.041,0,[0,-1,.29])
 }
 fixture(.38,2.662,4.102,1.188,.209,cool,1.14,1.67,2.19,[.34,-1,-.36])
 messDetail(false)
}
function cornerSeat(){
 // Shared pan between the two runs. One belt faces the table diagonally.
 const hide='71452d/7'
 b(-1.39,.203,.616,.68,.397,.674,base,.043)
 b(-1.39,.418,.616,.68,.076,.674,rubber,.032)
 cushion(-1.39,.452,.616,.677,.118,.671,hide,.048)
 // Two short returns terminate at a chamfered back, clear of the screen.
 for(const [x,z,r] of [[-1.153,.361,0],[-1.655,.85,H]]){
  G(x,0,z,r,()=>{
   b(0,.792,0,.209,.66,.142,hide,.049,-.08)
   b(0,.799,.068,.168,.414,.062,'405152/2',.029,-.08)
  })
 }
 G(-1.465,0,.549,P/4,()=>{
  b(0,.792,-.056,.544,.662,.135,'432f26/7',.048,-.085)
  for(let j=0;j<3;j++)cushion(0,.602+.151*j,.023-.013*j,.48,.15,.116,'405152/2',.046,-.085)
  b(0,1.044,-.047,.521,.16,.152,hide,.056,-.085)
  for(const a of sides){
   b(a*.148,.519,.219,.054,.014,.29,'3e4642/8',.005)
   b(a*.148,.531,.335,.067,.017,.041,steel,.004)
  }
  b(.148,.536,.242,.076,.028,.106,base,.009)
  b(.148,.553,.245,.048,.006,.056,red)
 })
}
function bench(x,z,w){
 b(x,.203,z,w,.397,.613,base,.042)
 b(x,.425,z,w,.078,.617,rubber,.036)
 const n=Math.round(w/.6),stride=w/n
 for(let i=0;i<n;i++){
  const u=x+(i+.5)*stride-w/2
  // Individual washable cushion covers fit over a dark moulded pan.
  const hide=['71452d/7','563f32/7','6d4332/7','674532/7','76482c/7','533c2a/7'][i%6]
  const insert=['364849/2','46595b/2','414c4c/2','344649/2','394648/2','485450/2'][i%6]
  cushion(u,.451,z,stride-.006,.12,.622,hide,.054,0,i)
  b(u,.779,z-.217,stride-.009,.692,.153,'362b26/7',.062,-.127)
  for(const a of sides){
   b(u+a*(stride/2-.063),.796,z-.152,.102,.626,.146,hide,.05,-.127)
   b(u+a*(stride/2-.115),.805,z-.109,.012,.513,.016,'392416/2',.005,-.127)
  }
  for(let j=0;j<3;j++)cushion(u,.599+j*.158,z-.151-j*.02,stride-.18,.162,.135,insert,.054,-.127,i+j)
  cushion(u,1.04,z-.183,stride-.058,.16,.165,hide,.069,-.127,i)
  b(u,.986,z-.105,stride-.091,.019,.017,'38241e/2',.008,-.127)
  for(const a of sides){
   b(u+a*.175,.52,z,.053,.016,.464,'3e4642/8',.005)
   b(u+a*.175,.521,z+.212,.06,.021,.036,steel,.005)
  }
  b(u+.175,.532,z+.124,.076,.032,.105,base,.009)
  b(u+.175,.549,z+.132,.049,.006,.053,red)
  b(u,.287,z+.309,stride-.027,.142,.016,rubber,.008)
  b(u,.286,z+.322,.192,.03,.013,steel)
  if(i%2===0){
   b(u,.152,z+.306,.359,.044,.042,rubber,.007)
   b(u,.138,z+.326,.288,.012,.017,'e39649/1')
   light(u,.111,z+.352,.067,.029,.009,.279,.008,.01,0,[0,-1,.85])
  }
 }
}
function mug(x,z,col,y=.848){
 // Rubber-lined magnetic sockets. A sliding latch secures the tapered base.
 c(x,y+.008,z,.098,.016,steel,0,0,32)
 c(x,y+.019,z,.084,.013,rubber,0,0,32)
 ring(x,y+.017,z,.087,.004,alloy,H)
 c(x,y+.043,z,.056,.042,alloy,0,0,28,.049)
 c(x,y+.103,z,.062,.105,col,0,0,32,.056)
 c(x,y+.063,z,.0578,.009,steel,0,0,28)
 c(x,y+.142,z,.062,.011,alloy,0,0,32)
 c(x,y+.156,z,.064,.016,black,0,0,32)
 c(x,y+.168,z,.059,.011,steel,0,0,32,.064)
 c(x,y+.174,z,.051,.003,rubber,0,0,32)
 b(x,y+.178,z+.011,.033,.009,.066,base,.004)
 b(x,y+.182,z-.006,.034,.007,.027,col,.003)
 for(const side of sides){
  b(x+side*.063,y+.029,z,.015,.029,.054,steel,.004)
  b(x+side*.066,y+.042,z,.022,.009,.041,gold)
 }
 T([[x+.054,y+.131,z],[x+.104,y+.13,z],[x+.097,y+.061,z],[x+.05,y+.047,z]],.009,col,.019)
 b(x+.1,y+.097,z,.022,.05,.024,rubber,.008,0,0,-.106)
}
function plant(x,y,z,s=1){
 c(x,y+.085*s,z,.109*s,.167*s,base,0,0,32,.077*s)
 c(x,y+.016*s,z,.104*s,.029*s,rubber)
 c(x,y+.044*s,z,.09*s,.014*s,steel)
 c(x,y+.165*s,z,.113*s,.034*s,steel)
 for(let i=0;i<4;i++)c(x,y+(.065+i*.018)*s,z,(.09+.0034*i)*s,.007*s,'5c6055/5')
 c(x,y+.14*s,z,.105*s,.014*s,'b96b39/6')
 c(x,y+.184*s,z,.099*s,.008,black)
 for(let i=0;i<29;i++){
  const a=R()*2*P,t=.21+R()*1.14,l=(.07+R()*.112)*s
  leaf(x+l*Math.sin(a)*Math.sin(t),y+.173*s+l*Math.cos(t),z+l*Math.cos(a)*Math.sin(t),.029*s,l,['536b39','799256','384f39','65783b'][i%4],t,a,0)
 }
}
function kitchen(w,main){
 const n=main?6:4,span=w/n
 b(0,.441,.4,w,.867,.696,base,.043)
 b(0,.908,.467,w+.016,.078,.796,alloy,.031)
 b(0,1.412,.174,w,.973,.128,steel,.026)
 b(0,2.1,.323,w,.721,.569,rubber,.032)
 S(0,.45,w,.875)
 for(let i=0;i<n;i++){
  let x=(i+.5)*span-w/2
  for(let j=0;j<3;j++)cabinet(x,.244+j*.253,.77,span,.253,j===2?steel:(i%3===0?'949d9c/5':alloy))
  cabinet(x,2.108,.63,span,.647,i===n-1?'7e3c2b/6':['abb2af/6','d3cab8/6','bcbeb4/6'][i%3],i===0?'food':'')
  if(main&&i===1){
   L('note',x-.135,2.079,.6343,.197,.256,0,0,.087)
   L('photo',x+.135,2.084,.6343,.218,.221,0,0,-.091)
  }
  if(i%2===0)handle(x,.91,.863,.42)
  b(x,1.365,.254,span-.016,.802,.057,i%2?base:rubber,.014)
  b(x,1.632,.296,span-.04,.043,.048,steel)
  if(main&&i===1){
   for(let j=-1;j<=1;j++){
    const u=x+j*.177
    b(u,1.436,.344,.136,.343,.094,['633b2c/2','565e59/2','9c8b67/2'][j+1],.015)
    b(u,1.487,.396,.118,.074,.009,ivory)
    for(let k=0;k<4;k++)b(u,1.467+k*.013,.402,.084-k*.008,.005,.004,base)
    b(u,1.61,.341,.054,.073,.102,alloy,.005)
   }
   b(x,1.324,.409,.637,.043,.021,steel)
   for(const a of sides)b(x+a*.311,1.324,.351,.033,.056,.148,steel)
  }
  for(const a of sides)b(x+a*(span*.5-.079),1.807,.64,.078,.022,.018,base)
  if(i>0&&!(main&&i===1))L('pantry'+(i%4),x,2.188,.6344,span*.691,.182)
 }
 // Cool work lighting above food prep, with a baffle at eye level.
 b(0,1.724,.53,w-.038,.044,.136,steel,.008)
 for(let i=0;i<n;i++){
  const x=(i+.5)*span-w/2
  b(x,1.693,.565,span-.034,.019,.071,'ddf3eb/1')
  light(x,1.658,.568,.703*span,.852*span,.935*span,span-.034,.012,.078,0,[0,-1,.16])
 }
 b(0,1.719,.606,w-.059,.043,.019,base)
 b(0,.073,.791,w-.083,.045,.066,rubber)
 for(const s of sides){
  b(s*w*.245,.054,.821,w*.4,.014,.021,'648994/1')
  light(s*w*.245,.047,.859,.041*w,.075*w,.106*w,w*.396,.009,.021,0,[0,-.55,1])
 }
 G(main?.59:-.51,.95,.426,0,()=>{
  b(0,.35,-.034,.714,.69,.272,black,.036)
  b(0,.534,.142,.733,.318,.261,main?rust:steel,.031)
  b(0,.546,.277,.53,.212,.025,rubber,.012)
  L(main?'coffee':'heat',0,.55,.2898,.492,.174)
  b(0,.039,.149,.71,.075,.434,base,.017)
  for(const s of sides){
   b(s*.29,.267,.103,.071,.481,.296,alloy,.022)
   c(s*.117,.364,.194,.04,.112,steel)
  }
  for(let i=0;i<16;i++)b((i-7.5)*.03,.079,.237,.013,.008,.167,steel)
  if(main){
   // Underside LED and a short guard keep the hot cup visible from the aisle.
   b(0,.377,.28,.451,.026,.097,base,.011)
   b(0,.36,.304,.403,.012,.026,'ffe6b4/1')
   light(0,.343,.315,.292,.172,.07,.387,.008,.02,0,[0,-1,-.38])
   mug(-.113,.211,white,.084)
   for(const s of sides){
    c(.117*s,.319,.194,.053,.029,alloy)
    c(.117*s,.291,.194,.023,.032,black)
    c(.117*s,.282,.194,.014,.026,alloy)
    c(.29*s,.337,.248,.021,.021,rubber,H)
   }
   for(let j=0;j<6;j++)b(-.318,.473+j*.029,.274,.047,.009,.009,black)
   b(0,.119,.342,.59,.049,.03,steel,.009)
   b(0,.119,.359,.29,.03,.006,rubber)
   L('brew',0,.119,.3623,.279,.026)
   for(let j=0;j<5;j++)b(.195-j*.035,.421,.277,.021,.013,.012,j===0?mint:steel)
   b(.263,.277,.256,.04,.172,.074,steel,.009)
   c(.263,.277,.302,.017,.041,gold,H)
  }
 })
 plant(w/2-.238,.95,.546,1.17)
 if(main){
  plant(-1.42,.95,.457,1.48);plant(-1.79,.95,.62,.75)
  b(-.52,.953,.509,.773,.021,.473,base,.01)
  b(-.52,.967,.509,.662,.018,.37,black,.009)
  T([[-.52,.965,.321],[-.52,1.287,.321],[-.52,1.287,.54],[-.52,1.189,.54]],.022,alloy,.095)
 }
 for(let i=0;i<4;i++){
  const x=w/2-.53-i*.118,y=.196+R()*.125
  c(x,.95+y/2,.482,.052,y,[ivory,red,base,teal][i])
  c(x,.96+y,.482,.049,.028,black)
  c(x,.93+y/2,.482,.053,.068,'cec6b1/6')
  c(x,.96+y/2,.482,.0533,.008,[teal,red,gold,base][i])
  c(x,.99,.482,.054,.015,steel)
  // Pad-printed contents on the individual tubes.
  L('tin'+i,x,.928+y/2,.5353,.047,.037)
  c(x,.97,.482,.061,.044,rubber)
 }
}
function quarters(){
 G(-4.035,0,-2.698,H,()=>{
  S(0,.723,4.83,1.377)
  b(0,1.239,.167,4.87,2.411,.15,base)
  for(let k of sides)for(let f of [0,1]){
   G(k*1.193,.165+f*1.143,0,0,()=>{
    b(0,0,.7,2.37,.144,1.198,alloy,.049)
    b(0,.138,.723,2.174,.154,.936,'929996/2',.07)
    const n=1+f+(k>0?2:0)
    pillow(-.773,.296,.748,.435,.693,n)
    G(0,0,.745,0,()=>quilt(.235,.303,1.467,.912,['','46545c/2','585645/2','51645f/2','405763/2'][n],[-.268,.394],n))
    for(const x of [-.268,.394]){
     restraint(x,.309,.745,.088,.948,.214,'675543/8')
     b(x,.101,1.235,.123,.079,.04,steel,.012)
    }
    curtain(.835,.047,1.261,.453,.984,n%2?'34494a/2':'3c5159/2',n)
    c(0,1.048,1.261,.013,2.24,steel,0,H,10)
    b(-.634,.859,.36,.778,.078,.147,base,.012)
    b(-.634,.826,.401,.71,.023,.084,warm,.006)
    // Personal elastic pocket above the mattress
    b(.292,.56,.339,.476,.249,.055,black,.022)
    b(.273,.664,.365,.249,.14,.026,n%2?rust:alloy,.01,0,0,-.087)
    b(.292,.52,.386,.473,.194,.034,cloth,.014)
    b(.292,.6,.41,.474,.032,.019,'938774/7')
    for(const a of sides)b(.292+.169*a,.525,.409,.022,.184,.023,rubber)

    b(0,.527,.278,2.274,.854,.09,rubber,.033)
    light(-.634,.775,.47,.585,.327,.164,.681,.019,.064,.176,[0,-.75,.661])
    handle(-.372,.033,1.303,.558,gold)
    L('bunk'+(1+f+(k>0?2:0)),.377,0,1.2997,.32,.052)
   })
  }
  for(const x of [-2.37,0,2.37])b(x,1.276,.717,.126,2.523,1.214,steel,.033)
  b(0,2.48,.731,4.88,.117,1.216,alloy,.032)
  for(const x of [-1.25,1.25])vent(x,2.48,1.344,.761,.092)
  for(const s of sides)c(s*.231,1.192,1.394,.026,2.366,alloy)
  for(let i=0;i<7;i++)b(0,.236+i*.294,1.399,.474,.048,.082,steel,.011)
 })
 fixture(-1.046,2.597,-2.62,.24,1.534,warm,1.36,.951,.683)
 fixture(1.576,2.594,-1.69,1.319,.15,cool,1.51,2.22,2.931)
 ladderWell(false)
 section(0)
 G(3.38,0,-2.852,-H,()=>conduit(4.05))
}
function conduit(len,signSide=1,sliding=false){
 // Terminate pipes and channel inside both 24 mm end cheeks.
 const run=len-.030
 b(0,1.376,.138,run,1.64,.15,black,.023)
 for(let i=0;i<7;i++){
  const y=.891+i*.154
  // Both ends are buried in the cheeks. Curves use baked vertex light,
  // so sample the exposed length as well as the two occluded end rings.
  const radius=i===3?.086:.052
  c(0,y,.263,radius,run,[alloy,steel,red,alloy,teal,steel,gold][i],0,H,16,radius,Math.ceil(run/.205))
  // Removable saddles inside the inspection opening. The narrow bay
  // with the sliding cover has its own cable clamps and unions.
  if(!sliding){
   const x=-len*.145
   const band=radius+.0025
   b(x,y,.228,.085,.064,.05,base)
   c(x,y,.263,band,.104,rubber,0,H,20)
   c(x,y,.263,band+.003,.078,steel,0,H,20)
   for(const a of sides)c(x+a*.035,y,.263,band+.0045,.009,alloy,0,H,20)
   b(x,y,.263+band+.006,.057,.032,.014,alloy,.004)
   c(x,y,.263+band+.017,.011,.01,base,H,0,6)
   // Double identification stripe on the line, clear of the handhold.
   const tag=len*.159
   c(tag,y,.263,radius+.0025,.076,ivory,0,H,24)
   c(tag+.05,y,.263,radius+.002,.011,ivory,0,H,24)
   b(tag,y,.263+radius+.002,.066,.032,.006,ivory)
   L('line'+i,tag,y,.263+radius+.00545,.063,.029)
  }
  for(let j of sides)c(j*len*.353,y,.263,i===3?.099:.063,.129,rubber,0,H)
 }
 for(let s of sides){
  b(s*(len/2-.012),1.368,.254,.024,1.668,.298,base,.006)
  b(s*len*.394,1.368,.378,len*.21,1.668,.057,steel,.028)
  if(!sliding || s>0)handle(s*len*.394,1.41,.414,.256)
  bolts(s*len*.394,1.368,.412,len*.21-.1,1.55)
  b(s*len*.248,1.364,.363,.066,1.622,.038,base)
  b(0,1.366+s*.841,.324,len,.063,.234,alloy,.015)
 }
 // Recessed inspection lights in the upper lip. Bay 04-B already has
 // a work light inside its sliding cover. Keep the centre clear there.
 if(!sliding){
  const half=len*.241-.047
  for(const side of sides){
   const u=side*(half*.5+.021)
   b(u,2.164,.402,half,.024,.062,rubber)
   b(u,2.149,.407,half-.02,.012,.042,cool)
   light(u,2.128,.414,.129*half,.177*half,.206*half,half-.03,.01,.021,0,[0,-1,-.28])
  }
 }
 const width=Math.min(.553,len*.21-.072)
 L('service',signSide*len*.394,1.832,.4068,width,width*.25/.553)
 S(0,.253,len,.445)
}
// The same indexed feet register with both the floor sockets and the lid below.
function crate(x,y,z,w,d,h,col,id){
 G(x,y,z,0,()=>{
  S(0,0,w+.207,d+.263)
  const shell=col.split('/')[0]+'/6'
  b(0,h*.5,0,w,h,d,shell,.042)
  b(0,h-.065,0,w+.02,.136,d+.02,base,.024)
  b(0,.066,0,w+.018,.136,d+.018,rubber,.026)
  b(0,h-.122,0,w+.024,.017,d+.026,black)
  b(0,h+.006,0,w*.51,.018,d*.81,shell,.008)
  L('lid'+id.at(-1),0,h+.0154,0,w*.409,.295,H,-H)
  for(const s of sides){
   for(const t of sides){
    const u=s*(w/2-.055),v=t*(d/2-.046)
    b(u,h/2,v,.144,h-.113,.134,base,.028)
    b(u,.002,v,.134,.101,.117,black,.012)
    b(u,.087,v+t*.059,.098,.119,.025,steel)
    c(u,.089,v+t*.076,.021,.013,alloy,H,0,6)
    b(u,h-.037,v,.149,.086,.14,steel,.009)
    b(u,h-.033,v+t*.073,.086,.014,.009,black)
   }
   G(0,0,s*d/2,s>0?0:P,()=>{
    b(0,h*.5,.014,w*.51,h*.59,.034,base,.014)
    b(0,h*.5,.037,w*.473,h*.526,.024,shell,.011)
    L(id,0,h*.393,.0493,w*.364,h*.219)
    b(0,h*.683,.054,.277,.097,.012,black)
    handle(0,h*.676,.061,.215)
    for(const t of sides)b(t*w*.18,.652,.022,.042,.101,.022,alloy)
   })
   G(s*w/2,0,0,s*H,()=>{
    b(0,h*.609,.01,.379,.144,.024,rubber,.01)
    bolts(0,h*.609,.027,.324,.082)
    handle(0,h*.609,.028,.24)
    L('freight',0,h*.321,.0003,.262,.111)
    L('wear',0,h*.609,.0003,.26,.327)
    for(let t of sides)b(t*d*.284,h*.51,.007,.062,h*.71,.05,base,.012)
   })
  }
 })
}
// One web per rail, continuous over the whole stack. Protect the two lid
// corners, lead the web out to the floor pin and keep hardware inside the shoe.
function tieDown(x,z,top){
 const web='c7772d/8'
 G(x,0,z,0,()=>{
  b(0,.012,0,.108,.024,.877,steel)
  b(0,top+.033,0,.064,.009,.654,web)
  for(const side of sides)G(0,0,0,side>0?0:P,()=>{
   b(0,top-.004,.293,.103,.065,.09,rubber,.014)
   const belt=(y1,z1,y2,z2)=>b(0,(y1+y2)/2,(z1+z2)/2,.064,Math.hypot(y2-y1,z2-z1)+.003,.009,web,0,Math.atan2(z2-z1,y2-y1))
   belt(top+.033,.325,top+.013,.35)
   belt(top+.013,.35,.08,.409)
   b(0,.032,.392,.123,.051,.098,base)
   for(const t of sides){
    b(t*.047,.065,.406,.019,.083,.061,alloy)
    c(t*.047,.083,.406,.016,.028,steel,0,H,8)
   }
   c(0,.08,.408,.013,.096,steel,0,H,10)
   const y=.329,at=.409-.059*(y-.08)/(top-.067)
   b(0,y,at,.099,.174,.029,black)
   for(const t of sides)b(t*.045,y,at+.021,.012,.16,.041,alloy)
   for(const level of [-.066,.017,.067])c(0,y+level,at+.026,.014,.105,steel,0,H,10)
   b(0,y-.015,at+.044,.071,.074,.014,alloy,0,-.17)
   b(0,y-.022,at+.054,.045,.02,.006,rust)
  })
 })
}
function cargo(){
 G(0,-3.2,0,0,()=>{
  S(1.65,-4.107,1.532,.28)
  b(1.65,1.491,-4.107,1.532,2.952,.28,base,.047)
  b(1.65,1.428,-3.933,1.422,2.765,.093,steel,.018)
  for(let s of sides){
   const rail=1.65+s*.596
   b(rail,1.594,-3.848,.123,2.488,.087,rubber,.016)
   for(let j=0;j<3;j++){
    const y=.806+j*.788
    b(rail,y,-3.799,.081,.752,.032,alloy,.011)
    b(rail,y,-3.78,.045,.695,.018,cool)
    light(rail,y,-3.732,.267,.484,.653,.047,.678,.025,.17,[0,0,1])
   }
   c(rail-s*.101,1.59,-3.853,.018,2.51,'a9572e/6',0,0,10)
   for(let j=0;j<4;j++){
    const y=.412+j*.788
    b(rail-s*.043,y,-3.83,.195,.054,.124,steel,.006)
    c(rail,y,-3.764,.016,.011,black,H,0,6)
   }
   b(1.65+s*.808,1.51,-3.123,.091,3.019,.113,steel,.019)
   S(1.65+s*.808,-3.123,.119,.149)
   handle(1.65+s*.808,1.012,-3.056,.676,gold,true)
  }
  hatchPanel(2.459,1.672,-3.041,'interdeck')
  b(1.65,.006,-2.527,1.6,.01,.101,rubber)
  L('stripe',1.65,.0113,-2.527,1.59,.099,0,-H)
  G(-3.38,0,-.427,H,()=>conduit(5.46))
  G(3.38,0,1.738,-H,serviceBay)
  for(let s of sides){
   for(let z of [-2.483,.622,2.227]){
    if(z<0&&s<0)continue // lift well
    const short=z<0,center=short?-2.05:z
    fixture(s*1.574,2.732,center,.272,short?.62:1.24,cool,short?1.28:2.14,short?1.72:2.838,short?2.16:3.396,[0,-1,0])
    for(let i of sides)b(s*1.574+i*.208,2.746,center,.057,.128,short?.85:1.546,base,.019)
   }
   for(let z of [-3.38,-1.16,.41,1.941]){
    b(s*2.868,.161,z,.343,.315,.26,base,.034)
    ring(s*2.765,.341,z,.086,.022,alloy,0,H)
   }
  }
  for(let x of [-2.218,-.552,.571]){
   cutLift(x,.005,-.825,.095,.01,7.53,black)
   for(let i=0;i<34;i++)cutLift(x,.012,-4.458+i*.22,.066,.015,.114,steel,.004)
  }
  // Outer size includes the handles and floor shoes. The highest stack stays under the luminaires.
  for(const [x,z,n,col] of [[-1.65,-3.38,2,steel],[-1.88,.55,2,rust],[-1.88,1.59,1,steel],[-.65,1.59,1,rust],[2.743,-.52,2,base]]){
   const width=x>0?.68:.97
   for(let j=0;j<n;j++)crate(x,.049+j*.877,z,width,.62,.822,j?rust:col,'case'+(1+(j+(z>0?1:0))%3))
   for(const side of sides)tieDown(x+side*width*.306,z,n*.877-.006)
  }
  G(1.25,0,3.29,P,()=>airlock())
 })
}
function hatchPanel(x,y,z,id){
 G(x,y,z,0,()=>{
  b(0,0,.046,.314,.4,.092,rubber,.023)
  b(0,.056,.096,.282,.242,.018,black,.009)
  L(id,0,.056,.1053,.253,.211)
  c(-.093,-.118,.11,.056,.051,black,H)
  c(-.093,-.118,.146,.043,.041,red,H,0,10)
  b(-.093,-.118,.169,.086,.016,.009,white,.004)
  L('equalize',.049,-.117,.0923,.141,.064)
  bolts(0,0,.098,.273,.355)
 })
}

function hatchCover(upper){
 section(upper?14:4)
 // Pocket cover. The ladder and both sets of grab irons terminate clear of the seal.
 for(const side of sides){
  b(side*.52,-.082,0,.532,.094,1.362,steel,.012)
  b(0,-.082,side*.463,.516,.094,.437,steel,.007)
  for(const face of sides){
   b(side*.274,-.082+face*.05,0,.063,.021,.62,rubber,.009)
   b(0,-.082+face*.05,side*.274,.498,.021,.063,rubber,.007)
   b(side*.693,-.082+face*.05,0,.038,.015,1.211,gold)
   b(side*.498,-.082+face*.05,0,.276,.014,1.108,base,.006)
   b(side*.498,-.082+face*.06,0,.242,.009,.994,steel,.003)
  }
 }
 L('glass',0,-.04,0,.486,.486,0,-H)
 L('glass',0,-.126,0,.486,.486,0,H)
 section(upper?17:3)
}

function airlock(){
 for(const [x,w] of [[-1.479,1.34],[1.661,1.718],[4.155,.99]]){
  S(x,0,w,.421)
  for(const face of sides)b(x,1.466,face*.153,w,2.963,.07,base,.009)
  for(let s of sides){
   b(x,1.421,s*.205,w-.061,2.598,.091,steel,.023)
   b(x,1.426,s*.258,w-.071,1.417,.035,rust,.014)
   bolts(x,1.426,s*.28,w-.156,1.336)
  }
 }
 b(0,2.636,0,1.641,.773,.351,base)
 for(const x of [-1.47,1.47])vent(x,2.415,.256,.851,.195)
 // Opposed jambs form a clear 236 mm slot through the bulkhead.
 for(const side of sides)G(0,0,0,side>0?0:P,()=>frame(0,.222,1.496,2.224,0,alloy,.63))
 b(0,2.491,.224,1.927,.29,.108,black,.034)
 L('lock',0,2.491,.2783,1.782,.22)
 L('cargo',1.994,1.388,.2758,.838,.581)
 b(3.09,2.632,0,1.142,.77,.41,base)
 frame(3.09,.01,1.14,2.22,0,steel)
 b(3.09,2.493,.19,1.32,.236,.071,black,.012)
 L('suits',3.09,2.493,.2258,1.18,.19)
 G(3.09,0,-1.88,0,()=>{
  fixture(0,2.56,.84,.83,.143,cool,1.04,1.6,2.14)
  for(const i of [-1,0,1]){
   const x=i*.76
   S(x,.29,.76,.58)
   b(x,1.24,.29,.748,2.48,.57,rubber,.025)
   cabinet(x,1.224,.58,.745,2.35,alloy)
   vent(x,1.981,.599,.51,.189)
   L('locker'+i,x,1.644,.5843,.516,.192)
   handle(x,1.123,.593,.349,gold,true)
  }
 })
 for(let s of sides){
  b(s*1.006,1.261,.29,.082,.92,.026,base)
  for(const y of [.868,1.653]){
   b(s*1.006,y,.309,.115,.118,.043,steel,.009)
   b(s*1.006,y,.334,.067,.058,.017,black)
  }
  b(s*1.473,2.249,.292,.763,.112,.084,black,.012)
  b(s*1.473,2.234,.336,.665,.038,.023,warm)
  light(s*1.473,2.168,.39,.56,.27,.112,.62,.042,.044,.19,[0,-.96,.28])
  handle(s*1.006,1.261,.337,.784,gold,true)
  L('wear',s*1.006,1.261,.2758,.306,1.069)
  b(s*.809,2.025,.345,.033,.187,.034,mint,.012)
  light(s*.809,2.025,.441,.038,.214,.19,.05,.385,.034,.32)
 }
 for(let s of sides)G(0,0,0,s===1?0:P,()=>{
  hatchPanel(s===1?-1.343:-.968,1.649,.2755,'airlock')
 })
 b(0,.014,.411,1.555,.028,.236,steel,.009)
 L('stripe',0,.0283,.411,1.494,.178,0,-H)
 section(2)
 // The inner pressure door has a clear sight line through its laminated pane.
 for(const [mid,height] of [[.602,1.164],[2.003,.436]]){
  b(0,mid,0,1.586,height,.103,steel,.011)
 }
 for(const side of sides)b(side*.541,1.484,0,.503,.601,.103,steel,.006)
 for(let s of sides)G(0,0,0,s===1?0:P,()=>{
  for(const a of sides){
   b(a*.521,1.114,.059,.468,2.11,.031,alloy,.012)
   b(a*.629,1.114,.077,.041,2.016,.005,rust)
   b(a*.566,1.114,.077,.012,2.016,.005,rust)
   bolts(a*.495,1.086,.081,.346,1.874)
   for(const level of [.538,1.391,1.921]){
    b(a*.715,level,.081,.077,.137,.018,rubber,.008)
    c(a*.714,level,.094,.024,.016,alloy,H,0,6)
   }
   b(a*.307,.353,.066,.562,.462,.035,base,.017)
   b(a*.307,.353,.088,.498,.403,.016,steel,.006)
   bolts(a*.307,.353,.098,.421,.329)
   b(a*.324,1.485,.077,.087,.73,.043,black,.018)
   b(a*.324,1.485,.1,.073,.73,.013,steel,.007)
   b(0,1.485+a*.337,.078,.61,.09,.042,rubber,.013)
   b(0,1.485+a*.337,.101,.59,.067,.013,steel,.008)
   bolts(0,1.485+a*.296,.11,.644,.044)
  }
  b(0,.573,.057,.571,1.098,.021,alloy,.005)
  b(0,1.994,.057,.571,.386,.021,alloy,.006)
  L('glass',0,1.485,.044,.579,.584)
  b(0,1.014,.078,.602,.119,.031,rust,.008)
  L('pressure',0,1.014,.0938,.55,.093)
  // Low-profile sliding panel. All moving parts stay in the door layer.
  for(const side of sides){
   b(side*.671,1.12,.077,.016,2.055,.009,rubber)
   b(side*.45,1.471,.079,.102,1.09,.011,steel)
   b(side*.45,1.478,.086,.073,.773,.008,base)
   for(let j=0;j<7;j++)b(side*.45,1.207+j*.088,.092,.057,.023,.005,rubber,0,0,0,side*.4)
   for(const y of [.763,1.04,1.94]){
    c(side*.45,y,.091,.029,.015,black,H,0,10)
    c(side*.45,y,.102,.018,.011,alloy,H,0,6)
   }
   for(let j=0;j<4;j++)c(side*.327,1.277+j*.141,.109,.012,.009,black,H,0,8)
   b(side*.637,1.134,.083,.045,.348,.009,rubber)
   b(side*.637,1.134,.09,.017,.26,.006,gold)
   b(side*.272,.674,.076,.524,.033,.016,base)
   b(side*.709,1.1,.08,.019,2.045,.011,black)
   b(side*.299,1.484,.092,.016,.587,.024,rubber)
  }
  b(0,1.993,.076,.452,.092,.016,base)
  L('lockSerial',0,1.993,.0844,.425,.078)
 })
 section(1)
 for(const x of [-1.306,1.306]){
  b(x,1.473,-2.253,.153,2.941,4.088,base,.027)
  S(x,-2.253,.176,4.088)
  G(x*.936,0,-1.163,x<0?H:-H,()=>{
   conduit(1.694,x<0?-1:1)
   for(const s of sides)b(.03,1.356+s*.363,.342,.065,.074,.25,base,.009)
   handle(.03,1.356,.466,.726,gold,true)
  })
 }
 b(0,-.06,-3.21,2.52,.092,2.22,black)
 b(0,2.99,-3.21,2.52,.143,2.22,base)
 for(let i=0;i<4;i++){
  const z=-2.11-.55*(i+.5)
  b(0,-.02,z,2.5,.04,.543,'47545b/3',.007)
  b(0,2.85,z,2.5,.141,.54,steel,.016)
  for(const a of sides){
   b(a*.827,.003,z,.067,.006,.529,gold)
   G(a*1.221,0,z,-a*H,()=>{
    b(0,1.41,.03,.536,2.726,.064,steel,.009)
    b(0,1.255,.067,.51,1.944,.042,ivory,.012)
    b(0,1.864,.092,.514,.074,.009,rust)
    bolts(0,1.246,.092,.443,1.831)
    if(i===1||i===3)handle(0,1.176,.104,.55,gold,true)
    vent(0,2.41,.085,.401,.15)
   })
  }
 }
 for(const s of sides)b(s*.97,1.45,-4.18,.56,2.93,.19,base)
 b(0,2.78,-4.18,1.54,.34,.19,base)
 G(0,0,-2.36,0,()=>{
 b(0,1.346,-1.79,1.556,2.671,.185,rubber,.062)
 S(0,-1.854,1.668,.393)
 // Recessed compression seal and fixed dogs on the external pressure hatch.
 b(0,1.271,-1.676,1.485,2.567,.132,alloy,.052)
 b(0,1.271,-1.658,1.45,2.517,.123,black,.046)
 b(0,1.271,-1.641,1.369,2.435,.112,'64717a/6',.045)
 for(const s of sides){
  b(s*.625,1.29,-1.575,.045,2.25,.027,steel,.008)
  for(const y of [.37,1.062,1.912,2.292]){
   b(s*.69,y,-1.592,.161,.169,.086,base,.012)
   b(s*.635,y,-1.537,.195,.089,.039,alloy,.012)
   c(s*.691,y,-1.51,.053,.025,rubber,H,0,12)
   c(s*.691,y,-1.491,.033,.019,steel,H,0,6)
   b(s*.567,y,-1.516,.03,.067,.006,'dc802e/6')
  }
  b(s*.51,.476,-1.568,.049,.714,.043,base)
  handle(s*.503,.484,-1.539,.429,gold,true)
  b(s*.514,2.235,-1.568,.044,.305,.042,base)
  // Recessed amber wash on the chamber side of the outer hatch.
  b(s*.881,1.504,-1.668,.123,1.163,.139,black,.014)
  b(s*.881,1.504,-1.593,.054,1.067,.019,warm)
  light(s*.853,1.504,-1.532,.216,.104,.038,.034,1.04,.023,.123,[-s*.83,0,.557])
 }
 b(0,.299,-1.565,.866,.294,.042,base,.018)
 b(0,.299,-1.541,.821,.253,.023,steel,.009)
 bolts(0,.299,-1.526,.742,.191)
 for(let i=-5;i<=5;i++)b(i*.059,.299,-1.525,.016,.155,.01,rubber)
 b(0,2.243,-1.569,.843,.154,.038,rubber,.014)
 L('lockSerial',0,2.243,-1.5496,.791,.112)
 c(0,1.444,-1.55,.563,.082,rubber,H,0,16)
 c(0,1.444,-1.511,.535,.053,alloy,H,0,48)
 c(0,1.444,-1.485,.471,.035,black,H,0,48)
 ring(0,1.444,-1.473,.457,.012,'b7804e/5')
 ring(0,1.444,-1.451,.431,.019,steel)
 for(let i=0;i<24;i++){
  const t=i*P/12,x=.502*Math.sin(t),y=1.444+.502*Math.cos(t)
  c(x,y,-1.48,.021,.013,base,H,0,10)
  c(x,y,-1.47,.014,.011,alloy,H,0,6)
 }
 L('space',0,1.444,-1.441,.83,.83)
 L('outer',0,.681,-1.5846,.817,.149)
 fixture(0,2.565,-.61,1.187,.216,cool,1.685,2.48,3.04,[0,-1,0])
 })
 fixture(0,2.503,-.983,1.144,.156,warm,2.135,1.183,.61,[0,-1,0])
}
// Access panel on the port side of the cargo lane. Both rails extend past
// the opening so the captive cover can slide clear without blocking the aisle.
function serviceBay(){
 conduit(2.078,1,true)
 for(const s of sides){
  for(const side of sides)b(side*.826,1.36+s*.743,.429,.117,.05,.077,steel,.007)
  b(0,1.36+s*.743,.49,2.067,.056,.104,base,.012)
  b(0,1.36+s*.743,.546,2.063,.021,.015,alloy)
 }
 for(let i=0;i<5;i++){
  const x=-.219+i*.045
  const bend=2.131-i*.041
  if(i){
   c(.478,bend,.394,.019,.032,rubber,0,H,12)
   c(.486,bend,.394,.0195,.012,alloy,0,H,12)
  }
  T([[x,.564,.394],[x,bend,.394],[i ? .505 : .512,bend,.394]],.015,[black,rust,steel,black,gold][i],.075)
 }
 for(const y of [.793,1.14,1.758]){
  b(-.131,y,.417,.249,.048,.025,alloy,.006)
  for(const s of sides){
   b(-.131+s*.128,y,.312,.023,.042,.212,steel,.004)
   c(-.131+s*.113,y,.431,.011,.006,base,H,0,6)
  }
 }
 for(const y of [.891,1.353,1.815]){
  c(.165,y,.263,y===1.353?.102:.069,.148,steel,0,H,8)
  for(const s of sides)c(.165+s*.066,y,.263,y===1.353?.109:.075,.023,alloy,0,H,8)
 }
 b(.161,1.353,.379,.235,.114,.037,rubber,.009)
 L('loop',.161,1.353,.3978,.208,.089)
 b(.509,2.027,.399,.036,.172,.042,base,.004)
 b(0,2.079,.44,.556,.022,.053,base,.005)
 b(0,2.058,.44,.53,.024,.044,cool)
 light(0,1.98,.464,.16,.28,.36,.484,.024,.04)
 S(0,.542,2.08,.182)
 section(5)
 b(0,1.36,.497,.636,1.426,.064,base,.023)
 b(0,1.36,.535,.593,1.394,.027,'647980/5',.012)
 b(0,1.892,.552,.593,.122,.009,rust)
 L('panel',0,1.892,.5568,.534,.097)
 bolts(0,1.36,.55,.528,1.32)
 vent(0,.94,.552,.422,.179)
 handle(.166,1.386,.554,.298,gold,true)
 for(const y of [.7,2.02])b(0,y,.55,.143,.029,.022,black,.005)
 section(1)
}

function workshop(){
 // Coordinates are relative to the workbench wall. The doorway at z=3.8
 // lines up with the gap between the cargo racks and the ladder.
 G(0,-3.2,-9.2,0,()=>{
  for(const s of sides){
   G(s*2.35,0,1.9,-s*H,()=>sidewall(3.8,2.84,false))
   S(s*2.31,1.9,.26,3.8)
   G(s*1.545,0,3.8,P,()=>sidewall(1.61,2.84,true))
   S(s*1.52,3.8,1.78,.31)
   handle(s*.9,1.34,3.954,.686,gold,true)
   G(0,0,3.8,P,()=>handle(s*.9,1.34,.16,.686,gold,true))
   service(s*1.84,1.9,3.8,2.78)
   for(const z of [.29,1.89,3.56]){
    b(s*2.16,1.36,z,.187,2.72,.133,steel,.019)
    b(s*2.028,2.46,z,.19,.85,.138,base,.021,0,0,s*.71)
   }
  }
  b(0,2.547,3.8,1.5,.616,.194,base)
  frame(0,3.8,1.32,2.207,0,alloy)
  for(const angle of [0,P])G(0,0,3.8,angle,()=>{
   b(0,2.493,.114,1.56,.263,.083,black,.021)
   L(angle?'return':'workshop',0,2.493,.1558,1.446,.208)
   b(0,2.197,.079,1.077,.026,.067,warm)
  })
  light(0,2.11,3.822,.69,.476,.32,1,.04,.12)
  // Cut both the wearing surface and the structural substrate around the trunk.
  function plate(x,y,z,w,h,d,m){
   const l=x-w/2,r=x+w/2,n=z-d/2,f=z+d/2
   const slice=(a,c,q,v)=>{if(c>a&&v>q)b((a+c)/2,y,(q+v)/2,c-a,h,v-q,m)}
   slice(l,Math.min(.56,r),n,f)
   slice(Math.max(l,1.51),r,n,f)
   const left=Math.max(l,.56),right=Math.min(r,1.51)
   slice(left,right,n,Math.min(f,2.02))
   slice(left,right,Math.max(n,2.97),f)
  }
  plate(0,-.074,1.9,4.7,.095,3.8,rubber)
  b(0,2.89,1.9,4.7,.11,3.8,base)
  for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
   const x=i*1.56,z=(j+.5)*3.8/3
   plate(x,-.018,z,1.55,.036,1.259,'4c5d63/3')
   b(x,2.81,z,1.54,.06,1.24,steel,.014)
   for(const s of sides){
    if(i===1&&s===-1&&j===1)continue
    b(x+s*.695,.001,z,.055,.003,.18,black)
    b(x+s*.695,.004,z,.026,.004,.141,steel)
   }
  }
  b(-.694,.003,2.386,.039,.004,2.45,gold)
  b(.445,.003,2.386,.039,.004,2.45,gold)
  for(const s of sides){
   section(31)
   b(1.035+s*.509,-.18,2.495,.068,.40,1.086,steel)
   b(1.035,-.18,2.495+s*.509,.949,.40,.068,steel)
   section(1)
   b(1.035+s*.519,.023,2.49,.033,.014,1.045,gold)
   // Guard handles flank the approach, outside the sliding cover.
   const z0=2.495+s*.578
   if(s<0){
    T([[1.598,.02,z0],[1.598,.923,z0],[1.13,.923,z0],[1.13,.118,z0],[1.598,.118,z0]],.024,gold,.095)
    b(1.598,.056,z0,.104,.106,.086,base,.01)
    b(1.598,.118,z0,.078,.064,.074,steel,.009)
   }else{
    T([[1.13,.02,z0],[1.13,.923,z0],[1.598,.923,z0],[1.598,.02,z0]],.024,gold,.104)
    for(const x of [1.13,1.598])b(x,.043,z0,.104,.079,.081,base,.01)
   }
  }
  section(30)
  b(1.035,.035,2.495,.994,.027,.994,base,.009)
  b(1.035,.051,2.495,.901,.007,.906,steel)
  for(const a of sides)b(1.035,.056,2.495+a*.334,.64,.003,.044,gold)
  L('plant',1.035,.0549,2.495,.71,.26,0,-H)
  section(1)
  fixture(0,2.718,2.49,1.615,.224,cool,2.5,3.45,3.92)
  sidewall(4.7,2.84,true)
  b(0,1.308,.179,4.22,2.543,.167,base,.023)
  S(0,.455,4.19,.927)
  for(let i=-2;i<=2;i++){
   const x=i*.771
   b(x,.474,.518,.764,.848,.594,rubber,.019)
   for(let j=0;j<3;j++)cabinet(x,.232+j*.257,.849,.755,.251,j===2?rust:steel)
   cabinet(x,2.286,.597,.759,.47,alloy)
   b(x,2.286,.409,.768,.509,.306,rubber,.014)
   if(i%2===0)handle(x,.906,.906,.478)
  }
  b(0,.916,.549,3.97,.085,.729,alloy,.018)
  b(0,.965,.574,1.645,.015,.608,'274745/2',.006)
  b(0,2.02,.504,3.829,.054,.352,black,.009)
  b(0,1.984,.589,3.601,.028,.111,warm,.008)
  for(const s of sides)light(s*.88,1.907,.589,1.146,.734,.417,1.61,.025,.089,.29)
  // Removable tool cassette with spring clips and a replacement faceplate.
  b(-1.375,.983,.659,.901,.049,.424,base,.011)
  for(let i=0;i<4;i++){
   const z=.524+i*.09
   c(-1.27,1.04,z,.011,.526,alloy,0,H)
   c(-1.599,1.04,z,.032,.248,i===1?gold:rust,0,H)
   for(let j=0;j<4;j++)c(-1.684+j*.048,1.04,z,.034,.013,rubber,0,H)
   b(-1.353,1.032,z,.046,.048,.045,steel,.006)
  }
  b(-1.353,1.063,.659,.05,.016,.411,gold,.005)
  for(const a of sides)b(-1.353,1.036,.659+a*.193,.05,.06,.025,steel)
  b(1.405,.981,.65,.79,.045,.434,rubber,.014)
  for(let i=0;i<3;i++){
   const x=1.167+i*.235
   c(x,1.079,.65,.085,.155,i===1?teal:steel)
   c(x,1.16,.65,.091,.022,ivory)
   c(x,1.176,.65,.037,.012,base)
   for(const a of sides)b(x,1.092,.65+a*.098,.029,.181,.022,cloth)
   b(x,1.192,.65,.029,.019,.218,cloth)
  }
  // Instrument with a twin-trace display and knurled controls.
  b(0,1.553,.342,1.51,.754,.16,rubber,.042)
  b(-.124,1.553,.431,1.176,.663,.044,black,.021)
  L('scope',-.124,1.553,.4533,1.117,.605)
  for(let i=0;i<3;i++){
   c(.602,1.36+i*.189,.446,.069,.056,steel,H)
   c(.602,1.36+i*.189,.473,.05,.034,black,H)
   b(.602,1.386+i*.189,.492,.009,.031,.005,white)
  }
  // Restrained electronics tray with removable modules and two test leads.
  b(.03,1.012,.618,.655,.079,.384,rubber,.012)
  b(.03,1.054,.618,.615,.012,.348,'205142')
  for(let i=-2;i<=2;i++){
   b(.03+i*.108,1.073,.658,.079,.026,.109,black,.005)
   for(let j=0;j<6;j++)b(.03+i*.108,1.07,.613+j*.017,.092,.01,.006,alloy)
   c(.03+i*.108,1.082,.514,.026,.052,steel)
  }
  for(const s of sides){
   T([[s*.267,1.06,.754],[s*.282,1.167,.752],[s*.46,1.145,.627],[s*.406,1.104,.356],[s*.406,1.228,.356]],.011,s>0?red:black)
   b(s*.45,.989,.639,.106,.037,.106,steel,.006)
   b(s*.377,1.028,.642,.054,.101,.063,base)
   b(s*.354,1.083,.643,.118,.023,.039,gold)
  }
  for(let i=0;i<3;i++){
   const x=-1.674+i*.353
   b(x,1.57,.297,.319,.662,.069,steel,.019)
   for(let j=0;j<3;j++){
    const y=1.328+j*.21
    b(x,y,.398,.31,.168,.201,j===2?(i===1?alloy:rust):teal,.016)
    if(j===2)L('seal'+i,x,y,.5066,.18,.046)
    b(x,y,.502,.185,.049,.008,ivory)
    b(x,y+.066,.508,.29,.018,.032,alloy)
   }
  }
  for(const x of [1.052,1.57]){
   c(x,1.763,.393,.038,.308,alloy,H)
   for(let i=0;i<5;i++)ring(x,1.579,.323+i*.039,.209,.019,x>1.3?red:black)
   b(x,1.402,.419,.068,.091,.215,steel,.009)
  }
  G(-2.346,0,2.617,H,()=>conduit(1.234))
  G(2.346,0,2.616,-H,()=>{
   b(0,1.281,.284,1.244,2.433,.378,base,.04)
   for(const s of sides){
    cabinet(.303*s,1.374,.497,.598,1.845,'b2b6aa','stores')
    vent(.303*s,2.378,.498,.45,.126)
   }
   S(0,.293,1.258,.559)
  })
 })
}

export function build(){
 section(0);deck(false);galley();quarters();section(0);habitat();lift(0)
 section(1);deck(true);cargo();workshop();section(1);lift(1)
 driveService(0);driveService(1)
 section(13);G(0,heights[2],0,0,upperDeck);section(13);lift(2);privacyDoors()
 section(29);G(0,-6.4,0,0,machinery)
}

// The aft hab extension is reached through the former locker recess.
function habitat(){
 for(const s of sides){
  G(s*3.4,0,-7.3,-s*H,()=>sidewall(3.8,2.86,false))
  G(s*1.7,0,-9.2,0,()=>sidewall(3.4,2.86,false))
 }
 b(0,2.91,-7.3,6.8,.11,3.8,base)
 b(0,-.074,-7.3,6.8,.103,3.8,rubber)
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
  const x=(i-2.5)*6.8/6,z=-5.875-.95*j
  b(x,-.018,z,1.125,.036,.942,'515c60/3',.007)
  b(x,2.819,z,1.116,.081,.931,ivory,.012)
 }
 function wall(x,z,w,h=2.86){
  b(x,h/2,z,w,h,.105,steel,.016)
  S(x,z,w,.135)
  const n=Math.ceil(w/1.1)
  for(const s of sides)for(let i=0;i<n;i++){
   const a=x+w*((i+.5)/n-.5)
   b(a,h/2,z+.061*s,w/n-.018,h-.22,.028,ivory,.009)
   b(a,.78,z+.077*s,w/n-.018,.056,.005,teal)
   if(w/n>.4)bolts(a,1.44,z+.078*s,w/n-.14,h-.37)
  }
 }
 function port(x,z,w,label){
  frame(x,z,w,2.17,0,alloy)
  b(x,2.565,z,w+.14,.594,.136,base)
  b(x,2.456,z,w+.046,.241,.205,rubber,.009)
  if(label)L(label,x,2.456,z+.1028,w-.05,.184)
  b(x,2.17,z+.117,w-.184,.021,.06,warm)
  light(x,2.09,z+.116,.38,.237,.141,w-.2,.04,.05)
 }
 port(-.48,-5.4,1.10,'cabin')
 wall(-1.63,-6.4,3.54)
 wall(1.146,-6.4,.212)
 port(.59,-6.4,.9,'owners')
 G(-.05,0,-7.8,H,()=>{
  for(const s of sides)wall(s*.94,0,.92)
  port(0,0,.96)
 })
 G(1.25,0,-5.91,-H,()=>{
  wall(-1.173,0,1.506)
  port(0,0,.84,'head')
  wall(-2.659,0,1.27)
 })
 // Fold-down wash basin, mirror, hose and padded fixtures.
 G(3.235,0,-7.52,-H,()=>{
  S(0,.27,1.28,.58)
  b(0,.433,.28,1.24,.836,.54,base,.04)
  cabinet(0,.443,.555,1.19,.695,steel)
  b(0,.88,.34,1.29,.1,.713,white,.041)
  b(0,.934,.365,.893,.018,.49,steel,.009)
  b(0,.947,.365,.76,.012,.39,rubber)
  T([[0,.927,.142],[0,1.19,.142],[0,1.19,.372],[0,1.12,.372]],.021,alloy,.049)
  b(0,1.672,.085,1.182,.923,.13,base,.026)
  b(0,1.672,.16,1.074,.832,.032,'82999d/5',.014)
  b(0,2.106,.182,1.019,.044,.058,cool)
  light(0,2.036,.279,.56,.817,.94,1,.04,.04)
 })
 b(2.278,.456,-8.77,.758,.89,.608,base,.071)
 S(2.278,-8.71,.772,.969)
 b(2.278,.281,-8.444,.634,.55,.587,ivory,.09)
 b(2.278,.566,-8.433,.643,.071,.602,white,.033)
 handle(1.739,1.37,-9.04,.571,gold,true)
 b(2.83,1.81,-9.03,.116,.159,.178,steel,.016)
 b(3.038,1.382,-9.004,.112,.187,.221,alloy,.019)
 c(3.038,1.47,-8.896,.044,.219,steel)
 b(3.038,1.575,-8.861,.119,.122,.123,ivory,.031)
 T([[2.83,1.81,-9.03],[2.83,1.014,-8.975],[2.989,.91,-8.924],[3.038,1.364,-8.918]],.024,rubber,.101)
 fixture(2.19,2.62,-6.458,.84,.212,cool,1.27,1.61,1.86)
 fixture(-.417,2.601,-5.899,1.141,.189,cool,1.32,1.69,2.19)
 fixture(.595,2.59,-7.385,.181,1.02,warm,1.334,.856,.533)
 // Small receiving room with folding writing surface, lockers and family photographs.
 G(.575,0,-9.015,0,()=>{
  S(0,.192,1.083,.4)
  b(0,1.454,.061,1.071,2.522,.12,teal,.021)
  cabinet(0,1.971,.144,1.012,.887,ivory)
  b(0,.842,.201,1.046,.059,.438,alloy,.018)
  b(0,.874,.214,.441,.019,.294,black,.008)
  L('note',.232,1.33,.1214,.225,.198)
  L('photo',-.18,1.251,.1214,.317,.234)
  vent(0,.378,.137,.853,.165)
 })
 linenStore()
 G(-1.973,0,-7.738,0,()=>{
  S(0,0,2.04,1.36)
  b(0,.217,0,1.964,.419,1.264,teal,.061)
  for(const i of [-1,0,1])cabinet(.649*i,.221,.634,.633,.336,steel)
  b(0,.45,0,2.04,.066,1.36,alloy,.021)
  b(0,.556,0,2.023,.18,1.351,'b7b3a5/2',.085)
  for(const s of sides)pillow(-.745,.724,s*.335,.475,.601,2.6*s)
  quilt(.259,.777,1.464,1.303,'3f6366/2',[.025,.681],.75)
  for(const x of [.025,.681]){
   restraint(x,.782,0,.081,1.35,.266,'885333/8')
   for(const a of sides){
    b(x,.516,a*.682,.114,.081,.026,alloy,.01)
    b(x,.787,a*.59,.101,.023,.081,steel,.006)
    b(x,.802,a*.59,.067,.012,.048,rubber)
   }
  }
 })
 G(-3.235,0,-7.738,H,()=>{
  b(0,1.046,.042,2.398,1.369,.085,base,.037)
  for(let i=-4;i<=4;i++)b(i*.254,1.012,.107,.243,.892,.093,cloth,.039)
  for(const s of sides){
   b(s*.443,1.586,.134,.557,.115,.196,steel,.021)
   b(s*.443,1.523,.146,.489,.019,.137,warm)
   light(s*.443,1.458,.24,.886,.56,.309,.47,.04,.137,.19,[0,-.84,.543])
  }
 })
 fixture(-1.228,2.62,-7.8,.204,1.29,warm,2.09,1.419,.904)
 G(-1.744,0,-9.073,0,()=>{
  b(0,1.679,.052,1.544,.683,.101,teal,.019)
  for(const [x,y,id] of [[-.508,1.757,'montana'],[-.1,1.612,'note'],[.461,1.737,'belt']]){
   L(id,x,y,.103,.337,.261,0,0,x*.12)
   c(x,y+.117,.108,.015,.009,rust,H)
  }
  vent(0,2.363,.022,1.572,.172)
 })
}

// Local +Z faces the aisle. Moving layers share the fixed shaft's world coordinates.
function lift(deck){
 G(-.96,heights[deck],-1.11,H,()=>{
  S(0,0,1.64,1.6)
  const y=deck===2?1.35:1.52,h=deck===2?3.02:3.36
  b(0,y,-.773,1.64,h,.055,base)
  for(const s of sides){
   b(s*.79,y,0,.06,h,1.5,base)
   b(s*.79,1.229,0,.091,2.38,1.438,steel,.016)
   for(let j=0;j<3;j++){
    b(s*.836,1.297,(j-1)*.464,.018,2.017,.451,j===1?rust:teal,.009)
    b(s*.73,y,(j-1)*.464,.033,h-.02,.439,teal,.01)
   }
   b(s*.704,y,-.529,.041,h,.06,alloy)
   b(s*.697,y,.49,.038,h,.048,gold)
   for(let j=0;j<9;j++)b(s*.684,.182+j*.342,.44,.02,.036,.159,steel)
   // Landing jambs conceal the sliding door edges.
   b(s*.634,1.154,.68,.312,2.315,.062,rubber,.018)
   b(s*.634,1.154,.797,.312,2.315,.057,steel,.018)
   b(s*.594,1.173,.842,.196,2.238,.045,ivory,.012)
   b(s*.518,1.136,.871,.035,2.132,.019,rust)
   b(s*.676,1.455,.88,.133,.436,.034,black,.012)
   c(s*.676,1.399,.907,.049,.027,alloy,H)
   c(s*.676,1.399,.924,.031,.009,mint,H)
   b(s*.676,1.594,.906,.077,.034,.02,mint)
   handle(s*.605,.824,.863,.605,gold,true)
   section(gateLayers[deck]+(s>0?1:0))
   // A narrow grille allows the rider to see the landing move past.
   for(const [a,d] of [[.59,1.18],[2.043,.354]]){
    b(s*.24,a,.74,.478,d,.048,steel,.008)
    for(const f of sides){
     b(s*.24,a,.74+f*.025,.419,d-.058,.011,teal,.005)
     b(s*.048,a,.74+f*.032,.045,d-.068,.006,gold)
    }
   }
   for(const u of [.035,.444])b(s*u,1.526,.74,.069,.711,.048,rubber,.008)
   for(let i=0;i<5;i++)b(s*(.087+i*.076),1.526,.74,.016,.716,.036,alloy,.007)
   for(const a of [1.186,1.866])b(s*.24,a,.74,.477,.047,.065,alloy,.007)
   section(hullLayers[deck])
  }
  b(0,2.6,.745,1.64,.8,.149,base)
  b(0,2.417,.841,1.534,.293,.059,black,.022)
  L(deck===2?'lift02':deck?'lift04':'lift03',0,2.417,.8708,1.43,.235)
  b(0,2.225,.836,1.082,.04,.175,cool,.009)
  light(0,2.136,.91,.809,1.35,1.504,1.06,.051,.157,.29)
  b(0,.01,.79,1.071,.019,.287,steel)
  L('stripe',0,.0198,.803,.943,.131,0,-H)
  b(0,1.49,-.715,1.278,1.661,.054,steel,.019)
  b(0,1.585,-.677,1.239,.698,.039,rust,.016)
  L(deck===2?'landing2':deck?'landing4':'landing3',0,1.585,-.6572,1.084,.51)
  for(const s of sides){
   b(s*.587,1.437,-.635,.028,2.164,.036,warm,.011)
   light(s*.587,1.427,-.573,.569,.404,.269,.044,2.056,.04)
  }
  if(!deck){
   section(6)
   b(0,-.074,-.028,1.354,.142,1.383,rubber,.021)
   b(0,-.008,-.02,1.348,.016,1.399,'536266/3',.007)
   for(const s of sides){
    b(s*.538,.002,-.009,.053,.004,1.249,gold)
    for(const end of [-.559,.552])b(s*.619,1.112,end,.057,2.224,.058,alloy,.009)
    b(s*.619,1.063,0,.052,.054,1.16,gold,.013)
    b(s*.619,.324,0,.047,.095,1.16,base,.012)
    b(s*.619,2.173,0,.09,.134,1.249,steel,.013)
    b(s*.603,2.103,0,.044,.017,1.18,cool)
   }
   b(0,1.063,-.563,1.247,.054,.052,gold,.014)
   b(0,2.173,-.559,1.247,.134,.09,steel,.013)
   section(hullLayers[deck])
  }
 })
}

// A recessed locker faces the end of the crew passage. Both shelves have
// captive webbing, so a change of thrust does not empty them into the aisle.
function linenStore(){
 G(-2.016,0,-6.31,0,()=>{
  for(let i=0;i<2;i++){
   const x=(i-.5)*.732
   cabinet(x,1.358,.012,.728,1.986,steel)
   vent(x,2.139,.027,.449,.121)
   b(x,1.806,.024,.432,.126,.024,teal,.005)
   L(i?'linenB':'linenA',x,1.806,.0363,.393,.104)
  }
 })
 G(-3.265,0,-5.914,H,()=>{
  S(0,.224,.748,.448)
  b(0,1.26,.005,.748,2.514,.067,teal,.017)
  for(const s of sides){
   b(s*.355,1.26,.22,.043,2.511,.445,steel,.016)
   b(s*.354,1.22,.45,.037,2.28,.031,alloy,.007)
  }
  for(const y of [.072,.899,1.397,1.895,2.475]){
   b(0,y,.217,.69,.048,.431,steel,.01)
   b(0,y+.021,.425,.656,.049,.048,alloy,.008)
  }
  for(const y of [.302,.681])cabinet(0,y,.423,.671,.374,ivory)
  cabinet(0,2.189,.433,.672,.526,teal)
  b(0,2.169,.445,.636,.192,.019,black,.006)
  L('linen',0,2.169,.4548,.602,.16)
  for(let row=0;row<2;row++){
   const y=.943+row*.498
   for(let j=0;j<4;j++){
    const u=y+.053+j*.103
    const color=row?['a4aba3/2','ccc5ad/2','ded1ba/2','b3bcb3/2'][j]:['4d7174/2','668988/2','c8c0aa/2','bd7b50/2'][j]
    b((j-1)*.008,u,.245,.585-j*.008,.103,.344-j*.008,color,.04)
    b(.165,u,.414-j*.004,.027,.072,.013,'c7c1af/2',.005)
   }
   for(const a of [-.192,.192]){
    b(a,y+.208,.449,.049,.494,.019,cloth,.007)
    b(a,y+.056,.464,.067,.067,.021,alloy,.005)
    b(a,y+.056,.476,.044,.022,.007,base)
   }
  }
  b(0,2.474,.453,.67,.085,.18,base,.019)
  b(0,2.429,.46,.56,.014,.134,warm)
  light(0,2.349,.527,.86,.585,.324,.53,.045,.112,.22)
 })
 fixture(-1.876,2.593,-5.895,1.297,.113,warm,.925,.628,.345)
}

// The two inspection bays share a vertical feed on the far face of the ladder.
// A captive sliding cover keeps the aisle clear throughout its travel.
function driveService(deck){
 section(deck)
 G(1.65,-3.2*deck,deck?-4.247:-4.3085,P,()=>{
  const col=deck?steel:ivory
  b(0,1.353,.016,1.434,2.644,.046,base,.016)
  for(const s of sides){
   b(s*.674,1.359,.053,.063,2.588,.064,steel,.014)
   b(s*.651,1.21,.094,.035,1.768,.027,gold,.007)
   for(let j=0;j<3;j++){
    const x=s*(.476+.054*j)
    c(x,1.437,.072,.019,2.862,[black,deck?gold:'598896',alloy][j])
    for(const y of [.257,.77,1.964,2.497])c(x,y,.072,.026,.067,steel,0,0,10)
   }
   for(const y of [.257,.77,1.964,2.497]){
    b(s*.53,y,.056,.198,.044,.034,base,.005)
    b(s*.53,y,.104,.198,.036,.012,alloy,.004)
    for(const u of [.441,.619]){
     b(s*u,y,.085,.018,.036,.032,base)
     c(s*u,y,.112,.008,.006,black,H,0,6)
    }
   }
  }
  b(0,2.228,.065,1.014,.259,.062,rubber,.021)
  L(deck?'drive04':'drive03',0,2.228,.0964,.958,.212)
  for(const s of sides){
   b(s*.403,1.077,.081,.042,1.902,.09,steel,.006)
   b(s*.403,1.077,.13,.024,1.862,.018,alloy,.006)
   for(const y of [.22,.683,1.124,1.592,1.964])c(s*.403,y,.145,.012,.015,black,H,0,6)
  }
  b(0,.589,.063,.732,.836,.051,teal,.017)
  vent(0,.794,.089,.587,.182)
  for(const i of [-1,0,1]){
   b(i*.185,.43,.089,.168,.132,.029,black,.009)
   b(i*.185,.43,.105,.109,.063,.011,steel,.006)
  }
  b(0,1.56,.045,.743,.896,.028,black,.013)
  for(let i=0;i<4;i++){
   const x=-.267+i*.18
   b(x,1.356,.077,.139,.31,.053,steel,.009)
   b(x,1.398,.108,.114,.146,.014,teal,.004)
   b(x,1.426,.116,.066,.016,.009,i===2?warm:mint)
   b(x,1.273,.112,.082,.038,.023,rubber,.006)
   const lane=1.682-.04*i, end=.192+.044*i
   const color=[rust,'507889','818d94/5',gold][i]
   // Bend the outer wire first. The nested paths have no shared segment.
   harness(x,end,lane,color)
   for(const [u,y] of [[x,1.518],[end,1.905]]){
    c(u,y,.088,.015,.022,black,0,0,16)
    c(u,y,.088,.016,.009,alloy,0,0,8)
   }
  }
  b(.258,1.939,.087,.19,.055,.057,steel,.006)
  for(const x of [.181,.335])c(x,1.939,.119,.009,.011,black,H,0,6)
  // Two straps lock the bundle to the mounting plate.
  for(const y of [1.745,1.851]){
   b(.258,y,.112,.207,.019,.012,alloy,.004)
   for(const x of [.165,.351]){
    b(x,y,.081,.017,.019,.053,base)
    c(x,y,.121,.006,.007,rubber,H,0,6)
   }
  }
  for(let j=0;j<2;j++){
   const x=-.25+j*.214
   c(x,1.822,.086,.088,.061,alloy,H,0,40)
   c(x,1.822,.119,.079,.014,black,H,0,40)
   ring(x,1.822,.126,.075,.004,steel)
   L(j?'ampsDial':'voltsDial',x,1.822,.1265,.142,.142)
  }
  b(0,2.012,.094,.724,.018,.091,base)
  b(0,1.996,.096,.697,.014,.083,cool)
  light(0,1.938,.141,.196,.35,.431,.66,.017,.031)
  b(0,2.477,.11,1.218,.091,.212,steel,.019)
  b(0,2.424,.134,1.124,.016,.151,cool)
  light(0,2.349,.22,.728,1.097,1.322,1.05,.05,.134,.21)
  section(11+deck)
  b(0,1.555,.162,.75,.891,.034,col,.015)
  b(0,1.811,.184,.731,.154,.018,rust,.008)
  L('driveLabel',0,1.811,.1933,.671,.128)
  bolts(0,1.552,.183,.651,.781)
  b(0,1.408,.179,.46,.189,.026,rubber,.009)
  handle(0,1.415,.185,.305,gold)
  for(const x of [-.295,.295])b(x,1.668,.181,.074,.021,.012,base,.006)
  section(deck)
 })
}

function ladderWell(upper){
 G(1.65,0,-3.31,0,()=>{
  section(upper?17:3)
  // The aft coaming carries the ladder. A small chain hoist takes bags straight down.
  b(0,1.288,-.853,1.78,2.576,.291,base,.037)
  b(0,1.582,-.675,1.44,1.688,.072,'1e414c',.024)
  bolts(0,1.512,-.631,1.328,1.362)
  for(const side of sides){
   b(side*.746,1.302,-.663,.049,2.467,.121,steel,.009)
   b(side*.746,.521,-.593,.074,.417,.036,rubber,.009)
  }
  if(upper)L('to03',.117,1.714,-.6386,1.22,1.047)
  b(0,2.321,-.578,1.269,.043,.152,cool)
  if(!upper)L("ladder",0,1.59,-.6386,.58,.55)
  // A fixed deck post puts the controls within reach before entering the opening.
  b(.82,.698,.618,.081,1.397,.092,base,.012)
  b(.82,.049,.618,.196,.091,.221,steel,.014)
  G(.79,0,.644,-.46,()=>hatchPanel(0,1.267,0,'interdeck'))

  hatchCover(upper)
  light(0,2.19,-.437,.427,1.022,1.382,1.2,.03,.063,.449)
  S(0,-.853,1.78,.291)
  S(0,0,1.72,1.416)
  for(let s of sides){
   b(s*.791,-.008,0,.081,.044,1.438,alloy,.009)
   b(s*.791,-.164,0,.081,.029,1.438,alloy,.007)
   b(0,-.093,s*.691,1.622,.226,.069,alloy,.016)
   T([[s*.762,0,.631],[s*.762,1.05,.631],[s*.762,1.05,-.621],[s*.762,0,-.621]],.038,gold,.204)
   b(s*.762,.461,0,.038,.082,1.219,steel,.012)
   T([[s*.356,.024,-.834],[s*.356,1.124,-.834],[s*.356,1.124,-.447],[s*.356,.041,-.447],[s*.356,.041,-.794]],.027,gold,.132)
   c(s*.356,upper?-1.15:-1.685,-.447,.028,upper?1.916:2.986,gold)
   for(let j=0;j<(upper?2:3);j++)c(s*.356,-.77-j*.871,-.447,.031,.198,rubber)
   for(const level of [-.179,.033]){
    b(s*.765,level,0,.051,.027,1.366,black,.007)
    b(0,level,s*.665,1.529,.027,.047,black,.007)
   }
   for(let y of (upper?[-.3,-1.47]:[-.3,-1.47,-2.91])){
    b(s*.356,y,-.619,.082,.097,.402,steel,.021)
    c(s*.356,y,-.447,.05,.118,rubber)
   }
  }
  for(let i=1;i<10;i++){
   b(0,-.126-i*.303,-.441,.719,.059,.127,alloy,.014)
   b(0,-.091-i*.303,-.44,.52,.014,.1,rubber)
   for(const z of [-.476,-.45,-.424,-.398])b(0,-.082-i*.303,z,.502,.006,.007,steel)
   for(const side of sides)c(side*.298,-.093-i*.303,-.44,.014,.013,base,0,0,6)
   b(0,-.126-i*.303,-.372,.442,.019,.013,gold)
   if(!upper){
    const y=-.126-i*.303
    for(const s of sides){
     b(s*.318,y,-.436,.063,.078,.146,base,.008)
     c(s*.311,y,-.358,.019,.014,alloy,H,0,6)
     b(s*.254,y,-.374,.033,.032,.011,black)
     b(s*.256,y,-.366,.011,.029,.006,ivory)
    }
   }
  }
  b(0,.015,.739,1.557,.029,.127,rubber)
  for(const side of sides){
   b(side*.718,.035,-.487,.148,.066,.213,steel,.012)
   b(side*.718,.035,.481,.148,.066,.213,steel,.012)
   for(const z of [-.487,.481])c(side*.686,.075,z,.025,.021,black,0,0,6)
  }
  L('stripe',0,.0298,.738,1.553,.118,0,-H)
  if(!upper)return
  b(.493,2.544,.029,.111,.154,1.979,alloy,.022)
  b(.493,2.388,.089,.256,.256,.397,red,.042)
  c(.493,2.214,.089,.012,.105,black)
  ring(.493,2.106,.089,.054,.014,gold)
 })
}

// Deck 02. Local +Z points into a room from its headwall.
const hospital='397071',pad='47646a/2',linen='cbc7b5/2'
function divider(length,door=0,width=0,name='',offset=0){
 const half=length/2
 for(const [a,d] of width?[[-half,door-width/2],[door+width/2,half]]:[[-half,half]]){
  const n=Math.ceil((d-a)/1.28),w=(d-a)/n
  b((a+d)/2,1.43,0,d-a,2.86,.105,base)
  for(const s of sides){
   for(let i=0;i<n;i++){
    const x=a+w*(i+.5)
    b(x,1.41,s*.062,w-.012,2.8,.02,ivory,.009)
    b(x,1.04,s*.076,w-.01,.082,.009,hospital)
    if(w>.45)bolts(x,1.53,s*.075,w-.09,2.39)
   }
   b((a+d)/2,.072,s*.08,d-a,.144,.04,steel,.01)
  }
 }
 if(!width)return
 b(door,2.53,0,width,.66,.144,base)
 frame(door,0,width,2.2,0,alloy)
 b(door,2.499,.093,width,.25,.056,black,.012)
 L(name,door,2.499,.1214,width-.046,.21)
 b(door,2.339,.086,width-.064,.029,.112,cool)
 light(door,2.272,.125,.34,.52,.62,width*.8,.02,.1)
 handle(door+(width/2+.24)*(offset||1),1.164,.088,.48,gold,true)
}
function upperDeck(){
 // Convex strips leave two independent wells and a pocket for the hatch.
 const X=[-5,-3.45,-2.61,-1.73,-.21,.86,2.44,3.45,5]
 const Z=[-9.25,-8,-6.8,-5.7,-4.6,-4,-2.62,-2.14,-1.9,-.32,1,2.5,4,5.3,6.6]
 for(let j=1;j<Z.length;j++){
  const z=(Z[j]+Z[j-1])/2,d=Z[j]-Z[j-1],w=z>-2.14&&z<4?10:6.9
  b(0,2.916,z,w,.12,d,base)
  for(let i=1;i<X.length;i++){
   const x=(X[i]+X[i-1])/2,l=X[i]-X[i-1]
   if(Math.abs(x)>w/2)continue
   b(x,2.824,z,l-.011,.065,d-.011,'868e90',.009)
   if((j===6&&i===6)||(j===9&&i===4))continue
   const pocket=j===6&&(i===4||i===5)
   const thickness=pocket?.012:.046
   b(x,-thickness/2,z,l-.009,thickness,d-.009,(z< -4.6?'66787b':'525f69')+'/3',pocket?.005:.008)
   if(pocket)b(x,-.161,z,l,.021,d,rubber)
   else b(x,-.104,z,l,.128,d,base)
   if(d>.45)for(const s of sides)b(x+s*(l/2-.066),.001,z,.042,.002,.138,rubber)
  }
 }
 for(const s of sides){
  if(s<0)G(-3.45,0,-5.695,H,()=>sidewall(7.11,2.86,false))
  else G(3.45,0,-6.925,-H,()=>sidewall(4.65,2.86,false))
  G(s*5,0,.93,-s*H,()=>sidewall(6.14,2.86,false))
  G(s*3.45,0,5.3,-s*H,()=>sidewall(2.6,2.86,false))
  for(const z of [-2.14,4])G(s*4.225,0,z,z<0?0:P,()=>sidewall(1.55,2.86,false))
  G(s*3,0,1,P,()=>divider(4))
  G(s,0,2.5,-s*H,()=>divider(3,0,1.06,s<0?'amos':'alex'))
  for(const [x,z,len] of [[2.98,-6.9,4.52],[4.49,.95,6],[2.98,5.3,2.48]])service(s*x,z,len)
  for(const z of [-8.98,-6.8,-4.61,-2.14,1,4,6.32]){
   b(s*1.72,2.7,z,3.45,.17,.145,base,.018)
   b(s*1.72,2.607,z,3.45,.035,.149,alloy,.009)
  }
  G(s*1.99,0,-9.09,0,()=>patient(s))
  G(s*3.97,0,1.185,0,()=>sleepUnit(s,false))
  G(s*2.7,0,4.105,0,()=>sleepUnit(s,true))
  G(s*2.29,0,3.906,P,()=>desk(s))
  fixture(s*2.28,2.732,2.42,.19,1.25,warm,1.64,1.31,.977)
  fixture(s*1.71,2.735,5.32,.153,1.36,warm,1.22,.95,.73)
 }
 G(0,0,-9.25,0,()=>sidewall(6.9,2.86,false))
 G(0,0,6.6,P,()=>sidewall(6.9,2.86,false))
 G(0,0,-4.6,0,()=>divider(6.9,-.24,1.5,'medbay',-1))
 G(0,0,4,P,()=>divider(6.9,0,1.1,'reserve'))
 G(-2.635,0,-2.14,P,()=>divider(1.63,.02,1.02,'pharmacy'))
 G(-1.82,0,-.57,H,()=>divider(3.14))
 G(3.0,0,-1.62,P,()=>divider(4))
 b(4.22,1.43,-1.91,1.56,2.86,.57,base)
 G(1,0,-.31,-H,()=>divider(2.62,0,1.05,'triage'))
 b(-1.41,1.43,.93,.82,2.86,.14,steel)
 // Deep fixed plenum closes the space between the lift back and cabin wall.
 b(-1.43,1.43,.347,.77,2.86,1.15,base)
 G(-1.04,0,.35,H,()=>{cabinet(0,1.53,.042,1.1,1.66,steel);vent(0,.41,.026,.87,.27)})
 fixture(-1.7,2.704,-3.46,1.79,.235,cool,2.03,2.88,3.3)
 fixture(.49,2.724,-1.07,.221,1.53,cool,1.61,2.02,2.38)
 fixture(0,2.735,2.48,.243,1.89,warm,1.6,1.31,1.12)
 fixture(0,2.71,-7.91,1.28,.177,cool,1.18,1.87,2.07)
 fixture(0,2.715,-5.69,1.84,.184,cool,1.93,2.51,2.79)
 b(0,1.465,-9.033,1.54,2.49,.22,hospital,.034)
 b(0,1.788,-8.907,1.227,.85,.042,rubber,.015)
 L('scan',0,1.788,-8.8856,1.191,.813)
 for(const s of sides){
  cabinet(s*.358,.77,-8.871,.715,.69,white)
  b(s*.845,.004,-6.949,.041,.006,4.153,hospital)
  G(s*2.27,0,-4.95,P,()=>{
   b(0,1.218,.012,1.785,2.436,.401,base,.032)
   for(let i=0;i<3;i++)cabinet((i-1)*.579,1.29,.256,.58,2.18,ivory)
  })
 }
 // Aseptic stores. Drawers on one side leave the opposite side free to work.
 G(-4.89,0,-.573,H,()=>{
  b(0,1.207,.235,2.812,2.413,.457,base,.016)
  // Use one shared reveal. cabinet() subtracts 6 mm per side.
  const pitch=.244,split=.137+4*pitch,top=2.413
  for(let i=-2;i<=2;i++){
   for(let j=0;j<4;j++){
    // The top centre drawer slides independently of the storage shell.
    if(!i&&j===3)section(28)
    cabinet(i*.54,.137+(j+.5)*pitch,.51,.54,pitch,white)
    section(13)
   }
   cabinet(i*.54,(top+split)/2,.51,.54,top-split,hospital)
  }
 })
 fixture(-3.33,2.706,-.6,.24,1.92,cool,2.22,2.69,3.01)
 G(-3.05,0,.89,P,()=>{b(0,.49,.224,2.11,.949,.462,steel);b(0,.99,.274,2.18,.08,.56,white,.031)
  for(const s of sides)cabinet(s*.51,.51,.493,1,.85,base)
  vent(0,1.77,.048,1.45,.425)
 })
 // Examination seat and folding foot support.
 G(4.15,0,-.03,-H,()=>{
  c(0,.253,0,.226,.486,steel);c(0,.04,0,.397,.077,rubber)
  b(0,.531,0,.759,.175,.734,pad,.072)
  b(0,1.072,-.376,.732,1.147,.177,pad,.082,-.16)
  b(0,1.549,-.306,.456,.29,.198,linen,.063,-.16)
  b(0,.366,.542,.618,.135,.55,pad,.041,.54)
  for(const s of sides){
   b(s*.446,.618,-.117,.067,.381,.094,alloy,.014)
   b(s*.446,.829,.004,.119,.079,.644,rubber,.031)
  }
 })
 G(2.137,0,-1.533,0,()=>{deskConsole();L('trace',0,1.583,.2324,1.032,.528)})
 fixture(2.98,2.695,-.42,1.456,.275,cool,2.39,3.19,3.47)
 G(0,0,6.45,P,()=>{
  b(0,1.216,.155,3.36,2.413,.332,base)
  for(let j=-2;j<=2;j++)cabinet(j*.661,1.26,.367,.66,2.22,j===0?hospital:ivory)
 })
 hygiene()
 ladderWell(true)
}
function patient(s){
 // Independent pedestal, restraint buckles, horizontal grab rails and instrument arm.
 b(0,1.346,.115,1.74,2.63,.233,hospital,.034)
 for(const x of [-.67,.67]){
  b(x,1.441,.248,.041,1.98,.051,alloy,.013)
  b(x,1.88,.275,.032,.78,.024,cool,.009)
 }
 // Service rail and docked portable pump on the outboard side.
 // Both lines run back to plugs on the recessed headwall.
 G(s*1.288,0,1.623,-s*H,()=>{
  for(const a of sides){
   b(a*.632,1.526,-.025,.088,.628,.219,base,.018)
   for(const y of [1.315,1.737])c(a*.632,y,.096,.021,.027,alloy,H,0,8)
  }
  for(const y of [1.376,1.681]){
   b(0,y,.102,1.385,.066,.059,alloy,.009)
   b(0,y,.133,1.354,.021,.01,rubber)
  }
  const u=-s*.237
  b(u,1.542,.16,.41,.526,.104,steel,.014)
  b(u,1.542,.269,.391,.487,.177,white,.028)
  b(u,1.607,.362,.323,.196,.018,black,.009)
  L('pump',u,1.607,.3714,.304,.179)
  for(const a of sides){
   b(u+a*.134,1.421,.365,.036,.053,.025,teal,.006)
   c(u+a*.134,1.421,.381,.01,.009,mint,H)
   b(u+a*.144,1.765,.345,.04,.031,.033,alloy,.004)
  }
  c(u,1.414,.387,.058,.068,rubber,H)
  c(u,1.414,.426,.047,.016,alloy,H)
  b(u,1.444,.435,.008,.024,.004,black)
  for(let i=0;i<2;i++){
   const x=s*(.247+i*.153)
   b(x,1.522,.165,.135,.361,.094,steel,.018)
   c(x,1.563,.231,.05,.058,rubber,H)
   c(x,1.563,.264,.039,.023,i?gold:teal,H)
   c(x,1.563,.299,.022,.054,alloy,H)
   T([[x,1.563,.323],[x,1.563,.392],[x,1.045-i*.068,.392],[u+s*(.07+i*.052),1.045-i*.068,.299],
      [u+s*(.07+i*.052),1.31,.299]],.0095,i?'847155':'376468',.105)
  }
  b(0,1.872,.103,1.346,.074,.189,steel,.016)
  b(0,1.827,.156,1.217,.019,.058,'d0eeea/1')
  light(0,1.78,.168,.146,.237,.229,1.15,.016,.047,0,[0,-1,.19])
 })
 b(0,1.641,.391,.185,1.04,.297,steel,.016)
 b(0,1.783,.535,1.17,.679,.094,rubber,.038)
 light(0,1.79,.596,.04,.123,.143,.94,.46,.017,0,[0,0,1])
 for(const a of sides){
  b(a*.439,1.392,.527,.16,.102,.069,base,.013)
  b(a*.439,1.397,.566,.097,.012,.014,mint)
 }
 b(0,1.373,.513,.872,.027,.049,steel,.004)
 L('trace',0,1.783,.5824,1.092,.599)
 for(let j=0;j<4;j++)c((j-1.5)*.177,1.273,.255,.049,.097,[gold,mint,alloy,base][j],H)
 T([[.265*s,1.27,.291],[.265*s,1.27,.395],[.59*s,.783,.405],[.59*s,.643,1.145]],.023,black,.11)
 b(0,.098,1.519,.842,.19,1.917,rubber,.042)
 b(0,.385,1.519,.633,.485,1.524,steel,.072)
 b(0,.612,1.519,1.117,.138,2.465,alloy,.049)
 b(0,.727,1.519,1.026,.144,2.419,pad,.069)
 for(const [z,d] of [[.776,.868],[1.667,.876],[2.43,.606]]){
  b(0,.791,z,.934,.052,d+.006,'74837e/2',.015)
  mattress(z,d,s)
 }
 G(0,0,0,-H,()=>pillow(.652,.924,0,.444,.652,s))
 for(const z of [1.128,1.832,2.432]){
  G(0,0,z,-H,()=>restraint(0,.854,0,.107,1.034,.23,'32585a/8',true))
  b(-s*.102,.88,z,.153,.025,.113,alloy,.008)
  b(-s*.102,.895,z,.124,.012,.081,rubber,.005)
  b(-s*.107,.904,z,.066,.016,.063,red)
  for(const a of sides){
   b(a*.537,.631,z,.036,.087,.134,steel,.009)
   b(a*.555,.636,z,.008,.032,.072,alloy,.003)
  }
 }
 for(const a of sides){
  T([[a*.558,.632,.668],[a*.558,.968,.668],[a*.558,.968,1.592],[a*.558,.632,1.592]],.025,alloy,.109)
  for(const z of [.668,1.592])b(a*.55,.646,z,.087,.102,.127,steel,.019)
  b(a*.559,.969,1.132,.067,.067,.478,hospital,.021)
 }
 b(0,.653,2.754,.502,.114,.055,base,.012)
 L(s<0?'bedA':'bedB',0,.653,2.7819,.45,.088)
 b(0,2.56,1.51,1.29,.165,2.341,steel,.042)
 b(0,2.694,1.51,.772,.21,1.939,base)
 for(const a of sides)fixture(a*.395,2.41,1.51,.254,2.048,'e2f5fc/1',1.646,1.883,1.958,[0,-1,0])
 b(0,2.382,1.281,.327,.218,.323,rubber,.03)
 c(0,2.261,1.281,.128,.045,alloy);c(0,2.227,1.281,.078,.031,black)
}
function sleepUnit(s,reserve){
 const color=reserve?teal:s<0?'745140/2':'435972/2'
 b(0,.293,1.146,1.104,.58,2.21,base,.048)
 for(let i=0;i<3;i++)G(-s*.546,0,.444+i*.691,-s*H,()=>cabinet(0,.321,.042,.681,.391,steel))
 b(0,.654,1.146,1.048,.193,2.161,linen,.085)
 G(0,0,0,-H,()=>{
  pillow(.435,.828,0,.489,.766,s+(reserve?4:0))
  quilt(1.461,.857,1.462,1.012,reserve?'526558/2':s<0?'925d41/2':'365471/2',[.948,1.876],s*2+(reserve?1.7:0))
 })
 for(const z of [.948,1.876]){
  G(0,0,z,-H,()=>restraint(0,.862,0,.082,1.069,.304,'483f35/8'))
  b(-s*.302,.879,z,.133,.021,.092,alloy,.006)
  b(-s*.302,.891,z,.086,.009,.06,base)
  for(const a of sides)b(a*.533,.574,z,.031,.052,.095,steel,.006)
 }
 b(0,1.423,.05,1.13,1.89,.089,teal,.038)
 b(0,1.627,.131,.663,.052,.109,warm,.014)
 light(0,1.565,.236,.689,.47,.287,.614,.01,.054)
 b(s*.566,1.23,1.164,.058,2.334,2.241,base,.015)
 b(0,2.324,1.162,1.212,.124,2.332,steel,.033)
 c(-s*.563,2.185,1.163,.016,2.279,alloy,H)
 G(-s*.564,0,2.032,-s*H,()=>curtain(0,.629,0,.418,1.533,reserve?'42534f/2':color,s))
 G(s*.534,0,1.147,-s*H,()=>{
  b(0,1.927,.024,1.893,.103,.104,base,.015)
  b(0,1.891,.064,1.738,.027,.078,reserve?warm:cool)
  light(0,1.832,.13,.469,.472,.438,1.697,.036,.057,0,[0,-.8,.6])
  for(const a of sides){
   b(a*.922,1.48,.021,.047,.784,.033,steel,.007)
   c(a*.922,1.145,.044,.013,.012,rubber,H,0,6)
  }
  if(!reserve){
   // A shallow rail retains personal items outside the pillow space.
   b(0,1.238,.066,1.25,.04,.158,steel,.012)
   b(0,1.302,.137,1.25,.088,.023,base)
   for(const a of sides)b(a*.612,1.32,.074,.028,.174,.145,steel)
   for(let j=0;j<3;j++){
    const x=s*(.247+j*.079)
    b(x,1.388,.07,.07,.262-j*.022,.095,[rust,'827459/2',teal][j],.009)
    b(x,1.431,.121,.064,.018,.009,ivory)
   }
   b(-s*.105,1.422,.062,.36,.301,.025,black,.01)
   L(s<0?'shiftCard':'pilotCard',-s*.105,1.422,.0749,.332,.274)
   b(-s*.105,1.565,.082,.117,.037,.016,steel)
   if(s>0){
    // Headset on a captive hook
    b(-.445,1.681,.081,.068,.064,.16,steel)
    T([[-.533,1.484,.141],[-.533,1.724,.141],[-.352,1.724,.141],[-.352,1.484,.141]],.015,black,.084)
    for(const a of sides){
     c(-.442+a*.093,1.502,.14,.073,.056,rubber,0,H)
     c(-.442+a*.114,1.502,.14,.055,.029,'ac7444/5',0,H)
    }
   }else{
    for(const side of sides){
     c(.436+side*.048,1.359,.078,.04,.201,alloy)
     c(.436+side*.048,1.465,.078,.041,.028,black)
    }
   }
  }else vent(0,1.518,.016,.515,.156)
 })
}
function deskConsole(){
 b(0,.778,.345,1.77,.081,.695,alloy,.026)
 for(const a of sides)b(a*.778,.366,.36,.076,.75,.606,base,.016)
 b(0,.966,.121,1.681,.27,.198,base,.013)
 b(0,1.528,.096,1.33,.977,.193,steel,.022)
 b(0,1.583,.194,1.153,.647,.076,black,.022)
 b(0,2.156,.22,1.779,.242,.434,base,.018)
 b(0,2.011,.321,1.559,.057,.127,warm,.012)
 light(0,1.944,.427,1.088,.758,.479,1.343,.021,.067)
}
function desk(s){
 deskConsole()
 // Captive folio and pencil, clear of the screen and keyboard.
 const u=s<0?-.357:.185
 b(u,.965,.23,.463,.228,.021,cloth,.01)
 b(u,.97,.252,.415,.206,.024,ivory,.006)
 L(s<0?'sealLog':'marsMap',u,.97,.2645,.408,.2)
 for(const a of sides)b(u+a*.212,.955,.249,.022,.21,.041,rust,.005)
 b(u,.878,.256,.452,.036,.034,teal,.005)
 c(u,.884,.284,.01,.254,gold,0,H)
 for(const a of sides)b(u+a*.086,.883,.281,.027,.035,.032,steel,.006)
 L(s<0?'parts':'orbit',0,1.583,.2324,1.092,.59)
 c(0,.27,1.081,.072,.539,alloy)
 c(0,.026,1.081,.244,.051,base)
 b(0,.514,1.081,.486,.131,.444,cloth,.056)
 b(0,.647,1.299,.25,.338,.043,steel,.01)
 b(0,.789,1.338,.438,.181,.113,cloth,.055)
 if(s<0){
  // Clamp and sorted spares on Amos's work mat.
  b(.147,.826,.412,.764,.014,.421,rubber)
  for(const a of sides){
   b(.147+a*.371,.851,.412,.022,.044,.428,steel)
   b(.147,.851,.412+a*.204,.75,.044,.022,steel)
  }
  b(.327,.915,.417,.027,.161,.026,rubber)
  b(.327,.992,.417,.127,.018,.031,red)
  for(let i=0;i<4;i++){c(.327,.849+i*.031,.417,.086,.029,i%2?steel:alloy);ring(.094,.844,.308+i*.071,.029,.007,gold,H);c(.094,.848,.308+i*.071,.014,.031,steel)}
  b(-.509,.857,.432,.343,.066,.266,base,.017)
  for(const a of sides)b(-.509+a*.086,.947,.432,.071,.165,.229,steel,.012)
  c(-.51,.933,.421,.024,.512,alloy,0,H)
  c(-.234,.933,.421,.015,.219,gold)
 }else{
  b(0,.835,.414,.652,.04,.312,rubber,.008)
  for(let i=-5;i<=5;i++)for(let j=0;j<4;j++)b(i*.052,.861,.327+j*.059,.044,.019,.05,steel,.005)
  for(let i=0;i<3;i++)b(.602,.847+i*.062,.431,.271,.061,.32,[rust,teal,steel][i],.01,0,i*.083)
  b(.602,1.014,.431,.046,.019,.341,cloth)
  for(const a of sides)b(.602,.914,.431+a*.169,.046,.202,.019,cloth)
  b(-.626,1.199,.295,.316,.25,.032,black,.011)
  L('photo',-.626,1.199,.3114,.293,.229)
  b(-.626,.997,.295,.039,.368,.028,steel)
 }
}

function privacyDoors(){
 for(const door of doors){
  const {x,y,z,yaw,deck,width:w,side,layer}=door
  section(hullLayers[deck])
  G(x,y,z,yaw,()=>{
   b(0,2.116,0,w,.065,.114,base,.01)
   b(0,2.09,0,w,.019,.063,rubber)
   for(const f of sides){
    b(0,2.112,f*.063,w-.083,.055,.015,black)
    b(0,2.126,f*.076,w-.096,.011,.014,alloy)
    for(const t of sides){
     const u=t*(w/2-.155)
     b(u,2.106,f*.081,.094,.041,.023,steel,.006)
     c(u,2.106,f*.095,.014,.012,black,H,0,8)
     c(u,2.106,f*.102,.007,.006,alloy,H,0,6)
     b(u-t*.059,2.104,f*.079,.021,.036,.023,deck?gold:rust)
    }
   }
   for(const s of sides)b(s*(w/2-.022),1.062,0,.044,2.053,.085,steel,.006)
   for(const s of side?[side]:sides){
    const W=side?w:w/2,xc=side?0:s*w/4
    section(layer+(s>0?1:0))
    b(xc,1.06,0,W-.003,2.05,.044,base,.008)
    for(const f of sides){
     b(xc,1.06,f*.024,W-.041,1.979,.008,deck?teal:steel)
     b(xc,1.625,f*.031,W-.052,.757,.008,ivory)
     b(xc,1.192,f*.031,W-.048,.033,.01,deck?gold:rust)
     // Elastomer edge seal and flush strike plate ride with the leaf.
     b(xc-s*(W/2-.013),1.06,f*.025,.016,1.984,.008,rubber)
     b(xc, .189,f*.031,W-.061,.167,.006,steel,.003)
     const grip=xc-s*(W/2-.095)
     b(grip,.95,f*.033,.087,.292,.011,rubber,.005)
     b(grip,.95,f*.041,.03,.256,.013,alloy,.004)
     b(grip,1.236,f*.037,.076,.022,.007,mint)
    }
   }
  })
 }
}
function hygiene(){
 // Starboard spur. Plumbing runs against the wet wall shared with the med bay.
 for(const [x,z,w,d] of [[4.33,-5.695,1.76,7.11],[5.105,-1.86,.21,.56]]){
  b(x,-.084,z,w,.16,d,base)
  b(x,2.87,z,w,.12,d,steel)
 }
 for(let j=0;j<6;j++){
  const z=-9.25+(j+.5)*1.185
  b(4.33,-.018,z,1.748,.036,1.174,'52656a/3',.01)
  b(4.33,2.782,z,1.746,.06,1.174,ivory,.012)
 }
 G(5.21,0,-5.695,-H,()=>sidewall(7.11,2.86,false))
 G(4.33,0,-9.25,0,()=>sidewall(1.76,2.86,false))
 b(4.33,1.43,-2.14,1.76,2.86,.13,steel)
 G(4.35,0,-4.6,0,()=>divider(1.81,-.03,.75,'hygiene',-1))
 // Keep the passage beside the ladder clear of any projecting jambs.
 b(3.45,2.543,-3.37,.11,.62,2.46,steel)
 G(3.45,0,-3.37,-H,()=>{
  b(0,2.46,.065,1.594,.26,.055,black,.012)
  L('wash',0,2.46,.0929,1.49,.22)
  b(0,2.231,.026,1.89,.042,.109,cool)
 })
 fixture(4.16,2.68,-3.59,1.273,.176,cool,1.56,2.15,2.26)
 fixture(4.33,2.68,-5.959,1.324,.152,warm,1.98,1.52,1.15)
 fixture(4.345,2.68,-8.408,.812,.189,cool,1.42,2.08,2.29)
 // Compact closed washer/dryer, sealed linen bin and changeable lint filter.
 G(4.293,0,-2.219,P,()=>{
  b(0,1.196,.244,1.451,2.392,.502,base,.032)
  b(-.267,.832,.509,.833,1.451,.083,ivory,.019)
  for(const [r,d,col] of [[.346,.558,rubber],[.325,.584,alloy],[.29,.612,black],[.258,.635,'253944/5']])
   c(-.267,.797,d,r,.038,col,H,0,40)
  b(.025,.82,.643,.057,.225,.07,steel,.02)
  b(-.267,1.367,.559,.714,.19,.037,rubber,.009)
  L('washer',-.291,1.367,.5781,.556,.142)
  c(.037,1.367,.591,.049,.048,steel,H)
  for(let i=0;i<2;i++)cabinet(.423,.515+i*.702,.553,.513,.695,steel)
  L('used',.423,1.323,.5574,.422,.131)
  cabinet(0,1.904,.55,1.37,.589,ivory)
  vent(0,2.291,.497,1.211,.117)
 })
 // Concealed vacuum and water risers with blue and orange witness bands.
 b(3.591,1.351,-7.001,.102,2.703,4.46,base)
 G(3.65,0,-5.597,H,()=>{
  for(let n=0;n<3;n++){
   c(.758-n*.076,1.37,.047,.026,2.71,steel)
   for(const y of [.29,1.264,1.971,2.389])c(.758-n*.076,y,.047,.032,.08,[hospital,red,black][n])
  }
  b(-.019,.72,.125,1.021,1.073,.249,hospital,.021)
  cabinet(0,.563,.285,.868,.654,steel)
  b(0,.927,.179,.895,.08,.42,white,.032)
  b(0,.971,.2,.685,.018,.29,steel,.009)
  b(0,.982,.203,.555,.008,.221,base)
  T([[0,.977,.057],[0,1.17,.057],[0,1.17,.231],[0,1.115,.231]],.018,alloy,.04)
  b(0,1.677,.037,.811,.844,.062,rubber,.015)
  b(0,1.677,.074,.764,.805,.023,'7c969f/5',.009)
  b(0,2.133,.118,.794,.043,.095,warm)
  light(0,2.057,.196,.33,.31,.253,.66,.021,.037)
 })
 G(3.65,0,-6.843,H,()=>{
  b(0,.707,.054,1.177,1.414,.108,steel,.021)
  b(0,.322,.236,.545,.59,.429,base,.067)
  b(0,.459,.381,.482,.191,.386,ivory,.081)
  b(0,.563,.357,.505,.057,.463,white,.028)
  b(0,.873,.118,.442,.182,.047,rubber,.013)
  L('vac',0,.873,.142,.408,.13)
  for(const s of sides)T([[s*.371,.794,.101],[s*.371,.794,.545],[s*.371,.473,.545]],.023,gold,.07)
  cabinet(0,1.946,.069,1.191,.894,white)
 })
 // Shower pan, grille, hand wand, splash screen in its parked position.
 b(4.407,.015,-8.287,1.215,.029,1.525,rubber,.014)
 for(let i=0;i<18;i++)b(4.407,.039,-8.97+i*.08,1.18,.019,.057,steel,.007)
 b(4.411,.026,-7.49,1.21,.051,.041,gold)
 G(4.406,0,-9.126,0,()=>{
  b(0,1.337,.068,1.192,2.428,.115,hospital,.029)
  c(-.27,1.482,.182,.022,1.518,alloy)
  b(-.274,1.769,.24,.135,.091,.145,steel,.017)
  c(-.25,1.795,.318,.032,.308,white,0,0,18)
  c(-.25,1.96,.355,.101,.063,alloy,H)
  c(-.25,1.96,.392,.085,.023,base,H)
  T([[-.25,1.65,.318],[-.25,.586,.32],[.175,.586,.29],[.175,1.14,.161]],.016,alloy,.178)
  for(const s of sides)c(.18+s*.077,1.173,.177,.056,.105,s>0?rust:steel,H)
  handle(.401,1.302,.137,.85,gold,true)
  vent(0,2.338,.128,.868,.218)
 })
 b(4.406,2.306,-7.49,1.239,.047,.056,alloy,.009)
 for(let i=0;i<5;i++)b(3.818+i*.043,1.215,-7.5,.057,2.163,.118,'5b7779/2',.015,0,i%2?.28:-.28)
}

// Machinery service flat. The propulsion space remains beyond the end bulkhead.
function machinery(){
 const sea='346667/5',blue='394e60/5',nickel='8e9da1/5',ceramic='b9b7a9',ochre='b77239'
 const hx=1.035,hz=-6.705
 const bounds=[-2.35,.56,1.51,2.35],rows=[-9.2,-7.18,-6.23,-1.8]
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  if(i===1&&j===1)continue
  const w=bounds[i+1]-bounds[i],d=rows[j+1]-rows[j]
  b(bounds[i]+w/2,2.875,rows[j]+d/2,w,.15,d,base)
 }
 b(0,-.078,-5.5,4.7,.095,7.4,black)
 for(let i=0;i<4;i++)for(let j=0;j<8;j++){
  const x=(i-1.5)*1.175,z=-9.2+(j+.5)*.925
  b(x,-.02,z,1.166,.04,.916,(i===1||i===2?'43525a':'303d49')+'/3',.007)
  for(const a of sides){
   b(x+a*.505,.002,z,.046,.004,.157,rubber)
   b(x+a*.505,.006,z,.023,.005,.107,steel)
  }
 }
 for(const s of sides){
  b(s*2.35,1.42,-5.5,.16,2.84,7.4,blue)
  b(0,1.42,-5.5+s*3.7,4.7,2.84,.16,base)
  b(s*.488,.002,-5.64,.027,.003,5.63,ochre)
  for(let i=0;i<6;i++)b(s*2.249,1.4,-9.2+(i+.5)*7.4/6,.055,2.786,1.219,i%2?steel:blue)
  for(const z of [-8.28,-6.07,-4.29,-2.61]){
   // Leave the starboard run below the beam clear of the knee.
   if(s<0)b(-2.088,2.36,z,.175,.94,.109,steel,.025,0,0,-.648)
   else b(2.137,2.706,z,.24,.181,.166,steel,.012)
   if(s===1)b(0,2.72,z,4.42,.156,.13,steel,.017)
   if(s===1)b(0,2.64,z,3.98,.042,.154,alloy,.01)
  }
  for(let i=0;i<4;i++){
   const x=s*((s===1?2.151:1.71)-i*.117)
   c(x,2.52,-5.46,.049,7.31,[black,rust,steel,black][i],H,0,16,.049,16)
   for(const z of [-8.28,-6.07,-4.29,-2.61])c(x,2.52,z,.057,.063,nickel,H)
  }
  for(const z of [-8.28,-6.07,-4.29,-2.61]){
   b((s===1?1.965:1.49)*s,2.445,z,.501,.04,.077,steel)
   b((s===1?1.733:1.27)*s,2.54,z,.035,.18,.061,base)
  }
 }
 fixture(-.37,2.696,-7.51,1.31,.26,cool,2.04,2.42,2.72)
 fixture(-.05,2.695,-5.33,1.37,.22,warm,2.59,2.18,1.65)
 fixture(.055,2.696,-3.39,1.19,.25,cool,1.99,2.37,2.79)
 // Ladder on the starboard edge, nonslip treads and collar lights.
 G(hx,0,hz,-H,()=>{
  for(const s of sides){
   c(s*.334,1.544,-.399,.025,3.08,gold)
   for(const y of [.077,1.443,2.832])b(s*.334,y,-.436,.081,.068,.072,steel,.009)
   b(s*.383,1.4,-.499,.082,2.8,.081,blue,.01)
   b(s*.383,1.59,-.453,.029,1.68,.016,warm)
   light(s*.383,1.65,-.392,.38,.236,.127,.05,1.34,.04)
  }
  for(let j=0;j<10;j++){
   const y=.24+j*.295
   b(0,y,-.359,.656,.049,.107,nickel,.009)
   b(0,y+.03,-.358,.569,.015,.089,rubber)
   b(0,y,-.303,.319,.02,.008,gold)
  }
  b(0,1.39,-.564,1.01,2.779,.097,base,.018)
  b(0,1.53,-.497,.667,2.228,.046,blue)
  L('up04',0,1.575,-.4735,.44,.17)
 })
 // Tall, insulated heat exchanger with end bonnets, bands and instrument block.
 G(-2.218,0,-7.69,H,()=>{
  b(0,1.12,.129,2.4,2.239,.256,base,.019)
  b(0,.154,.47,2.399,.305,.921,steel,.019)
  for(const x of [-.65,.65]){
   c(x,1.26,.517,.342,1.753,sea,0,0,32)
   for(const s of sides){
    const y=1.26+s*.85
    c(x,y,.517,.361,.109,nickel,0,0,32)
    c(x,y+s*.109,.517,s===1?.222:.329,.111,blue,0,0,32,s===1?.329:.222)
    for(let i=0;i<12;i++){
     const a=i*P/6
     c(x+.337*Math.cos(a),y+s*.065,.517+.337*Math.sin(a),.017,.024,steel,0,0,6)
    }
   }
   for(const y of [.778,1.741]){
    c(x,y,.517,.35,.072,alloy,0,0,32)
    b(x,y,.865,.136,.092,.032,steel,.009)
    bolts(x,y,.881,.085,.043)
   }
   c(x,1.3,.517,.348,.062,alloy,0,0,32)
   b(x,1.3,.834,.32,.19,.036,base,.008)
   for(const s of sides)b(x+s*.155,1.3,.816,.042,.168,.076,steel,.006)
   b(x,1.3,.864,.382,.267,.032,black,.009)
   L(x<0?'flowA':'flowB',x,1.3,.8805,.359,.245)
   for(const s of sides)c(x+s*.43,1.31,.432,.038,1.964,alloy)
  }
  for(let i=0;i<2;i++){
   const y=.69+i*.714
   for(const s of sides){
    c(s*.378,y,.738,.076,.125,blue,0,H,20)
    c(s*.318,y,.738,.092,.024,alloy,0,H,20)
    c(s*.304,y,.738,.085,.008,rubber,0,H,20)
    c(s*.074,y,.738,.079,.012,alloy,0,H,20)
   }
   c(0,y,.738,.058,.616,steel,0,H,20,.058,6)
   c(0,y,.738,.084,.144,i?ochre:teal,0,H,24)
  }
  b(0,2.364,.44,2.36,.183,.48,blue,.014)
  b(0,2.264,.63,2.137,.026,.069,cool)
  light(0,2.193,.81,.805,1.15,1.28,1.93,.035,.113)
 })
 // Supply and return runs, removable strainer bodies.
 G(-2.22,0,-5.36,H,()=>{
  b(0,1.262,.093,1.903,2.524,.182,black)
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.433
   c(x,1.245,.36,.104,2.45,[sea,steel,rust,steel][i],0,0,20)
   for(const y of [.33,1.978]){
    c(x,y,.36,.129,.117,nickel)
    b(x,y,.503,.081,.048,.024,base)
   }
   b(x,1.14,.42,.26,.358,.298,blue,.033)
   c(x,1.17,.588,.11,.056,alloy,H)
   c(x,1.17,.617,.087,.009,black,H)
   b(x,1.17,.63,.123,.016,.014,gold,0,0,0,(i-1.35)*.38)
   c(x,1.445,.36,.112,.054,alloy,0,0,20)
   b(x,1.445,.436,.148,.058,.058,base,.006)
   b(x,1.445,.479,.178,.076,.032,ceramic)
   L('valve'+i,x,1.445,.4955,.162,.064)
  }
  for(const y of [.159,2.311])c(0,y,.345,.149,2.077,steel,0,H)
  b(0,1.743,.533,1.91,.158,.085,steel,.013)
  L('loops',0,1.743,.576,1.44,.123)
  handle(0,.812,.48,1.702,gold)
 })
 G(-2.21,0,-3.17,H,()=>{
  b(0,1.184,.177,1.979,2.367,.356,steel,.021)
  for(const x of [-.63,0,.63]){
   c(x,1.26,.391,.225,1.451,ceramic,0,0,24)
   for(const y of [.531,.895,1.703,1.956])c(x,y,.391,.238,.082,blue,0,0,24)
   b(x,1.34,.612,.26,.219,.038,base,.007)
   L('filter',x,1.34,.6315,.247,.188)
   c(x,.375,.385,.082,.258,alloy)
  }
  vent(0,2.145,.356,1.86,.24)
  b(0,.114,.325,1.961,.218,.648,rubber)
 })
 G(2.22,0,-3.56,-H,()=>{
  b(0,1.181,.244,2.768,2.36,.486,base,.016)
  for(let i=-1;i<2;i++){
   const x=i*.89
   cabinet(x,.554,.528,.88,.872,steel)
   b(x,1.638,.49,.872,1.235,.124,blue,.016)
   vent(x,2.087,.554,.734,.17)
   b(x,1.619,.56,.709,.55,.062,rubber,.015)
   L(i?'buses':'plantView',x,1.619,.5915,.658,.496)
   for(let j=0;j<6;j++){
    const u=x+(j-2.5)*.108
    b(u,1.158,.558,.083,.162,.062,black)
    b(u,1.173,.603,.054,.052,.04,j%3?alloy:rust)
    b(u,1.215,.592,.047,.01,.009,j%3?mint:warm)
   }
  }
  b(0,2.304,.587,2.685,.061,.16,steel)
  b(0,2.265,.645,2.591,.018,.062,cool)
  light(0,2.18,.698,.57,.819,.942,2.37,.05,.121)
 })
 // Sealed continuation and spares rack.
 G(0,0,-1.885,P,()=>{
  b(0,1.26,.133,2.348,2.509,.254,blue,.024)
  b(0,1.133,.289,1.416,2.254,.096,steel,.02)
  frame(0,.32,1.37,2.16)
  for(const s of sides){
   b(s*.316,1.066,.344,.611,2.046,.026,base,.009)
   b(s*.588,1.071,.366,.046,1.812,.024,ochre)
   handle(s*.854,1.238,.289,.665,gold,true)
  }
  b(0,1.47,.375,1.07,.435,.047,black,.012)
  L('isolate',0,1.47,.399,1.021,.39)
  for(const x of [-.314,.314])b(x,1.934,.368,.503,.037,.028,warm)
  light(0,1.866,.502,1.04,.469,.165,.953,.069,.096,.37)
 })
 G(0,0,-9.103,0,()=>{
  b(.52,1.165,.286,3.365,2.32,.56,base,.024)
  for(let i=0;i<5;i++){
   const x=.52+(i-2)*.652
   for(let j=0;j<3;j++)cabinet(x,.489+j*.635,.61,.649,.629,j===1?blue:steel)
   vent(x,2.167,.571,.467,.182)
  }
  b(.52,.105,.307,3.34,.171,.621,rubber)
  b(.52,2.393,.554,2.779,.18,.125,black,.009)
  L('spares05',.52,2.393,.617,2.438,.142)
 })
}
