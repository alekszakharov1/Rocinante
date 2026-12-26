import design from './plan.json'
const descriptions=[
 'По одну сторону теплообменника проходит жидкость бортового контура, по другую — контура отвода тепла. Их можно обслуживать раздельно.',
 'Короткие ветви сходятся на коллекторе. Перед ним оставлен проход для осмотра соединений и снятия изоляции.',
 'Силовые кабели идут по противоположному борту от жидкостных линий. Доступ к клеммам со стороны прохода.',
 'За глухой переборкой находится реакторная часть. Для экскурсии мы отвели площадку обслуживания с этой стороны.',
 'Сменный фильтр вынимают в проход. Корпус расположен на высоте пояса, чтобы не работать с тяжёлой кассетой над головой.',
 'Контейнеры с запасными частями удерживают защёлки. Между шкафами и трапом оставлена полоса для доступа к кассетам.',
 'Люк в мастерской ведёт вниз на 3,20 м. В свету 95 × 95 см. Трап у правой кромки, сход на центральную площадку.'
]
export function technicalPlan(canvas,list,note){
 const g=canvas.getContext('2d')
 const X=v=>162+v*52,Y=v=>259+(v+5.5)*52
 const [cx,cz]=design.hatch
 const data=[...design.stations,['access','Трап из мастерской',cx-.475,cz-.475,cx+.475,cz+.475,...design.landing]]
 const palette=['#3c7378','#3c7378','#806343','#5a5060','#3c7378','#4d6170','#a8532d']
 function draw(selected){
  g.setTransform(3,0,0,3,0,0)
  g.clearRect(0,0,324,510)
  function rect([x,z,a,b],fill,edge){
   g.fillStyle=fill;g.strokeStyle=edge
   g.fillRect(X(x),Y(z),(a-x)*52,(b-z)*52)
   g.strokeRect(X(x),Y(z),(a-x)*52,(b-z)*52)
  }
  function line(x,y,a,b,color,width=1){
   g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
  }
  function label(msg,x,y,color){
   g.fillStyle=color;g.font='500 13px "IBM Plex Mono"';g.textAlign='center';g.textBaseline='middle';g.fillText(msg,x,y)
  }
  const muted='#b4c9d1',orange='#ff9f66'
  rect(design.extent,'#23333c','#91a3ae')
  for(let n=-2;n<=2;n++)line(X(n),Y(-9.2),X(n),Y(-1.8),'#354550')
  for(let n=-9;n<=-2;n++)line(X(-2.35),Y(n),X(2.35),Y(n),'#354550')
  line(40,44,284,44,muted)
  for(const x of [40,284])line(x,39,x,59,muted)
  label('4,70 м',162,26,muted)
  line(21,67,21,451,muted)
  for(const y of [67,451])line(16,y,33,y,muted)
  g.save();g.translate(11,259);g.rotate(-Math.PI/2);label('7,40 м',0,0,muted);g.restore()
  data.forEach(([,name,x,z,a,b,u,v],i)=>{
   const focus=selected===i
   const x0=X((x+a)/2),y0=Y((z+b)/2)
   rect([x,z,a,b],palette[i],focus?orange:'#a2bbc3')
   if(focus){
    line(x0,y0,X(u),Y(v),orange,1.5)
    g.lineWidth=1;g.beginPath();g.arc(X(u),Y(v),.375*52,0,Math.PI*2);g.fillStyle='#ffae792e';g.fill();g.stroke()
   }
   g.beginPath();g.arc(x0,y0,11,0,Math.PI*2)
   g.fillStyle=focus?orange:'#e0ebed';g.fill()
   label(i+1,x0,y0,'#1a2934')
   list.children[i].setAttribute('aria-pressed',String(focus))
  })
  line(43,477,95,477,muted,2)
  label('1 м',69,493,muted)
  label('ВЫСОТА   2,80 м',209,479,muted)
  note.textContent=descriptions[selected]
 }
 list.replaceChildren()
 data.forEach((row,i)=>{
  const b=document.createElement('button')
  b.innerHTML='<b>'+(i+1)+'</b>'+row[1]
  b.onclick=()=>draw(i)
  list.append(b)
 })
 canvas.onclick=e=>{
  const bounds=canvas.getBoundingClientRect()
  const x=(e.clientX-bounds.left)*324/bounds.width,y=(e.clientY-bounds.top)*510/bounds.height
  const i=data.findIndex(([,n,a,b,c,d])=>x>=X(a)&&x<=X(c)&&y>=Y(b)&&y<=Y(d))
  if(i>=0)draw(i)
 }
 draw(6)
}
