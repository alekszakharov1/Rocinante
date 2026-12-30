import {storage} from './storage-view.js'
import {deskKit} from './keepsakes.js'
import {surfaceDetail} from './surface-detail.js'
import {makeFreight,travel} from './freight.js'
import {indexFacing} from './facing.js'
import {finishes,messShader} from './mess.js'
import {doors} from './privacy.js'
import {readGeometry,marking} from './geometry.js'
import {airlockTravel,gateLayers,hullLayers,pitch as levelPitch} from './standard.js'
import * as T from 'three'
import {art} from './art.js'

function surfaceNoise(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.width=canvas.height=1024
 let seed=5
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 const img=ctx.createImageData(1024,1024)
 for(let i=0;i<img.data.length;i+=4){
  img.data[i]=rand()*255;img.data[i+1]=rand()*255;img.data[i+2]=128;img.data[i+3]=255
 }
 ctx.putImageData(img,0,0)
 for(let j=0;j<8700;j++){
  const x=rand()*1024,y=rand()*1024
  ctx.strokeStyle=rand()<.52?'#ffffff66':'#00000066'
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()**3*95-3,y+rand()**4*28-3);ctx.stroke()
 }
 const tex=new T.CanvasTexture(canvas);tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.anisotropy=1;return tex
}
function hullShader(map,environment,surfaces,wear,galley=false){
 environment.flipY=false
 environment.wrapS=T.RepeatWrapping
 map.flipY=false;map.generateMipmaps=false;map.minFilter=T.LinearFilter
 return new T.ShaderMaterial({
  defines:galley?{MESS:1}:{},
  uniforms:{watch:{value:0},bayLight:{value:0},leafX:{value:1.25},adaptation:{value:1},finishes:{value:surfaces},fastMode:{value:false},lightMap:{value:map},wear:{value:wear},environment:{value:environment}},
  vertexShader:`
  attribute vec4 finish;
  attribute vec4 boundary;
  uniform sampler2D lightMap;
  varying vec3 pos,N; varying vec4 lit;
  varying vec2 coord;
  varying vec4 panel;
  flat out vec4 paint;
  flat out vec3 probeMin,probeMax;
  flat out vec4 probeCentre;
  void selectProbe(vec3 origin){
   int room=origin.y< -3.48?11:origin.y>3.03?(origin.z< -4.6?(origin.x>3.45?10:5):(origin.z>4.?9:(origin.z>1.&&abs(origin.x)>1.?(origin.x<0.?7:8):6))):origin.y>-.14?(origin.z>0.?0:1):(origin.z < -5.4?4:(origin.z<3.29?2:3));
   const vec3 centres[12]=vec3[12](
    vec3(0,1.37,2.54),vec3(.44,1.32,-2.36),
    vec3(.79,-1.72,-.05),vec3(1.25,-1.71,4.05),vec3(0.,-1.72,-7.2),
    vec3(0.,4.62,-6.8),vec3(.48,4.68,-.52),vec3(-2.54,4.57,2.5),vec3(2.54,4.57,2.5),vec3(0.,4.6,5.25),vec3(4.57,4.69,-6.23),vec3(0.,-4.88,-5.24));
   const vec3 low[12]=vec3[12](
    vec3(-3.4,0.,0.),vec3(-3.4,0.,-5.4),
    vec3(-3.4,-3.2,-5.4),vec3(0.,-3.2,3.29),vec3(-2.35,-3.2,-9.2),
    vec3(-3.45,3.2,-9.25),vec3(-5.,3.2,-4.6),vec3(-5.,3.2,1.),vec3(1.,3.2,1.),vec3(-3.45,3.2,4.),vec3(3.45,3.2,-9.25),vec3(-2.35,-6.4,-9.2));
   const vec3 high[12]=vec3[12](
    vec3(3.4,2.78,5.4),vec3(3.4,2.78,0.),
    vec3(3.4,-.14,3.29),vec3(2.5,-.14,7.36),vec3(2.35,-.36,-5.4),
    vec3(3.45,6.06,-4.6),vec3(5.,6.06,1.),vec3(-1.,6.06,4.),vec3(5.,6.06,4.),vec3(3.45,6.06,6.6),vec3(5.21,6.06,-4.6),vec3(2.35,-3.6,-1.8));
   probeMin=low[room];probeMax=high[room];probeCentre=vec4(centres[room],float(room));
  }
  void main(){
   pos=(modelMatrix*vec4(position,1.)).xyz;
   selectProbe(pos);
   N=mat3(modelMatrix)*normal;
   coord=uv;paint=finish;panel=boundary;
   lit=finish.a>9.5?texture2D(lightMap,uv):vec4(0.);
   gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
  }`,
  fragmentShader:`
  varying vec3 pos,N; varying vec4 lit;
  varying vec2 coord;
  varying vec4 panel;
  uniform sampler2D lightMap,wear,environment;
  uniform mat4 modelMatrix;
  uniform bool fastMode;
  uniform float adaptation,leafX,watch,bayLight;

  flat in vec4 paint;
  flat in vec3 probeMin,probeMax;
  flat in vec4 probeCentre;
  vec3 film(vec3 light){
   // Compress the brightest practical lights while retaining colour in midtones.
   light*=vec3(1.03,1.,.98)*adaptation;
   float grey=dot(light,vec3(.2126,.7152,.0722));
   vec3 x=mix(vec3(grey),light,.84);
   vec3 y=(x*(2.15*x+.09))/(x*(2.09*x+.73)+.16);
   return clamp(y+.002,0.,1.);
  }

  vec3 reflectedRoom(vec3 origin,vec3 direction,float roughness){
   // Project the ray onto the bounds of the current compartment to reduce parallax.
   vec3 walls=mix(probeMin,probeMax,step(vec3(0.),direction));
   vec3 distanceToWall=(walls-origin)/(direction+.00001);
   float travel=clamp(min(distanceToWall.x,min(distanceToWall.y,distanceToWall.z)),.06,9.);
   vec3 d=normalize(origin+direction*travel-probeCentre.xyz);
   vec2 uv=vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);
   #ifdef MESS
   float level=clamp(1.34+roughness*5.35,2.18,5.);
   #else
   float level=clamp(1.58+roughness*5.32,2.18,5.);
   #endif
   float pad=exp2(ceil(level))*.002;
   uv.y=(probeCentre.w+clamp(uv.y,pad,1.-pad))/12.;
   vec3 hit=textureLod(environment,uv,level).rgb;
   // Soften the brightest reflected emitters on brushed panels.
   vec3 reflected=hit*hit*20.8;
   return reflected/(1.+reflected*(.039+.13*roughness));
  }
  vec3 roomBounce(vec3 direction){
   vec2 uv=vec2(atan(direction.z,direction.x)*.15915494+.5,asin(clamp(direction.y,-1.,1.))*.31830989+.5);
   uv.y=(probeCentre.w+clamp(uv.y,.064,.936))/12.;
   vec3 hit=textureLod(environment,uv,5.).rgb;
   return min(hit*hit*3.4,vec3(.42));
  }
  ${surfaceDetail}
  #ifdef MESS
  ${messShader}
  #else
  uniform highp sampler2DArray finishes;
  // Rectangular luminaires in the headwall bays and overhead cargo rails.
  // Intersect the reflected ray with the emitter plane. Broadening grows
  // with distance to the lamp and the microfacet roughness.
  vec3 overhead(vec3 centre,vec2 extent,vec3 ray,float rough){
   float dy=centre.y-pos.y;
   float t=dy/max(.045,ray.y);
   vec2 outside=max(abs(pos.xz+ray.xz*t-centre.xz)-extent,0.);
   float blur=.019+max(t,0.)*rough*rough*.39;
   float lob=blur*blur/(dot(outside,outside)+blur*blur);
   float solid=extent.x*extent.y/((extent.x+blur)*(extent.y+blur));
   return vec3(.81,.939,1.)*(lob*lob*solid*smoothstep(.02,.24,ray.y)*smoothstep(.0,.08,dy));
  }
  #endif
  // The atlas stores the fraction of light retained on night watch in A.
  // Grade reflected light with the receiver, including curved surfaces.
  vec3 watchGain(float retained){
   float work=smoothstep(.15,.55,retained);
   vec3 tint=mix(vec3(.69,.94,1.43),vec3(1.47,.87,.49),work);
   return mix(vec3(1.),tint*(.125+.94*retained),watch);
  }
  // The lens is inset in the fixture. Filter the flutes against the
  // pixel footprint so the pattern doesn't sparkle at long range.
  float diffuser(){
   if(min(panel.z,panel.w)<.042)return 1.;
   vec2 p=panel.z>panel.w?panel.xy:panel.yx;
   float fade=1.-smoothstep(.002,.006,fwidth(p.y));
   float flute=.5+.5*cos(p.y*483.32);
   float cell=.5+.5*cos(p.x*52.36);
   return .93+.18*cell+fade*.36*(flute-.5);
  }
  void main(){
   if(paint.a==1.||paint.a==11.){
    float height=pos.y+(pos.y< -3.48?6.4:pos.y<-.14?3.2:pos.y>3.1?-3.2:0.);
    bool guide=height<.57||length(pos.xz-vec2(1.65,-3.74))<.8;
    bool warm=paint.r>paint.b*1.14;
    vec3 emitter=paint.rgb*mix(vec3(1.),guide?vec3(.86,.78,.62):
      (warm?vec3(.45,.24,.093):(height<1.78?vec3(.37,.28,.23):vec3(.039,.075,.132))),watch);
    #ifdef MESS
    // Frosted diffusers are slightly dimmer beside the retaining frame.
    vec2 inset=panel.zw-abs(panel.xy);
    float falloff=smoothstep(.0,.019,min(inset.x,inset.y));
    float brightness=mix(1.77,4.94,falloff);
    if(pos.y<.2)brightness*=.58;
    gl_FragColor=vec4(film(emitter*brightness*diffuser()),1.);
    #else
    vec2 inset=panel.zw-abs(panel.xy);
    float core=panel.z>0.?smoothstep(.0,.016,min(inset.x,inset.y)):1.;
    gl_FragColor=vec4(film(emitter*diffuser()*mix(1.64,4.35,core)),1.);
    #endif
    #include <colorspace_fragment>
    return;
   }
   vec3 n=normalize(N), eye=normalize(cameraPosition-pos);
   vec3 a=abs(n);
   // Hull parts are baked in the closed pose. All moving groups translate.
   // Anchor grain, wear and scratches to that pose, but light in world space.
   vec3 rest=pos-modelMatrix[3].xyz;
   vec2 q=a.y>max(a.x,a.z)?rest.xz:(a.x>a.z?rest.zy:rest.xy);
   bool pipe=panel.z==0.&&panel.w<0.;
   if(pipe&&!fastMode)q=panel.xy;
   float material=mod(paint.a+.01,10.);
   vec4 baked=paint.a>9.5?lit:texture2D(lightMap,coord);
   vec3 gain=watchGain(baked.a);
   vec3 light=baked.rgb;
   light*=light*6.13;
   // Soft return from painted lining. Scale by local irradiance so
   // unlit cavities stay dark and the watch gain still applies.
   float lux=dot(light,vec3(.2126,.7152,.0722));
   vec3 bounce=mix(vec3(.78,.93,1.),vec3(1.,.79,.57),smoothstep(.0,.16,light.r-light.b));
   if(!fastMode)bounce=mix(bounce,roomBounce(n),.42);
   light+=bounce*(.21*lux/(1.+2.8*lux))*(.66-.28*n.y);
   // Recessed strip above the service channels, including the sliding bay.
   if(pipe){
    float h=rest.y+(rest.y<0.?3.2:0.);
    float spread=1.-smoothstep(.18,1.58,2.15-h);
    light+=vec3(.061,.087,.11)*spread*(.32+.68*max(0.,n.y));
   }
   if(abs(pos.y)<.012&&n.y>.95){
    vec2 foot=abs(pos.xz-vec2(-1.365,2.513))-vec2(.435,0.);
    light*=.59+.41*smoothstep(.268,.385,length(foot));
   }
   // Light admitted from the aisle when the service shutter moves aside.
   if(bayLight!=0.){
    bool port=bayLight<0.;
    vec3 delta=rest-vec3(port?-3.12:3.12,port?-1.832:1.368,port?-2.57824:-1.2563);
    vec3 edge=abs(delta)/vec3(.195,.86,port?.59:.44);
    float gate=1.-smoothstep(.82,1.,max(edge.x,max(edge.y,edge.z)));
    light+=vec3(.24,.31,.38)*gate*abs(bayLight)*(.63+.3*n.y+.2*delta.y);
   }
   // The sliding inner leaf moves to port. Its shadow follows the solid
   // sill and fades across the area lit by the two ceiling fixtures.
   if(pos.y< -3.147&&abs(pos.z-3.29)<1.17&&abs(pos.x-1.25)<.896){
    float gap=abs(pos.z-3.29);
    float penumbra=.036+gap*.38;
    float under=1.-smoothstep(.79-penumbra,.79+penumbra,abs(pos.x-leafX));
    float spill=(1.-smoothstep(.03,1.17,gap))*(1.-under);
    light=light*(1.-.56*under*(1.-smoothstep(0.,.61,gap)))+
      mix(vec3(.29,.133,.044),vec3(.041,.1,.152),smoothstep(3.2,3.38,pos.z))*spill;
   }
   if(fastMode){
    vec3 grain=texture2D(wear,q*.129).rgb-.5;
    float rim=1.-clamp(dot(n,eye),0.,1.);
    float shine=material>4.5&&material<8.?.15:.04;
    float tint=material>4.5&&material<8.?.74:(material>2.5&&material<3.5?.71:1.);
    vec3 rgb=light*paint.rgb*tint*max(.35,1.+dot(grain,vec3(.17,.18,.4)));
    rgb+=(.13+rim*rim)*shine*min(light,vec3(.57));
    gl_FragColor=vec4(film(rgb*gain*.914),1.);
    #include <colorspace_fragment>
    return;
   }
   #ifdef MESS
   vec3 rgb=mess(n,eye,q,light,material);
   #else
   // All four decks use the same generated finish library.
   int k=finishIndex(int(material));
   bool metal=k==5, fabric=k==2||k==7;
   const vec2 scale[8]=vec2[8](vec2(1.33),vec2(1.),vec2(4.4),vec2(1.93),vec2(.51,.89),vec2(.93,2.38),vec2(1.29),vec2(3.21));
   vec4 patina=texture(finishes,vec3(q*vec2(.293,.42)+vec2(.17,.61),0.));
   bool tape=int(material)==8;
   float pixel=max(length(dFdx(pos)),length(dFdy(pos)));
   bool rubber=int(material)==9;
   vec2 st=tape?tapeUV():q*(rubber?vec2(6.6):scale[k]);
   vec4 surface=texture(finishes,vec3(st,rubber?8.:tape?1.:float(k)));
   vec2 edge=panel.zw-abs(panel.xy);
   float rim=panel.z>0.?min(edge.x,edge.y):1.;
   float worn=(1.-smoothstep(.001,.012,rim))*smoothstep(.48,.636,surface.b+patina.b-.5);
   float contact=1.-smoothstep(.0,.034,rim);
   float rough=surface.a+.36*(patina.a-.51);
   float tone=surface.b*2.+.72*(patina.b-.5);

   vec3 base=paint.rgb;
   bool ward=pos.y>3.18&&pos.z< -4.6&&abs(pos.x)<3.45;
   bool hold=pos.y<-.3&&pos.z> -5.4;
   if(tape){
    webbing(tone,rough);
    if(hold)tone*=1.24;
    worn=0.;
   }else if(fabric){
    if(panel.z>0.)upholstery(rim,patina.r,pixel,tone,rough);
    tone*=1.-.137*contact;
    if(panel.z==0.&&k==2&&abs(n.y)>.45){
     // Loft, compression and diagonal folds now come from the actual duvet.
     if(!ward&&paint.r<.43&&pos.y>.28&&abs(n.y)>.68){
      tone*=1.065;
      if(pos.y<3.&&pos.z<0.&&pos.x< -2.6&&pos.z> -5.4){
       float along=mod(-pos.z-2.698,2.386)-1.193;
       float band=min(abs(along+.268),abs(along-.394));
       tone*=1.-.31*(1.-smoothstep(.041,.094,band));
      }
     }else{
      tone*=1.+.156*(patina.b-.5)+.086*(surface.r-.5);
     }
    }
    if(ward){
     // The soft cover is compressed beneath each retaining strap.
     vec2 local=vec2(abs(pos.x)-1.99,pos.z+9.09);
     if(pos.y>4.012&&pos.y<4.08&&abs(local.x)<.462&&paint.r>.25){
      float belt=min(abs(local.y-1.128),min(abs(local.y-1.832),abs(local.y-2.432)));
      float border=min(.461-abs(local.x),min(abs(local.y-1.22),abs(local.y-2.115)));
      float shadow=1.-smoothstep(.05,.101,belt);
      tone*=1.-.265*shadow-.22*(1.-smoothstep(.005,.04,border));
     }
     rough=max(.69,rough);
    }
    worn=0.;
   }else if(k==3){
    float rub=1.-smoothstep(.021,.148,abs(abs(pos.x-1.25)-.383)+.079*(patina.r-.5));
    rub*=step(pos.y,-3.13)*step(-4.25,pos.z);
    if(hold){
     // The guide shoes polish the track rather than the whole floor.
     float track=min(abs(pos.x+.552),min(abs(pos.x-.571),abs(pos.x+2.218)));
     float scuff=(1.-smoothstep(.048,.116,track+.049*(patina.b-.5)))*step(pos.z,2.944)*step(-4.59,pos.z);
     rough-=.147*scuff;
     tone+=.194*scuff;
    }
    rough-=.145*rub;
    tone*=.72+.091*rub-.102*contact;
    worn*=.17;
   }else{
    tone*=1.-.115*contact;
    rough+=.054*contact;
   }
   float deckY=pos.y+(pos.y< -3.48?6.4:pos.y<-.14?3.2:pos.y>3.03?-3.2:0.);
   if(abs(n.y)<.38&&deckY>-.005&&deckY<.046){
    float floorAO=1.-smoothstep(0.,.046,deckY);
    tone*=1.-.16*floorAO;
    rough+=.045*floorAO;
   }
   vec2 fillet=vec2(0.);
   if(rubber){
    moulded(surface,rim,pixel,base,tone,rough);
    worn=0.;
   }else if(metal){
    satin(surface,patina,rim,base,tone,rough);
    // Seal channel follows the projecting cover, inside the corner bolts.
    if(abs(panel.w-.834)<.0002&&panel.z>.12&&panel.z<.58){
     vec2 d=abs(panel.xy)-panel.zw+vec2(.068);
     float joint=length(max(d,0.))+min(max(d.x,d.y),0.)-.029;
     float seal=1.-smoothstep(.002,.004+min(pixel,.005),abs(joint));
     tone*=1.-.78*seal;
     rough+=.32*seal;
     float witness=1.-smoothstep(.002,.004,abs(edge.y-.061));
     tone+=.43*witness*(1.-smoothstep(.005,.011,abs(edge.x-.05)));
    }
    // Weld across the fixed top and bottom lips at each end of the frame.
    if(abs(panel.w-.0315)<.0002&&panel.z>.6&&edge.x<.1){
     fillet=weld(panel.y,edge.x-.048,pixel,base,tone,rough).yx;
     fillet.x*=-sign(panel.x);
    }
    if(hold&&panel.z>.05&&panel.w>.024&&panel.w<.05){
     fillet=weld(panel.x,abs(panel.y)-panel.w+.009,pixel,base,tone,rough);
     fillet.y*=sign(panel.y);
    }
   }
   // Drive access grips are yellow-coated tubes. Work in the closed pose
   // so the worn thumb rest travels with either sliding hatch cover.
   if(panel.z==0.&&paint.r>.48&&paint.b<.1&&abs(rest.x-1.65)<.175&&
      abs(rest.z+4.525)<.078&&min(abs(rest.y-1.415),abs(rest.y+1.785))<.018){
    float scuff=1.-smoothstep(.048,.128,abs(rest.x-1.645)+.053*(patina.b-.5));
    float fleck=smoothstep(.61,.72,surface.b+.32*(patina.r-.5));
    worn+=scuff*fleck;
    rough-=scuff*.18;
    tone*=1.+scuff*(.085+.49*(surface.b-.5));
   }
   if(hold&&k==6){
    float band=abs(mod(pos.y+3.2-.049,.877)-.556);
    float grip=(1.-smoothstep(.042,.122,band))*smoothstep(.34,.58,surface.b+.5*(patina.b-.5));
    rough-=.091*grip;
    worn+=.17*grip*(1.-smoothstep(.012,.061,rim));
   }
   if((k==0&&!rubber)||k==5)liner(n,pixel,base,tone,rough);
   rough=clamp(rough-.158*worn,.208,.93);
   base=mix(base*max(.31,tone),vec3(.32,.33,.32),worn*.46);
   vec2 slope=(surface.rg-.502)*(metal?.81:fabric?.43:.56)+(patina.rg-.502)*.26;
 microFinish(int(material),surface,pixel,rim,slope,rough);
 rough=clamp(rough,.21,.93);
   slope+=fillet;
   vec3 perturb=a.y>max(a.x,a.z)?vec3(slope.x,0.,slope.y):(a.x>a.z?vec3(0.,slope.y,slope.x):vec3(slope,0.));
   if(pipe)perturb=vec3(-n.y*sign(n.x)*slope.y,abs(n.x)*slope.y,slope.x);
   // The brushed grain is quieter on rolled metal than on flat sheets.
   // Suppress unresolved normal detail before computing the reflection.
   bool rolled=metal&&panel.z==0.;
   perturb*=mix(rolled?.39:.67,.21,smoothstep(.002,.014,pixel));
   vec3 normal=normalize(n+perturb);
   float grazing=1.-clamp(dot(normal,eye),.01,1.);
   float g2=grazing*grazing;
   float conductor=metal?.68:worn*.4;
   vec3 f0=mix(vec3(fabric?.012:k==3?.068:.044),base,conductor);
   vec3 fres=finishFresnel(f0,g2*g2*grazing,rough);
   // Reduce the high-frequency normal lobe for distant, matte finishes.
   vec3 glossy=normalize(n+perturb*mix(.19,.62,conductor));
   vec3 spec=reflectedRoom(pos,reflect(-eye,glossy),rough);
   float visibility=.12+.88*smoothstep(.018,.58,length(light));
   vec3 rgb=light*base*(1.-.68*conductor)*(1.-fres);
   if(k==2&&panel.z==0.)rgb*=clamp(.86+.22*normal.y+.06*abs(normal.x),.68,1.07);

   // Broad highlights from the recessed strips on longitudinal pipe runs.
   // Use the nearest point of the line source along Z. Avoid projecting a
   // ceiling reflection onto the vertical mounting plates.
   if(panel.z==0.&&abs(n.z)<.14&&pos.y> -2.45&&pos.y<1.97){
    bool lock=hold&&abs(pos.z-4.453)<.476&&abs(pos.x-1.25)>.837;
    bool shop=abs(pos.z+6.583)<.364&&pos.x< -1.96&&pos.y<0.;
    bool hab=pos.x>2.99&&abs(pos.z+2.852)<1.17&&pos.y>.76;
    bool rack=hold&&pos.x< -3.0&&abs(pos.z+.427)<1.56;
    if(lock||shop||hab||rack){
     // A room probe cannot represent the recessed pipe channel. Use the
     // local indirect irradiance here, keeping the directional strip below.
     spec=vec3(.079,.094,.108)+min(light,vec3(1.))*.19;
     float sourceX=lock?1.25+sign(pos.x-1.25)*.815:shop?-1.939:hab?2.973:-2.973;
     vec2 incident=normalize(vec2(sourceX-pos.x,(hab?2.149:-1.051)-pos.y));
     vec2 view=eye.xy;
     vec2 ray=reflect(-view,normalize(glossy.xy));
     float d=1.-dot(incident,ray/max(.001,length(view)));
     float lobe=.024+rough*rough*.12;
     float energy=lobe/(max(0.,d)+lobe);
     rgb+=vec3(.72,.89,1.)*energy*energy*visibility*(metal?.39:.115)
       *smoothstep(.04,.55,length(view))*smoothstep(.0,.32,n.y);
    }
   }
   float specScale=(k==2||tape)?.18:(k==7?.58:1.);
   rgb+=spec*fres*((1.17-.62*rough)*visibility*specScale);
   if((metal||k==3)&&(ward||hold||pos.y< -3.48)){
    vec3 ray=reflect(-eye,glossy);
    vec3 bar=vec3(0.);
    if(pos.y< -3.48){
     bar=overhead(vec3(.055,-3.756,-3.39),vec2(.595,.125),ray,rough)
       +overhead(vec3(-.05,-3.757,-5.33),vec2(.685,.11),ray,rough)*vec3(1.25,.78,.51)
       +overhead(vec3(-.37,-3.756,-7.51),vec2(.655,.13),ray,rough);
    }else if(ward&&abs(pos.x)>.88){
     float centre=sign(pos.x)*1.99;
     bar=overhead(vec3(centre-.395,5.558,-7.58),vec2(.127,1.024),ray,rough)
        +overhead(vec3(centre+.395,5.558,-7.58),vec2(.127,1.024),ray,rough);
    }else if(hold&&pos.z>3.29){
     bar=overhead(vec3(1.25,-.687,6.26),vec2(.594,.108),ray,rough);
    }else if(hold&&pos.z>-.1){
     float x=1.574*sign(pos.x);
     bar=overhead(vec3(x,-.52,.622),vec2(.136,.62),ray,rough)
        +overhead(vec3(x,-.52,2.227),vec2(.136,.62),ray,rough);
    }
    rgb+=bar*fres*visibility*(metal?2.35:1.04);
   }
   if(k==2)rgb+=light*nap(base,surface.b,grazing);
   if(k==7)rgb+=light*vec3(.115,.108,.099)*g2;
   // Satin clearcoat on the painted panels. Keep the seal and fabric matte.
   if(k==0&&material<.5&&panel.z>.095)
    rgb+=spec*visibility*(.018+.046*g2)*(1.-.7*rough);
   #endif

   gl_FragColor=vec4(film(rgb*gain*.914),1.);
   #include <colorspace_fragment>
  }
`
 })
}
const haloTrim=.78
function haloMap(){
 const cn=document.createElement('canvas');cn.width=cn.height=128
 const ctx=cn.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 for(let i=0;i<=20;i++){
  const t=i/20,u=t*haloTrim
  const a=Math.max(0,.26*(1-u)**3+.18*(1-u)**8-.0028*t*t)
  g.addColorStop(t,'rgba(255,255,255,'+a.toFixed(5)+')')
 }
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(cn)
}
export async function setup(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||(a.object.userData.dist??0)-(b.object.userData.dist??0)||a.material.id-b.material.id||a.id-b.id)
 const camera=new T.PerspectiveCamera(67,1,.028,24)
 const scene=new T.Scene()
 const layers=Array.from({length:32},()=>new T.Group())
 scene.add(...layers)
 const base=(document.querySelector('link[rel=icon]')?.getAttribute('href')||'').replace(/mark\.svg$/,'')
 const asset=p=>p[0]==='/'&&base&&!base.startsWith('data:')?base+p.slice(1):p
 const mark=new Image();mark.src=asset('/mark.svg')
 const [meta,raw,map,environment,packed]=await Promise.all([
  fetch(asset('/manifest.json')).then(r=>r.json()),
  fetch(asset('/hull.bin')).then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),
  fetch(asset('/light.png')).then(r=>r.blob()).then(async blob=>{
   // Alpha is data. Premultiplication would destroy dim irradiance samples.
   const bitmap=await createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'})
   const atlas=new T.Texture(bitmap)
   atlas.needsUpdate=true
   return atlas
  }),new T.TextureLoader().loadAsync(asset('/probes.png')),
  fetch(asset('/finishes.bin')).then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),mark.decode(),
  document.fonts.load('400 24px "Russo One"','ABCD'),document.fonts.load('500 16px "IBM Plex Mono"','ABCD')
 ])
 const wear=surfaceNoise(),textures=finishes(packed)
 const mat=hullShader(map,environment,textures,wear),mess=hullShader(map,environment,textures,wear,true)
 const labels=new Map(),lockers=storage(scene,labels)
 for(const [k,geometry] of readGeometry(meta,raw)){
  geometry.computeBoundingBox()
  const b=geometry.boundingBox
  const galley=k===0&&b.min.z+b.max.z>0
  lockers.split(k,geometry)
  if(geometry.index.count)layers[k].add(new T.Mesh(geometry,galley?mess:mat))
 }
 // The two jamb skins end either side of the door pocket. Close the
 // sightline into the lift pit below the gate, clear of the moving floor.
 const sill=new T.BoxGeometry(.091,.144,1.596)
 sill.translate(-.222,-.08,-1.11)
 const lining=new T.MeshBasicMaterial({color:0x25313c})
 for(const [d,k] of hullLayers.slice(0,3).entries()){
  const strip=new T.Mesh(sill,lining)
  strip.position.y=[0,-levelPitch,levelPitch][d]
  layers[k].add(strip)
 }

 // Seven printed sleeves per rack, one texture and one draw per opening.
 const lineArt=document.createElement('canvas')
 lineArt.width=256;lineArt.height=1024
 const pen=lineArt.getContext('2d')
 for(let i=0;i<7;i++){
  const y=128*i
  if(i<2){
   pen.fillStyle='#80ddeb'
   pen.fillRect(0,y+4,256,120)
  }
  pen.fillStyle='#192329'
  pen.font='76px "Russo One"'
  pen.fillText('L–0'+(i+1)+(i===0?' IN':i===1?' RT':''),14,y+88,222)
  pen.fillRect(15,y+98,218,5)
 }
 const ink=new T.MeshBasicMaterial({map:new T.CanvasTexture(lineArt),transparent:true,depthWrite:false})
 ink.map.anisotropy=4
 const racks=new Map()
 for(const [k,id,w,h,m] of meta.decals){
  if(id==='parts'||id==='orbit')deskKit(layers[k],labels,new T.Vector3(m[12],m[13]-1.583,m[14]+.2324),id==='orbit')
  if(/^line[0-6]$/.test(id)){
   const index=Number(id[4]),rack=k+'/'+m[14]
   if(!racks.has(rack))racks.set(rack,{k,positions:[],uv:[]})
   const {positions,uv}=racks.get(rack)
   const matrix=new T.Matrix4().fromArray(m)
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
    positions.push(...new T.Vector3((u-.5)*w,(v-.5)*h,0).applyMatrix4(matrix).toArray())
    uv.push(u,1-(index+1-v)/8)
   }
   continue
  }
  const pantry=k===0&&id==='stores'
  const key=id==='note'&&m[14]<-8.95?'orchard':id==='service'?'manifold'+(k===0?'03': '04')+'-'+(m[14]>3?'L':m[14]<-5?'W':m[12]>0?'S':'P')+(m[12]>1?'2':'1'):pantry?'supplyDoor'+Math.round(3-m[12]/.91):id==='wear'?id+labels.size:id==='interdeck'&&k===17?'upperPanel':id
  if(!labels.has(key))labels.set(key,art(key==='orchard'||id==='service'||pantry||key==='upperPanel'?key:id,w,h,mark,id==='wear'?labels.size:0))
  const plane=new T.Mesh(marking(id,id==='wear'?w*.5:w,h),labels.get(key))
  plane.applyMatrix4(new T.Matrix4().fromArray(m));(lockers.decal(id,k,m)||layers[k]).add(plane)
 }
 for(const {k,positions,uv} of racks.values()){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.computeVertexNormals()
  layers[k].add(new T.Mesh(geometry,ink))
 }
 const glow=haloMap(),halos=[],haloMats=new Map()
 for(const [x,y,z,r,g,b,size] of meta.halos){
  const color=new T.Color(r,g,b).multiplyScalar(1/Math.max(r,g,b))
  const night=r>b?.54:.26,mKey=color.getHexString()+night
  let spriteMat=haloMats.get(mKey)
  if(!spriteMat){
   spriteMat=new T.SpriteMaterial({map:glow,color,depthWrite:false,blending:T.AdditiveBlending})
   haloMats.set(mKey,spriteMat)
   halos.push([spriteMat,night])
  }
  const sprite=new T.Sprite(spriteMat)
  sprite.scale.setScalar(size*3.09*haloTrim);sprite.position.set(x,y+.045,z)
  layers[y< -3.42?29:y>3.1?13:y<-.14?1:0].add(sprite)
 }
 // The large, opaque surfaces of the current deck provide early depth
 // rejection before shading fittings behind them. Reuse the exact triangles.
 const depthMaterial=new T.MeshBasicMaterial({colorWrite:false,polygonOffset:true,
  polygonOffsetFactor:1,polygonOffsetUnits:3})
 function depthPanel(k){
  const vertices=[],indices=[],vertMap=new Map()
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  for(const mesh of layers[k].children){
   if(mesh.material!==mat&&mesh.material!==mess)continue
   const {attributes:{position:p},index}=mesh.geometry
   const src=index?.array
   for(let j=0;j<(index?.count??p.count);j+=3){
    const u=src?src[j]:j,v=src?src[j+1]:j+1,w=src?src[j+2]:j+2
    a.fromBufferAttribute(p,u)
    b.fromBufferAttribute(p,v).sub(a)
    c.fromBufferAttribute(p,w).sub(a)
    if(b.cross(c).lengthSq()<(k===2?.00012:.00045))continue
    for(const i of [u,v,w]){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
     const key=x+','+y+','+z
     let idx=vertMap.get(key)
     if(idx===undefined){
      idx=vertices.length/3
      vertMap.set(key,idx)
      vertices.push(x,y,z)
     }
     indices.push(idx)
    }
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setIndex(vertices.length/3>65535?new T.Uint32BufferAttribute(indices,1):new T.Uint16BufferAttribute(indices,1))
  const mesh=new T.Mesh(geo,depthMaterial)
  indexFacing(mesh,.5)
  mesh.renderOrder=-2
  scene.add(mesh)
  return mesh
 }
 // The sight glass remains transparent. Only opaque faces of the moving
 // leaf can reject hidden surfaces inside the chamber before shading.
 const depthPanels=hullLayers.map(depthPanel)
 const airlockDepth=depthPanel(2)
 const frustum=new T.Frustum(),vp=new T.Matrix4()
 // The opposite deck can only be seen through the window or the open hatch.
 // Clip entire static batches against the four planes from the eye to its rim.
 const opening=new T.Box3(),centre=new T.Vector3(1.65,-.082,-3.31)
 const rim=[[-1,-1],[1,-1],[1,1],[-1,1]]
 const planes=rim.map(()=>new T.Plane())
 const corners=rim.map(()=>new T.Vector3())
 const triA=new T.Vector3(),triB=new T.Vector3(),triC=new T.Vector3()
 for(const layer of hullLayers.map(k=>layers[k])){
  for(const mesh of layer.children){
   mesh.updateMatrix()
   mesh.matrixAutoUpdate=false
   if(mesh.isSprite){
    const r=mesh.scale.x*.72
    mesh.userData.bounds=new T.Box3(mesh.position.clone(),mesh.position.clone()).expandByScalar(r)
    continue
   }
   indexFacing(mesh)
   const p=mesh.geometry.attributes.position,idx=mesh.geometry.index
   if(p.count===4&&mesh.material.side===T.FrontSide){
    triA.fromBufferAttribute(p,idx?idx.getX(0):0).applyMatrix4(mesh.matrix)
    triB.fromBufferAttribute(p,idx?idx.getX(1):1).applyMatrix4(mesh.matrix).sub(triA)
    triC.fromBufferAttribute(p,idx?idx.getX(2):2).applyMatrix4(mesh.matrix).sub(triA)
    triB.cross(triC).normalize()
    mesh.userData.front=[triB.x,triB.y,triB.z,triB.dot(triA)-1e-4]
   }
   mesh.geometry.computeBoundingBox()
   mesh.userData.bounds=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix)
   mesh.userData.centre=mesh.userData.bounds.getCenter(new T.Vector3())
  }
 }
 // Local bounding boxes for auxiliary moving layers (doors, lift, gates, panels, hatch covers).
 const auxBounds=new Map(),tmpBox=new T.Box3()
 for(const k of [2,3,4,5,6,7,8,9,10,11,12,14,15,16,17,18,19,20,21,22,23,24,26,28,30,31]){
  const grp=layers[k]
  grp.updateMatrixWorld(true)
  const b=new T.Box3().setFromObject(grp,true)
  if(!b.isEmpty())auxBounds.set(k,b)
 }
 const support=new T.Vector3()
 function outside(plane,bounds){
  const {min,max}=bounds,n=plane.normal
  support.set(n.x>0?max.x:min.x,n.y>0?max.y:min.y,n.z>0?max.z:min.z)
  return plane.distanceToPoint(support)<-.01
 }
 // Only apply a doorway to batches wholly across its partition.
 // Overlapping trim, frames and meshes visible through the opening always stay.
 // One partition can have several openings. Bounds may span rooms, so
 // reject a batch only when it misses ALL openings on that partition.
 const partitions=[
  [0,0,[[1.7,.92]]],[0,-5.4,[[-.48,.69]]],[1,-5.4,[[0,.81]]],
  [1,3.29,[[1.25,.87],[-1.84,.69]]],[13,1,[[0,1.08]]],
  [13,-4.6,[[-.24,.86],[4.35,.59,0]]],[13,4,[[0,.69]]]
 ].map(([layer,z,apertures])=>{
  const y=layer===0?0:layer===1?-levelPitch:levelPitch
  const windows=apertures.map(([x,w,door])=>{
   const centre=new T.Vector3(x,y+1.15,z)
   const corners=rim.map(([u,v])=>new T.Vector3(x+u*w,y+1.15+v*1.25,z))
   return {centre,corners,box:new T.Box3().setFromPoints(corners),planes:rim.map(()=>new T.Plane()),door}
  })
  return {layer,z,y,windows,active:false,dist:0}
 })
 // Single-door side and end rooms whose interiors are invisible from outside
 // unless the eye stands before the open doorway (and vice versa).
 const enclosures=[
  [13,-5.1,-1.82,-2.14,1.0,'z',-2.14,-1,-2.615,.64,-1],
  [13,-5.1,-1.0,1.0,4.0,'x',-1.0,1,2.5,.66,1],
  [13,1.0,5.1,1.0,4.0,'x',1.0,-1,2.5,.66,2],
  [13,1.0,5.1,-1.62,1.0,'x',1.0,-1,-.31,.66,-1],
  [13,3.45,5.3,-9.3,-2.14,'x',3.45,-1,-3.37,1.28,-1],
  [0,-3.5,1.25,-9.3,-6.4,'z',-6.4,1,.59,.58,3],
  [0,1.25,3.5,-9.3,-5.4,'x',1.25,-1,-5.91,.55,4]
 ].map(([layer,xMin,xMax,zMin,zMax,axis,face,outSign,u,w,door])=>{
  const y=layer===0?0:layer===1?-levelPitch:levelPitch
  const other=axis==='x'?'z':'x'
  const pt=(a,b,yy)=>axis==='x'?new T.Vector3(a,yy,b):new T.Vector3(b,yy,a)
  const centre=pt(face,u,y+1.15)
  const corners=rim.map(([su,sv])=>pt(face,u+su*w,y+1.15+sv*1.25))
  const aperture={centre,corners,box:new T.Box3().setFromPoints(corners),planes:rim.map(()=>new T.Plane()),inView:false}
  return {layer,y,xMin,xMax,zMin,zMax,axis,other,face,outSign,u,w,door,aperture,mode:0}
 })
 function throughPartition(partition,bounds){
  openings:for(const aperture of partition.windows){
   if(!aperture.inView)continue
   for(const plane of aperture.planes)if(outside(plane,bounds))continue openings
   return true
  }
  return false
 }
 function clipPlanes(eye,centre,corners,planes){
  planes.forEach((plane,i)=>{
   plane.setFromCoplanarPoints(eye,corners[i],corners[(i+1)%4])
   if(plane.distanceToPoint(centre)<0)plane.negate()
  })
 }
 const activePartitions={0:[],1:[],13:[]}
 function boxVisibleByPortals(layer,bounds){
  for(const p of (activePartitions[layer]||[])){
   const behind=lastEye.z>p.z?bounds.max.z<p.z-.03:bounds.min.z>p.z+.03
   if(behind&&!throughPartition(p,bounds))return false
  }
  for(const e of enclosures){
   if(e.layer!==layer||!e.mode)continue
   if(e.mode===1){
    const out=bounds.max.x<e.xMin-.03||bounds.min.x>e.xMax+.03||bounds.max.z<e.zMin-.03||bounds.min.z>e.zMax+.03
    if(!out)continue
    if((e.door>=0&&currentPrivacy[e.door]===0)||!e.aperture.inView)return false
    for(const plane of e.aperture.planes)if(outside(plane,bounds))return false
   }else{
    const inside=bounds.min.x>e.xMin+.03&&bounds.max.x<e.xMax-.03&&bounds.min.z>e.zMin+.03&&bounds.max.z<e.zMax-.03
    if(!inside)continue
    if(e.mode===-2||!e.aperture.inView)return false
    for(const plane of e.aperture.planes)if(outside(plane,bounds))return false
   }
  }
  return true
 }
 function boxVisible(layer,bounds){
  return frustum.intersectsBox(bounds)&&boxVisibleByPortals(layer,bounds)
 }
 let plantOpen=false,currentPrivacy=doors.map(d=>d.initial),currentSlot=-1,currentExt=0,currentRiding=false
 const lastEye=new T.Vector3()
 function updateDecks(hatch,upperHatch,riding){
  const eye=camera.position
  lastEye.copy(eye)
  const currentDeck=eye.y< -3.35?3:eye.y<-.12?1:eye.y>3.08?2:0
  const currentHull=hullLayers[currentDeck]
  activePartitions[0].length=activePartitions[1].length=activePartitions[13].length=0
  for(const p of partitions){
   p.active=eye.y>p.y+.01&&eye.y<p.y+2.82&&Math.abs(eye.z-p.z)>.22
   if(!p.active)continue
   p.dist=Math.abs(eye.z-p.z)
   activePartitions[p.layer].push(p)
  }
  for(const k of [0,1,13]){
   const list=activePartitions[k]
   list.sort((a,b)=>a.dist-b.dist)
   for(let i=0;i<list.length;i++){
    const p=list[i]
    for(const aperture of p.windows){
     if(aperture.door!==undefined&&currentPrivacy[aperture.door]===0){aperture.inView=false;continue}
     let ok=frustum.intersectsBox(aperture.box)
     if(ok)for(let j=0;j<i;j++){
      const near=list[j]
      const behind=eye.z>near.z?aperture.box.max.z<near.z-.03:aperture.box.min.z>near.z+.03
      if(behind&&!throughPartition(near,aperture.box)){ok=false;break}
     }
     aperture.inView=ok
     if(ok)clipPlanes(eye,aperture.centre,aperture.corners,aperture.planes)
    }
   }
  }
  for(const e of enclosures){
   e.mode=0
   if(eye.y<=e.y+.01||eye.y>=e.y+2.82)continue
   const inThreshold=Math.abs(eye[e.axis]-e.face)<=.24&&Math.abs(eye[e.other]-e.u)<=e.w+.24
   if(inThreshold)continue
   const inRoom=eye.x>e.xMin&&eye.x<e.xMax&&eye.z>e.zMin&&eye.z<e.zMax
   if(inRoom){
    e.mode=1
    if(e.door>=0&&currentPrivacy[e.door]===0){e.aperture.inView=false;continue}
    const ok=frustum.intersectsBox(e.aperture.box)
    e.aperture.inView=ok
    if(ok)clipPlanes(eye,e.aperture.centre,e.aperture.corners,e.aperture.planes)
   }else{
    if(e.door>=0&&currentPrivacy[e.door]===0){e.mode=-2;continue}
    if((eye[e.axis]-e.face)*e.outSign<=.22){e.mode=-2;continue}
    let ok=frustum.intersectsBox(e.aperture.box)
    if(ok)for(const p of (activePartitions[e.layer]||[])){
     const behind=eye.z>p.z?e.aperture.box.max.z<p.z-.03:e.aperture.box.min.z>p.z+.03
     if(behind&&!throughPartition(p,e.aperture.box)){ok=false;break}
    }
    e.mode=-1
    e.aperture.inView=ok
    if(ok)clipPlanes(eye,e.aperture.centre,e.aperture.corners,e.aperture.planes)
   }
  }
  const checkPortal=(currentDeck===0&&eye.z>.22)||(currentDeck===1&&eye.z>3.51)
  for(const k of hullLayers){
   // The machinery space has an opaque cover. Only its shaft connects to 04.
   const below=eye.y< -3.35
   if((k===29&&!below||k!==29&&below)&&(!plantOpen||k!==1&&k!==29)){
    layers[k].visible=false
    continue
   }
   const above=k===13||k===0&&eye.y<0
   const upper=k===13||k===0&&eye.y>0
   centre.y=(upper?levelPitch:0)-.082
   const opposite=k!==29&&!below&&!riding&&(above?eye.y<centre.y-.38:eye.y>centre.y+.38)
   if(opposite){
    const open=(upper?upperHatch:hatch)>0
    const dx=open?.83:.26,dz=open?.73:.26
    rim.forEach(([x,z],i)=>corners[i].set(centre.x+x*dx,centre.y,centre.z+z*dz))
    opening.setFromPoints(corners)
    layers[k].visible=frustum.intersectsBox(opening)&&(!checkPortal||plantOpen||boxVisibleByPortals(currentHull,opening))
    if(!layers[k].visible)continue
    clipPlanes(eye,centre,corners,planes)
    const list=activePartitions[k]
    for(const p of partitions){
     if(p.layer!==k||Math.abs(eye.z-p.z)<=.22||(eye.z-p.z)*(-3.31-p.z)<=0)continue
     p.dist=Math.abs(eye.z-p.z)
     list.push(p)
    }
    list.sort((a,b)=>a.dist-b.dist)
    for(const p of list){
     for(const aperture of p.windows){
      if(aperture.door!==undefined&&currentPrivacy[aperture.door]===0){aperture.inView=false;continue}
      const ok=frustum.intersectsBox(aperture.box)&&!planes.some(pl=>outside(pl,aperture.box))
      aperture.inView=ok
      if(ok)clipPlanes(eye,aperture.centre,aperture.corners,aperture.planes)
     }
    }
   }else layers[k].visible=true
   for(const mesh of layers[k].children){
    const front=mesh.userData.front
    if(front&&eye.x*front[0]+eye.y*front[1]+eye.z*front[2]<=front[3]){
     mesh.visible=false
     continue
    }
    const bounds=mesh.userData.bounds
    mesh.visible=frustum.intersectsBox(bounds)&&(!opposite||!planes.some(p=>outside(p,bounds)))&&boxVisibleByPortals(k,bounds)
    if(!mesh.visible)continue
    if(mesh.userData.centre)mesh.userData.dist=eye.distanceToSquared(mesh.userData.centre)
    mesh.userData.faceEye?.(eye,frustum,camera)
   }
  }
  // Prune dependent moving layers and lockers using the same portal cones.
  const pruneAux=(k,hostLayer)=>{
   if(!layers[k].visible||plantOpen)return
   if(hostLayer>=0&&!layers[hostLayer].visible){layers[k].visible=false;return}
   const local=auxBounds.get(k)
   if(!local)return
   tmpBox.copy(local).translate(layers[k].position)
   if(!frustum.intersectsBox(tmpBox)){layers[k].visible=false;return}
   if(hostLayer>=0&&!boxVisibleByPortals(hostLayer,tmpBox))layers[k].visible=false
  }
  pruneAux(2,1)
  airlockDepth.visible=layers[2].visible
  pruneAux(5,1)
  pruneAux(6,riding||currentDeck===3?-1:currentHull)
  pruneAux(11,0);pruneAux(12,1)
  for(const [d,host] of hullLayers.slice(0,3).entries()){
   pruneAux(gateLayers[d],host);pruneAux(gateLayers[d]+1,host)
  }
  doors.forEach(({layer,side,deck})=>{
   for(const sign of side?[side]:[-1,1])pruneAux(layer+Number(sign>0),hullLayers[deck])
  })
  pruneAux(28,13)
  const shaftHost=riding||hatch>0||upperHatch>0||currentDeck===3?-1:currentHull
  if(currentDeck===2&&!layers[0].visible&&!riding)layers[3].visible=layers[4].visible=false
  else{pruneAux(3,shaftHost);pruneAux(4,shaftHost)}
  if(currentDeck===1&&!layers[0].visible&&!riding)layers[14].visible=layers[17].visible=false
  else{pruneAux(14,shaftHost);pruneAux(17,shaftHost)}
  pruneAux(30,-1);pruneAux(31,-1)
  lockers.update(layers,currentSlot,currentExt,boxVisible)
 }
 const profiles={
  fast:{ratio:1,pixels:800000},
  balanced:{ratio:1.2,pixels:1650000},
  high:{ratio:1.55,pixels:2950000}
 }
 let profile
 function setQuality(name){
  if(profile===profiles[name])return
  profile=profiles[name]
  mess.uniforms.fastMode.value=mat.uniforms.fastMode.value=name==='fast'
  const taps=name==='high'?4:1
  for(const tex of [textures,mat.uniforms.wear.value]){
   if(tex.anisotropy===taps)continue
   tex.anisotropy=taps
   tex.needsUpdate=true
  }
  needsResize=true
 }
 function resize(){
  camera.aspect=innerWidth/innerHeight
  camera.fov=Math.max(63,Math.min(83,90-camera.aspect*15))
  camera.updateProjectionMatrix()
  // Keep the drawing buffer and the material stable between resize events.
  const scale=Math.min(devicePixelRatio,profile.ratio,Math.sqrt(profile.pixels/(innerWidth*innerHeight)))
  renderer.setDrawingBufferSize(innerWidth,innerHeight,scale)
 }
 // Resizing clears WebGL. Change the buffer and draw in the same frame.
 let needsResize=true
 addEventListener('resize',()=>{needsResize=true})
 lockers.finish(mat,mess)
 const transfers=[...labels.values()].filter(m=>m.isMeshBasicMaterial).map(m=>[m,m.color.clone()])
 let freight,previousWatch
 function render({slot,extension,x,y,z,yaw,pitch,zoom=1,door,hatch,upperHatch,cover,armed,platform,gates,riding,drive,privacy,job,plant=0,watch=0}){
  if(watch!==previousWatch){
   previousWatch=watch
   mat.uniforms.watch.value=mess.uniforms.watch.value=watch
   for(const [spriteMat,night] of halos)spriteMat.opacity=1-watch*(1-night)
   for(const [m,base] of transfers)m.color.copy(base).multiplyScalar(1-.48*watch)
  }
  if(needsResize){resize();needsResize=false}
  if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
  camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,0,'YXZ')
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  plantOpen=plant>0;currentPrivacy=privacy;currentSlot=slot;currentExt=extension;currentRiding=riding
  for(const k of hullLayers)layers[k].visible=true
  const current=y< -3.35?3:y<-.12?1:y>3.08?2:0
  layers[30].position.z=-1.047*plant
  layers[31].visible=layers[30].visible=true
  doors.forEach(({layer,dx,dz,side,travel,deck},i)=>{
   const p=privacy[i],shift=p*p*(3-2*p)*travel
   for(const sign of side?[side]:[-1,1]){
    const leaf=layers[layer+Number(sign>0)]
    leaf.position.set(dx*sign*shift,0,dz*sign*shift)
    leaf.visible=true
   }
  })
  layers[28].visible=true
  layers[28].position.x=travel*(job?.drawer||0)
  layers[6].visible=layers[4].visible=layers[14].visible=layers[3].visible=layers[17].visible=current!==3||plantOpen
  layers[6].position.y=-levelPitch*platform
  for(let deck=0;deck<2;deck++){
   layers[11+deck].visible=true
   const a=drive[deck]
   layers[11+deck].position.y=-.945*a*a*(3-2*a)
  }
  for(let deck=0;deck<3;deck++){
   for(let leaf=0;leaf<2;leaf++){
    const gate=layers[gateLayers[deck]+leaf]
    gate.visible=true
    gate.position.z=(leaf?-1:1)*.471*gates[deck]
   }
  }
  layers[5].visible=true
  layers[5].position.z=-cover*.678
  layers[2].visible=true
  airlockDepth.visible=true
  airlockDepth.position.x=layers[2].position.x=-door*airlockTravel
  mat.uniforms.leafX.value=1.25+layers[2].position.x
  layers[4].position.x=-hatch*1.62
  layers[14].position.x=-upperHatch*1.62
  lockers.update(layers,slot,extension)
  updateDecks(hatch,upperHatch,riding)
  layers[31].visible=layers[30].visible=(layers[1].visible||layers[29].visible)&&layers[30].visible
  // Interpolate exposure along the route, independently of frame rate. A
  // stationary camera never pumps and doesn't need a second rendering pass.
  const blend=T.MathUtils.smoothstep
  const intoPassage=(1-blend(z,-1.7,1.3))*(1-blend(y,1.86,4.52))
  const intoHold=1-blend(y,-1.54,1.45)
  mat.uniforms.adaptation.value=mess.uniforms.adaptation.value=
    1+.067*intoPassage*(1-intoHold)+.113*intoHold
  depthPanels.forEach((mesh,i)=>{
   mesh.visible=i===current
   if(mesh.visible)mesh.userData.faceEye?.(camera.position,frustum,camera)
  })
  if(job)freight??=makeFreight(scene)
  freight?.(job,x,y,z,yaw,platform)
  for(const id of ['interdeck','upperPanel','airlock']){
   const panel=labels.get(id)
   const travel=id==='interdeck'?hatch:id==='upperPanel'?upperHatch:door
   const ready=id==='airlock'?armed===id:armed==='interdeck'&&(id==='upperPanel'?y>0:y<levelPitch)
   const state=travel===1?'OPEN':travel>0?'TRANSIT':ready?'READY':'LATCHED'
   if(panel.userData.state!==state){
    panel.userData.draw(state)
    panel.userData.state=state
   }
  }
  mat.uniforms.bayLight.value=slot===10?extension:slot===11?-extension:0
  renderer.render(scene,camera)
 }
 return {render,setQuality,passages:meta.passages}
}
