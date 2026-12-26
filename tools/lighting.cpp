// Static diffuse light baker. Embree 4 single-ray ABI.
#include <cmath>
#include <cstdio>
#include <vector>
#include <algorithm>
#include <cstdlib>
using namespace std;
struct Vec {
 float x,y,z;
 Vec operator+(Vec b)const{return {x+b.x,y+b.y,z+b.z};}
 Vec operator-(Vec b)const{return {x-b.x,y-b.y,z-b.z};}
 Vec operator*(Vec b)const{return {x*b.x,y*b.y,z*b.z};}
 Vec operator*(float f)const{return {x*f,y*f,z*f};}
 float dot(Vec b)const{return x*b.x+y*b.y+z*b.z;}
 float length()const{return sqrtf(dot(*this));}
};
struct Patch{float base,w,h;Vec p,n,du,dv;};
struct Vertex{Vec p;float u,v;Vec c;};
struct Light{Vec p,c,size,aim;};
struct alignas(16) Ray{
 Vec p;float start;Vec dir;float time,end;unsigned mask,id,flags;
 Vec normal;float u,v;unsigned prim,geom,instances[16];
};
extern "C" {
void* rtcNewDevice(const char*);void* rtcNewScene(void*);void* rtcNewGeometry(void*,int);
void* rtcSetNewGeometryBuffer(void*,int,int,int,size_t,size_t);
void rtcCommitGeometry(void*);int rtcAttachGeometry(void*,void*);void rtcCommitScene(void*);
void rtcOccluded1(void*,Ray*,void*);void rtcIntersect1(void*,Ray*,void*);
}
void* scene;
thread_local unsigned state;
float rnd(){state^=state<<13;state^=state>>17;state^=state<<5;return state*2.3283064e-10f;}
int main(int argc,char** argv){
 FILE *f=fopen("/tmp/ship.dat","rb");
 float header[6];fread(header,4,6,f);
 int W=header[0],H=header[1],N=header[2],L=header[3],T=header[4],samples=atoi(argv[1]);
 vector<Patch>a(N);vector<Light>lights(L);vector<Vertex>mesh(T*3);
 fread(a.data(),sizeof(Patch),N,f);fread(lights.data(),sizeof(Light),L,f);fread(mesh.data(),sizeof(Vertex),T*3,f);
 // The sign tags vertex lighting in the baker input only. Decode before
 // traversals so the same positive atlas coordinates work for both lookups.
 vector<unsigned char> curved(T);
 for(int i=0;i<T;i++)if(mesh[i*3].u<0){
  curved[i]=1;
  for(int j=0;j<3;j++)mesh[i*3+j].u*=-1;
 }
 auto dev=rtcNewDevice(nullptr);scene=rtcNewScene(dev);auto g=rtcNewGeometry(dev,0);
 auto pos=(Vec*)rtcSetNewGeometryBuffer(g,1,0,0x9003,12,T*3);
 auto idx=(int*)rtcSetNewGeometryBuffer(g,0,0,0x5003,12,T);
 for(int i=0;i<T*3;i++){pos[i]=mesh[i].p;idx[i]=i;}
 rtcCommitGeometry(g);rtcAttachGeometry(scene,g);rtcCommitScene(scene);
 vector<Vec> direct(W*H),out(W*H),tmp(W*H),secondary(W*H);
 // Relative contribution from the fixtures left on during night watch.
 vector<float> watch(W*H),watchBounce(W*H),watchSecond(W*H);
 // Uniformly distributed sphere directions. A random rotation per texel
 // decorrelates adjacent patches without clumping the small shadow samples.
 vector<Vec> sphere(samples);
 for(int i=0;i<samples;i++){
  float z=2.f*(i+.5f)/samples-1.f,r=sqrtf(1-z*z),phi=2.39996323f*i;
  sphere[i]={r*cosf(phi),r*sinf(phi),z};
 }
 for(int pass=0;pass<3;pass++){
 #pragma omp parallel for schedule(dynamic,8)
 for(int k=0;k<N;k++){
  Patch q=a[k];Vec n=q.n;
  for(int j=0;j<q.h;j++)for(int i=0;i<q.w;i++){
   int id=int(q.base)+j*W+i;state=(id+1)*8232197u;
   Vec p=q.p+q.du*i+q.dv*j+n*.0015f,acc{};
   float retained=0;
   if(pass==0){
    for(auto l:lights){
     Vec d=l.p-p;
     float r2=d.dot(d),cs=n.dot(d);
     if(cs<-.05f||r2>32||cs*max({l.c.x,l.c.y,l.c.z})<.004f*r2*sqrtf(r2))continue;
     int m=clamp(int(samples*.53f/(.45f+r2*.28f)),2,samples);
     const bool aimed=l.aim.dot(l.aim)>.5f;
     if(aimed&&l.aim.dot(d)>l.size.length()*.5f)continue;
     float total=0;
     m=max(m,8);
     for(int s=0;s<m;s++){
      Vec dir=d+l.size*Vec{(s+rnd())/m-.5f,rnd()-.5f,rnd()-.5f};
      float r=max(.00001f,dir.length());dir=dir*(1/r);float c=n.dot(dir);
      if(aimed)c*=max(0.f,-l.aim.dot(dir));
      if(c<=0)continue;
      Ray ray{p,.0001f,dir,0,r-.001f,~0u};
      rtcOccluded1(scene,&ray,nullptr);
      if(ray.end>0)total+=c/(.12f+r*r);
     }
     Vec flux=l.c*(total/m);
     acc=acc+flux;
     float height=l.p.y+(l.p.y< -3.48?6.4f:l.p.y<-.14?3.2f:l.p.y>3.1?-3.2f:0.f);
     bool rail=fabsf(l.p.x-1.65f)<.74f&&fabsf(l.p.z+3.74f)<.36f;
     bool amber=l.c.x>l.c.z*1.14f;
     bool med=l.p.y>3.1f&&l.p.z< -4.6f;
     float keep=height<.57f?.96f:rail?.72f:med?.41f:height<1.78f?.44f:amber?.29f:.056f;
     retained+=keep*(flux.x+flux.y+flux.z);

    }
    direct[id]=acc;watch[id]=retained;
   }else{
    float visibility=0,nearVisibility=0;
    float angle=rnd()*6.283185f;
    float ax=cosf(angle),ay=sinf(angle);
    for(int s=0;s<samples;s++){
     auto w=sphere[s];
     Vec dir=n+Vec{w.x*ax-w.y*ay,w.x*ay+w.y*ax,w.z};
     dir=dir*(1/max(.0001f,dir.length()));
     Ray ray{p,.0001f,dir,0,12,~0u};ray.geom=~0u;
     rtcIntersect1(scene,&ray,nullptr);
     Vec ambient{};
     if(ray.geom!=~0u){
      Vertex *v=&mesh[3*ray.prim];
      float b=ray.u,c=ray.v,a=1-b-c;
      int ix=int(v[0].u*a+v[1].u*b+v[2].u*c),iy=int(v[0].v*a+v[1].v*b+v[2].v*c);

       // Interpolate irradiance, not UVs: on a curved surface the three
       // vertices can be in entirely unrelated parts of the light atlas.
       const auto &src=pass==1?direct:tmp;
       auto sample=[&](int i){return src[int(v[i].v)*W+int(v[i].u)];};
       Vec incoming=curved[ray.prim]?sample(0)*a+sample(1)*b+sample(2)*c:src[iy*W+ix];
       Vec lit=incoming*v[0].c;
       ambient=lit*(1.f/(1.f+.136f*lit.length()));
       const auto &wsrc=pass==1?watch:watchBounce;
       auto tap=[&](int i){return wsrc[int(v[i].v)*W+int(v[i].u)];};
       float portion=curved[ray.prim]?tap(0)*a+tap(1)*b+tap(2)*c:wsrc[iy*W+ix];
       retained+=portion*(ambient.x+ambient.y+ambient.z)/(.00001f+incoming.x+incoming.y+incoming.z);
     }
     visibility+=min(1.f,ray.end*6.f);
     // A short second range preserves the penumbra under fittings, without
     // darkening the entire wall behind a bunk. Reuse the bounce hit.
     nearVisibility+=min(1.f,ray.end*27.f);
     acc=acc+ambient;
    }
    if(pass==1){
     watchBounce[id]=retained/samples;tmp[id]=acc*(1.f/samples);
     out[id].x=visibility/samples;out[id].y=nearVisibility/samples;
    }else {secondary[id]=acc*(1.f/samples);watchSecond[id]=retained/samples;}
   }
  }
 }
 fprintf(stderr,"pass %d done\n",pass);
 }
 vector<float> ratio(W*H);
 for(auto q:a)for(int j=0;j<q.h;j++)for(int i=0;i<q.w;i++){
  int id=int(q.base)+j*W+i;
  float weight=0,total=0,wd=0,wi=0;Vec sum{},ind{},bounce{};
  for(int y=max(0,j-2);y<=min(int(q.h)-1,j+2);y++)for(int x=max(0,i-2);x<=min(int(q.w)-1,i+2);x++){
   int t=id+(y-j)*W+x-i;float r=(x-i)*(x-i)+(y-j)*(y-j);
   float w=expf(-.37f*r);ind=ind+tmp[t]*w;total+=w;
   bounce=bounce+secondary[t]*w;wi+=(watchBounce[t]+watchSecond[t])*w;
   w=expf(-1.32f*r)/(1+3*(direct[t]-direct[id]).length());sum=sum+direct[t]*w;weight+=w;wd+=watch[t]*w;
  }
   const float ao=out[id].x;
   const float local=out[id].y;
   const Vec point=q.p+q.du*i+q.dv*j;
   const bool clinic=point.y>3.1f&&point.z< -4.6f&&fabsf(point.x)<3.45f;
   const float contact=.43f+.57f*local;
   const bool cargo=(q.p+q.du*i+q.dv*j+q.n*.0015f).y<-.025f;
   const Vec fill=cargo?Vec{.061f,.078f,.106f}:Vec{.045f,.061f,.081f};
   Vec indirect=(ind+bounce)*((cargo?1.41f:1.305f)/total)+fill*ao;
   float night=wd*(.61f+.39f*ao)/weight+(wi*(cargo?1.41f:1.305f)/total+.045f*ao)*(.34f+.66f*ao);
   out[id]=(sum*((.61f+.39f*ao)/weight)+indirect*((clinic?.41f:.34f)+.66f*ao))*contact+Vec{.006f,.009f,.013f};
   ratio[id]=clamp((night*contact+.01f)/(out[id].x+out[id].y+out[id].z),.052f,1.f);
 }
 FILE* file=fopen("/tmp/ship.rgb","wb");
 for(int i=0;i<W*H;i++){
  auto v=out[i];
  for(float c:{v.x,v.y,v.z})fputc(min(255,int(103*sqrtf(c))),file);
  fputc(int(255*ratio[i]+.5f),file);
 }
 fclose(file);
 // Capture local radiance at a standing position in each compartment.
 // Use the physical luminous faces for specular, leaving the fill lights invisible.
 const int lamps=header[5];
 vector<Vertex> faces(lamps*3);
 fread(faces.data(),sizeof(Vertex),faces.size(),f);
 auto bulbs=rtcNewGeometry(dev,0);
 auto vertices=(Vec*)rtcSetNewGeometryBuffer(bulbs,1,0,0x9003,12,faces.size());
 auto indices=(int*)rtcSetNewGeometryBuffer(bulbs,0,0,0x5003,12,lamps);
 for(int i=0;i<lamps*3;i++){vertices[i]=faces[i].p;indices[i]=i;}
 rtcCommitGeometry(bulbs);
 const unsigned lightGroup=rtcAttachGeometry(scene,bulbs);
 rtcCommitScene(scene);
 Vec centres[]={{0,1.37,2.54},{.44,1.32,-2.36},{.79,-1.72,-.05},{1.25,-1.71,4.05},{0,-1.72,-7.2},{0,4.62,-6.8},{.48,4.68,-.52},{-2.54,4.57,2.5},{2.54,4.57,2.5},{0,4.6,5.25},{4.57,4.69,-6.23},{0,-4.88,-5.24}};
 file=fopen("/tmp/probes.rgb","wb");
 for(auto origin:centres)for(int j=0;j<256;j++)for(int i=0;i<512;i++){
  const float longitude=((i+.5f)/512-.5f)*6.2831853f;
  const float lat=((j+.5f)/256-.5f)*3.14159265f;
  Vec dir={cosf(lat)*cosf(longitude),sinf(lat),cosf(lat)*sinf(longitude)};
  Ray ray{origin,.0001f,dir,0,16,~0u};ray.geom=~0u;
  rtcIntersect1(scene,&ray,nullptr);
  Vec color{};
  if(ray.geom==lightGroup)color=faces[ray.prim*3].c*18.f;
  else if(ray.geom!=~0u){
   Vertex *v=&mesh[3*ray.prim];
   float b=ray.u,c=ray.v,a=1-b-c;
   int x=int(v[0].u*a+v[1].u*b+v[2].u*c),y=int(v[0].v*a+v[1].v*b+v[2].v*c);
   auto sample=[&](int i){return out[int(v[i].v)*W+int(v[i].u)];};
   color=(curved[ray.prim]?sample(0)*a+sample(1)*b+sample(2)*c:out[y*W+x])*v[0].c;
  }
  for(float channel:{color.x,color.y,color.z})fputc(min(255,int(59*sqrtf(channel))),file);
 }
 fclose(file);
}
