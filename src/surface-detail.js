// Millimetre-scale finish details shared by the two hull shaders. Coordinates
// are on the physical face of a part, so the detail follows movable panels.
export const surfaceDetail=`
// Material 8 is webbing, 9 is moulded elastomer. Webbing uses slice 1, rubber uses slice 8.
int finishIndex(int id){return id==8?2:id==9?0:id;}
// Keep the response tied to the filtered texture. No additional texture taps.
void microFinish(int id,vec4 texel,float pixel,float rim,inout vec2 slope,inout float rough){
 float resolved=1.-smoothstep(.0012,.006,pixel);
 float relief=texel.b-.5;
 if(id==5){
  slope*=mix(vec2(.72),vec2(.61,1.3),resolved);
  rough+=.048*(1.-resolved)-.41*relief;
 }else if(id==2||id==8){
  slope*=1.+.48*resolved;
  rough=max(.73,rough-.3*relief);
 }else if(id==9){
  slope*=1.+.48*resolved;
  rough=clamp(rough-.55*relief,.53,.9);
 }else if(id==0){
  // Moulded edges and enamel catch a narrower reflection on the lip.
  rough+=.044-.115*(1.-smoothstep(.002,.016,rim))-.42*relief;
  slope*=.82+.36*resolved;
 }
}
// Rough surfaces scatter grazing reflections. Yarn also scatters incident
// light along its raised fibres, tinted by the dye.
vec3 finishFresnel(vec3 f0,float fifth,float rough){
 float cap=max(f0.r,f0.b)<.02?1.-.92*rough*rough:1.-.75*rough*rough;
 return mix(f0,max(f0,vec3(cap)),fifth);
}
vec3 nap(vec3 dye,float height,float grazing){
 return (.074+.29*sqrt(max(dye,vec3(0.))))*(grazing*grazing*(.65+.55*grazing))*clamp(1.+3.2*(height-.5),.52,1.54);
}
vec2 tapeUV(){
 vec2 uv=panel.z<panel.w?panel.xy:panel.yx;
 return uv*vec2(6.25,4.2);
}
void webbing(inout float tone,inout float rough){
 vec2 p=panel.z<panel.w?panel.xy:panel.yx;
 float edge=min(panel.z,panel.w)-abs(p.x);
 if(min(panel.z,panel.w)<.012){tone*=.67;rough=.78;return;}
 float seam=abs(edge-.007);
 float stitch=1.-smoothstep(.00045,.0022,seam);
 float thread=1.-smoothstep(.0012,.0027,abs(mod(p.y,.007)-.0035));
 float selvage=1.-smoothstep(.002,.005,edge);
 float stripe=1.-smoothstep(.0006,.0023,abs(edge-.011));
 tone*=1.11+.33*smoothstep(0.,.019,edge)-.38*selvage+.85*stitch*thread-.51*stripe;
 rough=.69+.09*selvage-.079*stitch;
}
// A pair of sunk hems and the slack between them on a padded insert.
// Use the footprint of the surface projection to filter out subpixel stitching.
void upholstery(float rim,float noise,float pixel,inout float tone,inout float rough){
 vec2 e=panel.zw-abs(panel.xy);
 float tangent=e.x<e.y?panel.y:panel.x;
 float distance=rim-.022;
 float piping=1.-smoothstep(.0008,.0048,abs(distance));
 float thread=1.-smoothstep(.0006,.0021,abs(abs(distance)-.004));
 float stitches=1.-smoothstep(.0018,.0038,abs(mod(tangent,.009)-.0045));
 float taper=1.-smoothstep(.005,.093,rim);
 float folds=sin(121.*tangent+34.*rim+3.1*noise);
 float fade=1.-smoothstep(.0025,.009,pixel);
 tone*=1.-.19*taper+.115*folds*taper+fade*(.68*thread*stitches-.48*piping);
 rough+=.091*piping-.057*taper;
}
// Spun-off polish below the recessed grip and a worn latch corner. The pull
// is 78 mm from the top of a drawer or the bottom of a full-height cabinet.
// The geometric face is 12 mm smaller than the opening.
void drawerFinish(vec4 grain,vec4 soil,float pixel,inout float rough,inout float tone,inout float worn){
 vec2 p=panel.xy;
 p.y-=sign(.344-panel.w)*(panel.w-.072);
 float hand=1.-smoothstep(.042,.153,length((p+vec2(.009,.029))*vec2(.63,1.))+.047*(soil.b-.5));
 float catchWear=1.-smoothstep(.012,.049,length(p-vec2(.108,0.)));
 float arc=length((p+vec2(.064,.046))*vec2(.64,1.));
 float smear=(1.-smoothstep(.005,.023,abs(arc-.05)))*smoothstep(.39,.57,grain.b);
 float scratch=1.-smoothstep(.0007,.0025,abs(arc-.062+.008*(soil.b-.5)));
 // Broken arcs from repeated use. The lower edge catches the light.
 float abrasion=hand*smoothstep(.35,.68,grain.b+.27*(soil.a-.5));
 float rub=1.-smoothstep(.001,.0035,abs(arc-.065+.008*(soil.b-.5)));
 tone*=1.-.25*hand-.17*smear+hand*(.5*scratch-.35*rub)+.26*abrasion;
 rough-=.085*abrasion;
 rough+=hand*(.45*(grain.a-.5)-.067)+.19*smear;
 worn+=catchWear*smoothstep(.424,.666,grain.b)*.67;
 // Abrasion at captive corner screws, only on the taller fronts.
 if(panel.w>.169){
  vec2 centres=panel.zw-vec2(.038,.054);
  float circle=distance(abs(panel.xy),centres);
  float ring=1.-smoothstep(.0012,.0038,abs(circle-.015));
  rough-=.08*ring;
  tone*=1.-.33*ring+.15*(1.-smoothstep(.013,.029,circle));
 }
 // Pressed return surrounding each steel front, with a bright shoulder.
 float rim=min(panel.z-abs(panel.x),panel.w-abs(panel.y));
 float bead=rim-.033;
 float fade=1.-smoothstep(.005,.019,pixel);
 tone*=1.+fade*(.27*(1.-smoothstep(.001,.005,abs(bead-.005)))-.37*(1.-smoothstep(.001,.005,abs(bead))));
}
// A fillet rounded across the joint, with successive overlapping pools.
// The returned gradient bends only the reflected ray, never the light map.
vec2 weld(float along,float across,float pixel,inout vec3 base,inout float tone,inout float rough){
 float u=across+.0006*sin(67.*along);
 float d=abs(u);
 float fade=1.-smoothstep(.002,.006,pixel);
 float crest=1.-smoothstep(.003,.008,d);
 float phase=580.*along+u*u*51200.+.54*sin(69.*along);
 float pool=.5+.5*cos(phase);
 float edge=1.-smoothstep(.006,.009,d);
 float halo=1.-smoothstep(.009,.021,d);
 float oxide=halo-edge;
 base*=1.+oxide*mix(vec3(.18,-.04,-.24),vec3(-.2,-.12,.11),smoothstep(.009,.015,d));
 tone*=1.-.26*halo+crest*(.64+.57*fade*(pool*pool-.27));
 rough+=.115*oxide+.126*crest;
 return vec2(.19*fade*sin(phase)*crest,clamp(u*49.,-.33,.33)*edge);
}
void moulded(vec4 grain,float rim,float pixel,inout vec3 base,inout float tone,inout float rough){
 // Shallow ridge left by a two-part mould, worn smooth at exposed edges.
 float lip=1.-smoothstep(.001,.013,rim);
 float ridge=(1.-smoothstep(.00035,.0016,abs(rim-.009)))*(1.-smoothstep(.001,.004,pixel));
 base*=vec3(1.34,1.26,1.18);
 tone*=1.+.23*ridge+.15*lip+.42*(grain.b-.5);
 rough=clamp(grain.a-.18*lip-.08*ridge,.51,.9);
}
void satin(vec4 grain,vec4 soil,float rim,inout vec3 base,inout float tone,inout float rough){
 float line=grain.b-.5;
 float brushed=grain.g-.502;
 float lip=1.-smoothstep(.002,.019,rim);
 float polish=lip*smoothstep(.31,.58,soil.b+.44*line);
 base*=mix(vec3(.98,1.,1.02),vec3(1.13,1.055,.95),polish);
 tone*=1.+.48*line+.41*polish+.26*brushed;
 rough=rough+.16*abs(brushed)-.085*polish;
}
// Service seams in local metres. Face axes are Z/X for ceiling panels,
// X/Y for the sliding leaves. Fade fine edges below the pixel footprint.
void liner(vec3 n, float pixel, inout vec3 base, inout float tone, inout float rough){
 if(min(panel.z,panel.w)<.18)return;
 bool ceiling=n.y<-.998&&min(panel.z,panel.w)>.26&&
   (abs(pos.y-2.7935)<.004||abs(pos.y+.2265)<.004||abs(pos.y-5.9915)<.004);
 bool privacy=abs(panel.w-.3785)<.0002&&abs(n.y)<.01&&panel.z<.44;
 bool wall=abs(panel.w-.52)<.0002&&abs(n.y)<.01&&panel.z>.28;
 if(!(ceiling||privacy||wall))return;
 vec2 ed=panel.zw-abs(panel.xy);
 float edge=min(ed.x,ed.y);
 float fade=1.-smoothstep(.006,.021,pixel);
 float stroke=max(.002,pixel*.57);
 float seam=1.-smoothstep(.001,.002+stroke,abs(edge-.034));
 float lip=1.-smoothstep(.001,.002+stroke,abs(edge-.041));
 tone*=1.-.18*(1.-smoothstep(.012,.067,edge))+fade*(.17*lip-.49*seam);
 rough+=seam*.16;
 if(ceiling){
  // Quarter-turn fasteners and ribs pressed into the plenum covers.
  vec2 p=ed-vec2(.068,.073);
  float d=length(p);
  float seat=1.-smoothstep(.012,.015+stroke,d);
  float slot=1.-smoothstep(.0007,.0017+stroke,abs(p.x+.49*p.y));
  tone*=1.-fade*seat*(.72-.55*(1.-smoothstep(.008,.011,d))+.36*slot);
  float rib=abs(ed.y-.119);
  tone*=1.+fade*(.22*smoothstep(.011,.018,rib)-.17)*(1.-smoothstep(.02,.031,rib))*smoothstep(.079,.12,ed.x);
  // A pair of narrow runs of angled slots on the return panels only.
  if(panel.w>.425&&panel.z>.385&&abs(panel.x)<.235){
   float vent=1.-smoothstep(.051,.059,abs(ed.y-.22));
   float louvre=abs(mod(panel.x+.022,.026)-.013);
   float gap=1.-smoothstep(.003,.005+stroke,louvre);
   tone*=1.-vent*mix(.24,.78*gap,fade);
  }
  if(pos.y>5.)base*=vec3(.91,1.04,1.07);
 }else if(privacy){
  float inner=abs(ed.x-.068);
  float stripe=1.-smoothstep(.005,.007+stroke,inner);
  base=mix(base,pos.y>3.?vec3(.052,.227,.221):vec3(.42,.107,.041),stripe*smoothstep(.08,.095,ed.y));
 }
}
`
