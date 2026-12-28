// Tangent slopes, relative albedo, and perceptual roughness. Array slices avoid
// texture bleeding even on the smallest mip levels.
import * as T from 'three'
export function finishes(raw){
 const tex=new T.DataArrayTexture(new Uint8Array(raw),384,384,9)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true
 tex.minFilter=T.LinearMipmapLinearFilter
 tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 return tex
}

export const messShader=`
uniform highp sampler2DArray finishes;

// Approximate the area highlight by choosing the point nearest the mirror ray
// along the actual light bar. Broaden GGX by its apparent angular size.
vec3 strip(vec3 n,vec3 v,vec3 r,vec3 f,float rough,float nv,bool metal){
 bool side=pos.y<1.78 && (pos.x>2.24 && pos.z>.224 || pos.x< -2.24 && pos.z>2.547);
 bool rear=!side&&pos.z>3.1;
 vec3 axis=side?vec3(0,0,1):vec3(1,0,0);
 vec3 delta=(side?vec3(sign(pos.x)*2.86,1.699,pos.x>0.?2.51:3.67):rear?vec3(.38,2.61,4.102):vec3(-1.19,2.173,1.51))-pos;
 float span=side?(pos.x>0.?2.18:1.04):rear?.594:.82;
 float a=dot(axis,r);
 float offset=(dot(delta,r)*a-dot(delta,axis))/max(.05,1.-a*a);
 vec3 l=delta+axis*clamp(offset,-span,span);
 float invD=inversesqrt(dot(l,l)+.008);
 l*=invD;
 vec3 h=normalize(l+v);
 float nh=max(dot(n,h),0.),nl=max(dot(n,l),0.);
 float alpha=rough*rough;
 float width=alpha+(side?.026:.067)*invD;
 // Broaden the lobe across the direction of brushing on rolled stock.
 float across=abs(n.y)>.707?h.z:h.y;
 float d=1.+nh*nh*(width*width-1.);
 if(metal)d=max(width*width,d-.46*across*across);
 float distribution=width*width/(3.14159*d*d+.0001);
 float k=alpha*.5;
 float g=nl/(mix(nl,1.,k)*mix(nv,1.,k)+.0001);
 if(metal)distribution*=.735;
 float energy=min(1.,invD*invD)*(side?.69:rear?.88:2.86)*max(0.,l.y);
 // Keep the grazing reflections from a fixture local to its open work area.
 if(side)energy*=smoothstep(.85,1.,pos.y);
 else if(rear)energy*=smoothstep(3.1,3.8,pos.z);
 else energy*=1.-smoothstep(2.2,3.1,pos.z);
 return (side?vec3(.72,.93,1.):rear?vec3(.57,.74,1.):vec3(1.,.623,.331))*f*(distribution*.25*g*energy);
}
vec3 mess(vec3 n,vec3 eye,vec2 q,vec3 light,float material){
 int k=finishIndex(int(material));
 bool metal=k==5,leather=k==7,cloth=k==2;
 const vec2 scale[8]=vec2[8](vec2(1.62),vec2(1.),vec2(5.1),vec2(1.58),vec2(.478,.917),vec2(1.16,2.42),vec2(1.27),vec2(3.28));
 // Local variation breaks up repeated tile boundaries on broad panels.
 bool tape=int(material)==8;
 float pixel=max(length(dFdx(pos)),length(dFdy(pos)));
 bool rubber=int(material)==9;
 vec2 uv=tape?tapeUV():q*(rubber?vec2(6.6):scale[k]);
 vec4 soil=texture(finishes,vec3(q*vec2(.352,.438)+vec2(.29,.11),0.));
 vec4 surf=texture(finishes,vec3(uv+(soil.rg-.502)*(k==4?.009:k==6?.046:0.),rubber?8.:tape?1.:float(k)));
 vec2 edge=panel.zw-abs(panel.xy);
 float rim=panel.z>0.?min(edge.x,edge.y):1.;
 float wearMask=(1.-smoothstep(.0008,.012,rim))*smoothstep(.5,.62,surf.b+soil.b-.5);
 float worn=(leather||cloth||k==3)?0.:wearMask;
 vec3 base=paint.rgb;
 float tone=surf.b*2.+.61*(soil.b-.5);
 float rough=surf.a+.35*(soil.a-.51);
 vec2 slope=(surf.rg-.502)*.68+(soil.rg-.502)*.19;
 if(tape){
  webbing(tone,rough);
 }else if(leather||cloth){
  if(leather){
   // Cooler, darker cover dye, slightly lighter and smoother around seams.
   base*=vec3(.63,.746,.822);
   float buff=smoothstep(.04,.11,rim);
   rough-=.082*buff;
   tone+=.055*buff;
   tone*=.69+.38*smoothstep(.002,.064,rim);
   rough-=.081;
  }
  if(cloth){
   float use=smoothstep(.002,.036,rim);
   tone*=.69+.45*use;
   tone+=.106*soil.r;
   rough-=.048*use;
  }
  upholstery(rim,soil.r,pixel,tone,rough);
  if(cloth&&panel.w>.077&&panel.w<.084&&panel.z>.17){
   // Ventilated, stitched centre pads lie between the side bolsters.
   vec2 local=panel.xy;
   float channel=abs(abs(local.x)-.123);
   float thread=1.-smoothstep(.0008,.0032,abs(channel-.004));
   tone*=1.-.33*(1.-smoothstep(.001,.009,channel))+.33*thread;
   tone*=.86+.25*smoothstep(.0,.034,rim);
   base*=vec3(.76,.978,1.05);
  }
  if(leather){
   float used=1.-smoothstep(.067,.20,length(panel.xy)+.04*(soil.b-.5));
   tone*=1.+.139*used+.32*wearMask;
   rough-=.055*used+.13*wearMask;
  }
 }else if(k==3){
  // Smoother traffic lane in front of the counter. Edges keep their tread.
  float lane=1.-smoothstep(.21,.89,abs(pos.x-1.64)+.22*(soil.b-.5));
  rough-=.118*lane;
  tone*=.53+.111*lane;
  tone*=.83+.17*smoothstep(0.,.042,rim);
 }else if(k==4){
  float varnish=smoothstep(.01,.115,rim);
  tone*=.654+.265*varnish;
  // Polished areas around the fixed cup holders.
  vec2 xz=pos.xz+vec2(1.19,-1.526);
  float cup=min(length(xz-vec2(-.675,.285)),min(length(xz-vec2(.554,-.209)),length(xz-vec2(-.497,-.285))));
  float halo=1.-smoothstep(.09,.18,cup+.039*(soil.b-.5));
  rough+=.07*halo-.018*varnish;
  float socket=1.-smoothstep(.096,.114,cup);
  float ring=1.-smoothstep(.0008,.0032,abs(cup-.114+.007*(soil.r-.5)));
  float stain=ring*smoothstep(.36,.59,soil.b);
  tone*=1.-.126*halo-.43*socket-.14*stain;
  rough+=.135*stain;
  // The tablet sits just above the laminate. Model the short shadow that
  // is too narrow for a texel in the baked irradiance map.
  vec2 tab=mat2(.9759,-.2182,.2182,.9759)*(xz-vec2(.292,.267));
  vec2 gap=abs(tab)-vec2(.186,.115);
  float occlusion=1.-smoothstep(.0,.026,length(max(vec2(0.),gap)));
  tone*=1.-.39*occlusion;
  // Narrow penumbra around the spice rack, folded cloth and edge rails.
  vec2 rack=abs(xz-vec2(0.,-.333))-vec2(.138,.055);
  vec2 clothGap=abs(mat2(.993,.12,-.12,.993)*(xz-vec2(-.22,.009)))-vec2(.13,.075);
  float nearEdge=min(.933-abs(xz.x),.493-abs(xz.y));
  float shadow=min(length(max(rack,0.)),length(max(clothGap,0.)));
  tone*=.61+.39*smoothstep(.0,.036,shadow);
  tone*=.76+.24*smoothstep(.0,.023,nearEdge);
  float grainFade=1.-smoothstep(.001,.006,pixel);
  float pore=sin(1091.*pos.z+4.*soil.b+3.*surf.r);
  tone+=.052*grainFade*pore;
  rough+=.042*grainFade*pore+.08*occlusion;
  // Wiped ash laminate, darker sealed end grain and an inlaid margin.
  float inlay=abs(rim-.069);
  float lip=1.-smoothstep(.002,.006,inlay);
  tone*=1.-.48*lip-.093*(1.-smoothstep(.058,.071,rim));
  float polish=(1.-smoothstep(.02,.21,rim))*(.47+soil.b);
  rough-=.046*polish;
  base*=vec3(.87,.774,.689)+vec3(.12,.206,.265)*(surf.b-.5);
  // Boot scuffs and hand polish are localized to the exposed laminate lip.
  rough-=.064*(1.-smoothstep(.0,.052,rim));
  if(abs(n.y)<.25)tone*=.88+.12*sin(1460.*pos.y);
  rough-=.052;
  base+=vec3(.08,.039,.013)*(surf.b-.5);
 }else{
  if(metal){
   satin(surf,soil,rim,base,tone,rough);
   if(pos.y>.944&&pos.y<.951&&abs(pos.x)>2.49&&n.y>.95){
    // Satin counters are wiped along their length. The exposed lip is brighter.
    float border=abs(pos.x)-2.525;
    float lip=1.-smoothstep(.002,.047,border);
    tone*=.91+.28*lip;
    rough+=.059-.123*lip;
    // Short contact occlusion under fixed galley hardware, tins and planters.
    float backGap=3.152-abs(pos.x);
    float dBack=max(0.,backGap);
    vec2 ap=abs(pos.xz-vec2(pos.x>0.?2.815:-2.815,pos.x>0.?3.102:4.1835))-vec2(.217,.355);
    float dAp=length(max(ap,0.));
    vec2 sk=abs(pos.xz-vec2(2.881,1.992))-vec2(.237,.387);
    float dSk=pos.x>0.?length(max(sk,0.)):1.;
    vec2 tn=pos.xz-vec2(pos.x>0.?2.908:-2.908,pos.x>0.?4.270:3.077);
    float zi=clamp(floor((pos.x>0.?-tn.y:tn.y)/.118+.5),0.,3.);
    float dTin=length(vec2(tn.x,tn.y+(pos.x>0.?zi:-zi)*.118))-.061;
    float dPl1=length(pos.xz-vec2(pos.x>0.?2.844:-2.844,pos.x>0.?4.562:2.785))-.123;
    float dPl2=pos.x>0.?length(pos.xz-vec2(2.933,1.092))-.155:1.;
    float dPl3=pos.x>0.?length(pos.xz-vec2(2.770,.722))-.079:1.;
    float dMin=min(min(min(dBack,dAp),min(dSk,dTin)),min(dPl1,min(dPl2,dPl3)));
    float occ=1.-smoothstep(.0,.068,max(0.,dMin));
    tone*=1.-.34*occ;
    rough+=.075*occ;
   }
   float oxide=1.-smoothstep(.001,.036,rim);
   rough+=.088*oxide;
   tone*=1.-.195*oxide;
  }
  if(k==6){
   if(pos.y>.915&&pos.y<.986&&pos.x<-.40&&pos.z>1.1&&pos.z<1.92){
    // Fired ceramic has an unglazed heel and a fine double pinstripe.
    float line=abs(abs(pos.y-.929)-.0045);
    float stripe=1.-smoothstep(.0008,.0026,line);
    base=mix(base,paint.r>.48?vec3(.076,.097,.097):vec3(.72,.58,.354),stripe*.87);
    rough-=.145;
   }
   float edgeFade=1.-smoothstep(.01,.077,rim);
   tone-=.11*edgeFade;
   rough+=.08*edgeFade;
  }
  if(pos.x>2.54&&abs(pos.z-3.102)<.49&&pos.y>.9&&pos.y<1.646){
   // The dispenser tray is polished along its edges and dotted at both outlets.
   float drip=length(vec2(abs(pos.z-3.102)-.117,pos.x-2.77));
   float palm=1.-smoothstep(.026,.102,abs(abs(pos.z-3.102)-.282));
   float drops=(1.-smoothstep(.056,.136,drip))*smoothstep(.44,.62,soil.b);
   rough+=.15*drops-.107*palm;
   tone*=1.-.138*drops-.066*palm;
  }
  bool side=abs(pos.x)>2.58&&abs(n.x)>.95&&pos.z>.22&&pos.z<4.8;
  bool pantry=pos.z-modelMatrix[3].z>4.977&&pos.z-modelMatrix[3].z<5.016&&n.z<-.95;
  if((pantry||side)&&panel.z>.24&&panel.w>.11&&(metal||k==6)){
   drawerFinish(surf,soil,pixel,rough,tone,worn);
  }
  // The fillet joins the upright to the horizontal shoe. Its two legs
  // have different local axes and meet at the same line in world space.
  if(metal&&pos.y>.139&&pos.y<.172&&abs(pos.z-1.526)<.211){
   float side=abs(pos.x+1.19)-.618;
   float gap=abs(side)-.071;
   if(abs(gap)<.022&&abs(n.x)>.95)
    slope+=weld(q.x,pos.y-.146,pixel,base,tone,rough);
   else if(gap>0.&&gap<.022&&n.y>.95){
    vec2 bead=weld(pos.z,gap-.002,pixel,base,tone,rough);
    slope+=vec2(bead.y*sign(side)*sign(pos.x+1.19),bead.x);
   }
  }
  if(rubber){
   moulded(surf,rim,pixel,base,tone,rough);
   worn=0.;
  }
 }
 if(!tape&&!leather&&!cloth&&k==0){
  float panelContact=1.-smoothstep(.0,.038,rim);
  tone*=1.-.08*panelContact;
  rough+=.04*panelContact;
 }
 if(abs(n.y)<.38&&pos.y>-.005&&pos.y<.046){
  float floorAO=1.-smoothstep(0.,.046,pos.y);
  tone*=1.-.16*floorAO;
  rough+=.045*floorAO;
 }
 base=mix(base*max(.31,tone),vec3(.32,.33,.32),worn*.46);
 if((k==0&&!rubber)||k==5)liner(n,pixel,base,tone,rough);
 rough=clamp(rough-worn*.16,.225,.92);
 microFinish(int(material),surf,pixel,rim,slope,rough);
 rough=clamp(rough,.21,.93);
 vec3 a=abs(n);
 vec3 perturb=a.y>max(a.x,a.z)?vec3(slope.x,0.,slope.y):(a.x>a.z?vec3(0.,slope.y,slope.x):vec3(slope,0.));
 vec3 normal=normalize(n+perturb*(metal?.57:1.));
 float nv=clamp(dot(normal,eye),.01,1.);
 vec3 r=reflect(-eye,normal);
 float grazing=1.-nv;
 float f5=grazing*grazing;f5*=f5*grazing;
 float conductor=metal?.68:worn*.46;
 vec3 f0=mix(vec3(cloth?.014:.04),base,conductor);
 vec3 fres=finishFresnel(f0,f5,rough);
 vec3 radiance=reflectedRoom(pos,r,rough);
 float visibility=smoothstep(.016,.54,length(light));
 vec3 spec=radiance*fres*(1.15-.61*rough)*((cloth||tape)?.20:(leather?.68:1.));
 spec+=strip(normal,eye,r,fres,rough,nv,metal)*((cloth||tape)?.25:1.);
 if(k==4&&normal.y>.8){
  // Wide reflection of the warm pendant along the polished grain.
  vec2 miss=max(abs(pos.xz+r.xz*(2.173-pos.y)/max(.1,r.y)-vec2(-1.19,1.51))-vec2(.63,.09),0.);
  miss*=vec2(.64,1.);
  float width=.09+.84*rough;
  float lobe=width*width/(width*width+dot(miss,miss));
  spec+=vec3(.132,.082,.046)*lobe*lobe*smoothstep(.15,.55,r.y);
 }
 vec3 diffuse=light*base*(1.-.76*conductor)*(1.-fres);
 if(leather||cloth){
  diffuse*=clamp(.895+.51*normal.y+.22*(normal.x+normal.z),.43,1.43);
  diffuse+=light*(cloth?nap(base,surf.b,grazing):vec3(.155,.091,.058)*grazing*grazing);
 }
 return diffuse+spec*(.08+.92*visibility);
}
`
