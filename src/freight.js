import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {heights,eye,pitch} from './standard.js'

export const drawerZ=-.573, travel=.34, size=[.26,.14,.17]
export const chapters=[
 ['Внутренняя дверь','За бортом вакуум. Наружная дверь заперта, а давление в камере уже выровнено с трюмом.','Проверьте перепад и откройте дверь двумя нажатиями E.'],
 ['Красный контейнер','В двух шагах слева за порогом на низком контейнере стоит бирюзовый кофр. Найдите оранжевую стяжку.','Подойдите к кофру сбоку и посмотрите вниз.'],
 ['Что пройдёт в лифт?','Контейнер шириной 97 см проходит через шлюз. У лифта между стойками всего 96 см. Разворачивать груз с сопровождающим тесно.','Оставьте стяжки контейнера на месте. Возьмите кофр 26 × 17 × 14 см.'],
 ['К лифту','Кофр у пояса. Под тягой он весит как обычный груз. На вертикальном трапе обе руки нужны для поручней.','Идите от шлюза вдоль направляющих. Лифт слева от трапа.'],
 ['На платформу','Сначала открывается ограждение площадки. Платформа тронется только после фиксации груза.','Дождитесь закрытия створок.'],
 ['Крепление','При смене тяги даже лёгкий кофр может соскользнуть. Уложите его перед собой и защёлкните скобы.','Закрепите кофр на настиле.'],
 ['На две палубы вверх','Скобы держат груз у пола. До медсклада 6,4 м по высоте. Проедем мимо камбуза без остановки.','Откройте пульт и выберите 02.'],
 ['Подъём','Под тягой пол остаётся со стороны двигателя. На остановке скобы освободятся и вы снова возьмёте кофр.','После выхода поверните налево.'],
 ['Медсклад','На выходе из лифта поверните налево. У входа в медотсек снова налево, вдоль стены до проёма склада слева.','Встаньте в шаге от среднего шкафа. Нужен верхний белый ящик под бирюзовой дверцей.'],
 ['Укладка','Внутри выдвижного лотка есть место для закрытой упаковки. Пломбу снимут перед процедурой.','Уложите кофр в лоток.'],
 ['Фиксатор','Ручка утапливается в фасад. После закрытия защёлка удержит ящик даже при отключении тяги.','Задвиньте ящик до щелчка.'],
 ['М-02 доставлен','Кофр на медскладе, фиксатор закрыт. Выйдите из маршрута, чтобы продолжить прогулку здесь.','C — вернуться к шлюзу и пройти ещё раз.']
]
export const tasks=['','Осмотреть стяжку','Взять кофр М-02','Войти в лифт','','Закрепить кофр','Выбрать палубу','','Выдвинуть ящик','Уложить кофр','Закрыть фиксатор','']
export function waypoint(stage){
 if(stage===0)return [1,1.25,2.77,'Порог шлюза']
 if(stage<=2)return [1,.41,1.59,'Кофр М-02']
 if(stage===3)return [1,.46,-1.11,'Посадка в лифт']
 if(stage<11)return [2,-3.28,drawerZ,'Ящик М-02']
}
export function obstructs(job,x,z,r){
 if(!job||!(job.drawer>0||job.stage===9))return false
 return Math.hypot(Math.max(0,x+4.01),Math.max(0,Math.abs(z-drawerZ)-.265))<r
}
// Bake vertex colours into one draw per moving part. No new lights or shadow passes.
function polymer(){
 const pixels=new Uint8Array(128*128*4)
 let seed=437
 for(let i=0;i<pixels.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  pixels.fill(217+(seed>>>27),i,i+3);pixels[i+3]=255
 }
 const texture=new T.DataTexture(pixels,128,128)
 texture.generateMipmaps=true
 texture.minFilter=T.LinearMipMapLinearFilter
 texture.magFilter=T.LinearFilter
 texture.needsUpdate=true
 return texture
}
function part(draw,map=null){
 const pieces=[]
 draw((x,y,z,w,h,d,c,r=.002)=>{
  const g=new RoundedBoxGeometry(w,h,d,1,r).translate(x,y,z)
  const n=g.attributes.normal,color=new T.Color(c),rgb=[]
  for(let i=0;i<n.count;i++){
   const k=.58+.27*n.getY(i)+.08*n.getZ(i)+.036*n.getX(i)
   const edge=.046*(1-Math.max(Math.abs(n.getX(i)),Math.abs(n.getZ(i)),Math.abs(n.getY(i))))
   rgb.push(...color.toArray().map(a=>a*k+edge))
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  pieces.push(g)
 })
 return new T.Mesh(mergeGeometries(pieces),new T.MeshBasicMaterial({vertexColors:true,map}))
}
export function makeFreight(scene){
 const dark=0x202c33,teal=0x398f91,steel=0x92a6ae,orange=0xe46c30
 const grain=polymer()
 const box=part(b=>{
  b(0,.066,0,.252,.129,.162,teal,.013)
  b(0,.088,0,.255,.009,.164,dark)
  b(0,.113,0,.254,.038,.163,0x68aeb0,.009)
  for(const s of [-1,1]){
   b(s*.084,.132,0,.005,.004,.115,0x88b6b5)
   for(const t of [-1,1])b(s*.074,.133,t*.062,.008,.003,.008,steel)
   b(s*.099,.07,0,.021,.14,.17,dark,.005)
   b(s*.061,.088,.08,.029,.045,.009,steel)
   b(s*.061,.09,.083,.021,.033,.006,orange)
   b(s*.126,.054,0,.008,.072,.089,dark)
   b(s*.128,.057,0,.009,.013,.067,steel)
  }
 },grain)
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=256
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#deded2';ctx.fillRect(0,0,512,256)
 ctx.fillStyle='#1f6466';ctx.fillRect(25,34,132,132)
 ctx.fillStyle='#fcfaf0';ctx.fillRect(47,83,88,34);ctx.fillRect(74,56,34,88)
 ctx.fillStyle='#222d34';ctx.font='bold 119px monospace';ctx.fillText('M-02',186,139)
 for(let i=0;i<455;i+=7)ctx.fillRect(26+i,188,1+i%6,40)
 const label=new T.CanvasTexture(canvas);label.colorSpace=T.SRGBColorSpace
 const lid=new T.Mesh(new T.PlaneGeometry(.154,.077),new T.MeshBasicMaterial({map:label}))
 lid.position.y=.1326;lid.rotation.x=-Math.PI/2;box.add(lid)
 const clamps=part(b=>{
  for(const s of [-1,1]){
   b(s*.084,.132,0,.005,.004,.115,0x88b6b5)
   for(const t of [-1,1])b(s*.074,.133,t*.062,.008,.003,.008,steel)
   b(s*.099,.076,0,.014,.137,.18,orange)
   b(s*.099,.146,0,.023,.009,.049,dark)
   b(s*.099,.152,0,.017,.004,.028,steel)
  }
 })
 const tray=part(b=>{
  b(-.156,.893,0,.314,.016,.461,dark)
  for(const s of [-1,1]){
   b(-.156,.944,s*.228,.310,.113,.012,steel)
   b(-.156,.937,s*.237,.314,.026,.008,dark)
  }
  b(-.307,.946,0,.012,.106,.461,steel)
 })
 const soft=document.createElement('canvas')
 soft.width=320;soft.height=230
 const shade=soft.getContext('2d')
 shade.filter='blur(8px)';shade.fillRect(28,28,264,174)
 const shadow=new T.Mesh(new T.PlaneGeometry(.32,.23),new T.MeshBasicMaterial({map:new T.CanvasTexture(soft),transparent:true,opacity:.71,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2
 scene.add(box,tray,clamps,shadow)
 return (job,x,y,z,yaw,platform)=>{
  const s=job?.stage??-1
  tray.visible=job?.drawer>0
  tray.position.set(-4.424+travel*(job?.drawer||0),heights[2],drawerZ)
  box.visible=s>=0&&s<11
  clamps.visible=s>=0&&s<=2||s===6||s===7
  shadow.visible=clamps.visible
  if(!box.visible)return
  box.rotation.y=Math.PI/2
  if(s<3)box.position.set(-.65,heights[1]+.887,1.59)
  else if(s===6||s===7){
   box.position.set(-.575,-pitch*platform+.001,-1.11)
   box.rotation.y=-Math.PI/2
  }
  else if(s===10)box.position.set(tray.position.x-.151,heights[2]+.902,drawerZ)
  else{
   box.position.set(x-.09*Math.sin(yaw),y-eye+1.01,z-.09*Math.cos(yaw))
   box.rotation.y=yaw
  }
  if(clamps.visible){
   clamps.position.copy(box.position);clamps.rotation.y=box.rotation.y
   shadow.position.copy(box.position);shadow.rotation.z=box.rotation.y
  }
 }
}
