
// Branch ends use plan pin indices, so a walk ends at the tested inspection
// point rather than inside the equipment. Risers project through all four decks.
export const systems=[
 {name:'Тепло',color:'#66dbea',x:-1.22,tag:'L–01 / L–02',trunk:'Теплоноситель',
  detail:'L–01 подаёт охлаждённую жидкость. По L–02 она возвращается через коллектор к теплообменнику. Вторичный контур отводит тепло отдельно.',
  branches:[
   [[1,'Койки','Тепловой контур жилой зоны проходит за сервисной нишей у трапа.'],[0,'Камбуз','Холодильный блок отдаёт тепло бортовому контуру.']],
   [[1,'Мастерская','На трубах в нише найдите парные бирки L–01 и L–02.'],[0,'Трюм','Ветви настенных шкафов подключены параллельно. Вода H₂O на 04-B идёт отдельно.']],
   [[0,'Медотсек','Через отдельный теплообменник охлаждается медицинская аппаратура.'],[1,'Медсклад','Холодильная установка отдаёт тепло в обратную линию.']],
   [[0,'Теплообменник','Здесь бортовой контур передаёт тепло внешнему, без смешивания жидкостей.'],[1,'Коллекторы','Подача и обратка разделены. Отсюда расходятся ветви палуб.']]]},
 {name:'Питание',color:'#ffad68',x:1.88,tag:'BUS B',trunk:'Сервисная шина',
  detail:'От щита на 05 кабели идут по правому борту. Ответвления к приводам и приборам имеют отдельную защиту.',
  branches:[
   [[5,'Привод 03-A','Откройте крышку у трапа. Защита привода находится рядом с проводкой.'],[0,'Камбуз','Местный преобразователь питает светильник над столом.']],
   [[5,'Привод 04-A','Кабели подводят питание к исполнительному механизму люка.'],[3,'Шлюз','Контроллер двери и датчики давления питаются отдельной ветвью.'],[1,'Мастерская','На осциллографе видна маркировка BUS B.']],
   [[0,'Медотсек','Ветка аппаратуры отделена от бытовых нагрузок.'],[6,'Прачечная','Собственная линия защищает привод стиральной машины.']],
   [[2,'Распределительный щит','Два дисплея BUS B показывают состояние сервисной шины.'],[0,'Теплообменник','Контроллер и датчики контура получают питание от щита.']]]},
 {name:'Воздух',color:'#b8df8f',x:-.55,tag:'F–05',trunk:'Циркуляция воздуха',
  detail:'Воздух возвращается через решётки к фильтрам F–05. После очистки он снова поступает в отсеки. На проходах через переборки предусмотрены отсечные заслонки.',
  branches:[
   [[2,'Общая каюта','Возвратная решётка находится над доской с открытками.'],[0,'Камбуз','На планшете у кружек показан состав воздуха. Вытяжка кухни имеет местный фильтр.']],
   [[0,'Трюм','Приток и возврат разнесены вдоль прохода.'],[1,'Мастерская','Пыль задерживает местная вытяжка до входа в общий канал.']],
   [[0,'Медотсек','Для лазарета предусмотрена дополнительная ступень очистки.'],[8,'Душевая','Влажный воздух проходит через сепаратор конденсата.']],
   [[4,'Фильтры','Три сменные кассеты F–05 установлены со стороны прохода.'],[2,'Щитовая зона','Решётки над щитом выводят нагретый воздух.']]]}
]
const el=id=>document.getElementById(id)
export function drawSystems(d,state,points,x,y,canvas,ctx,refresh,route){
 const sys=systems[state.net],nodes=sys.branches[d]
 const list=el('branches'),choices=el('networks')
 list.replaceChildren();choices.replaceChildren()
 const menu=el('network')
 menu.style.setProperty('--wire',sys.color)
 function button(parent,title,active,click){
  const b=document.createElement('button')
  b.textContent=title;b.setAttribute('aria-pressed',String(active));b.onclick=click;parent.append(b)
 }
 systems.forEach(({name},i)=>button(choices,name,i===state.net,()=>{state.net=i;state.node=0;refresh()}))
 const [dest,,note]=nodes[state.node]
 el('netCode').textContent=sys.tag+'  ·  '+sys.trunk
 el('netDescription').textContent=sys.detail
 el('component').textContent=note
 el('inspect').onclick=()=>route(dest)
 const root=[x(sys.x),y(-4.95)]
 const pins=nodes.map(([i])=>[x(points[i][1]),y(points[i][2])])
 function line(coords,color,width,dash=[]){
  ctx.beginPath();ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=width
  for(const p of coords)ctx.lineTo(...p)
  ctx.stroke();ctx.setLineDash([])
 }
 ctx.save()
 ctx.lineJoin='round'
 pins.forEach(([u,v],i)=>{
  const path=[root,[root[0],v],[u,v]]
  line(path,'#0c1820',6)
  line(path,sys.color,2.4,[6,3])
 })
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='500 13px "IBM Plex Mono"'
 pins.forEach(([u,v],i)=>{
  const active=i===state.node
  ctx.beginPath();ctx.arc(u,v,active?14:11,0,Math.PI*2)
  ctx.fillStyle=active?sys.color:'#111e26';ctx.fill()
  ctx.strokeStyle=sys.color;ctx.lineWidth=2;ctx.stroke()
  ctx.fillStyle=active?'#10191c':sys.color;ctx.fillText(String(i+1),u,v)
  button(list,(i+1)+'   '+nodes[i][1],active,()=>{state.node=i;refresh()})
 })
 ctx.fillStyle='#10191c';ctx.fillRect(root[0]-11,root[1]-11,22,22)
 ctx.strokeStyle=sys.color;ctx.strokeRect(root[0]-11,root[1]-11,22,22)
 ctx.fillStyle=sys.color;ctx.fillText(d===2?'↓':d===3?'↑':'↕',...root)
 ctx.fillText(d===2?'03':d===3?'04':d===0?'02 / 04':'03 / 05',root[0],root[1]-22)
 ctx.restore()
 canvas.onclick=e=>{
  const r=canvas.getBoundingClientRect(),a=(e.clientX-r.left)*324/r.width,b=(e.clientY-r.top)*510/r.height
  const i=pins.findIndex(([u,v])=>Math.hypot(u-a,v-b)<19)
  if(i>=0){state.node=i;refresh()}
 }
}
