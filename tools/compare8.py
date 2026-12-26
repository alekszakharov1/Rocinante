"""Write a network-independent wipe comparator for the scripted browser frames."""
import base64
from pathlib import Path
import argparse
parser=argparse.ArgumentParser()
parser.add_argument('--previous',action='store_true',help='Rebuild the archived 7.5 vs 8.0 page')
parser.add_argument('--hold',action='store_true',help='Show the hold in 8.1 and 8.2')
parser.add_argument('--stage',choices=['8.3','8.4','8.5','9.0','9.0.1','9.1.1','9.1.2','9.1.3','9.1.4','10.0','10.0.1','10.1','10.1.1','10.2','10.3','10.4','10.5','10.6','10.8','10.9'])
args=parser.parse_args()
previous,hold=args.previous,args.hold
if previous and hold:parser.error('Select one version pair')
left,right=('7.5','8.0') if previous else ('8.0','8.1')
if hold:left,right='8.1','8.2'
if args.stage:
 right=args.stage
 left={'8.3':'8.2','8.4':'8.3','8.5':'8.4','9.0':'8.2','9.0.1':'9.0','9.1.1':'9.0.1','9.1.2':'9.1.1','9.1.3':'9.1.2','9.1.4':'9.1.3','10.0':'9.3','10.0.1':'10.0','10.1':'10.0.1','10.1.1':'10.1','10.2':'10.1.1','10.3':'10.2.1','10.4':'10.3','10.5':'10.4','10.6':'10.5','10.8':'10.7','10.9':'10.8'}[right]
src=Path('views')/right
out=Path(f'../rocinante-compare-v{right}.html')
html='''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Росинант · Камбуз в версиях @left и @right</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0d1318;color:#f7f7f5;font:16px/1.45 system-ui,sans-serif}
main{width:min(1440px,96vw,max(66vw,calc((100svh - 214px) * 1.6)));margin:18px auto}
header,nav,footer{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
header,footer{justify-content:space-between}small{font:600 13px ui-monospace,monospace;letter-spacing:1.6px;color:#ff945c}
h1{font-size:clamp(22px,2.4vw,36px);margin:0 0 5px;letter-spacing:-.03em}
button{color:#d7e1e9;background:#172027;border:1px solid #384752;border-radius:8px;font:inherit;cursor:pointer;padding:7px 13px}
button[aria-pressed=true]{color:#ffb089;border-color:#ef854c;background:#34251d}
button:hover{background:#283948}section{margin:12px 0;aspect-ratio:1.6;position:relative;overflow:hidden;border-radius:8px;--split:48%;background:black}
img,input{position:absolute;inset:0;width:100%;height:100%;margin:0;user-select:none}img:nth-child(2){clip-path:inset(0 0 0 var(--split))}
input{opacity:0;cursor:ew-resize;touch-action:pan-y}section:focus-within{outline:2px solid #ff9859}
i{position:absolute;top:0;bottom:0;left:var(--split);background:white;width:2px;box-shadow:0 0 4px #000b}
i:before{content:'‹  ›';position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);white-space:pre;text-align:center;border-radius:24px;width:44px;background:white;color:#1a2934;font:700 23px/44px system-ui;box-shadow:0 0 8px #0008}
footer{gap:4px}footer button{font-weight:600}footer button:last-child{color:#ffab76}#detail{color:#eaf1f3;margin-bottom:0}p+p{font-size:14px;margin-top:5px}i[hidden]{display:none}p{color:#b4c4ce;margin:10px auto;text-align:center}
@media(max-width:740px){main{width:96vw}button{padding:7px 9px;font-size:14px}nav{gap:4px}p{font-size:14px}i:before{width:32px;line-height:32px;font-size:18px}}
</style>
<main><header><div><small>РОСИНАНТ &nbsp; / &nbsp; ПАЛУБА 03</small><h1>Камбуз в деталях</h1></div>
<nav aria-label="Ракурс">'''
views=[('entry','От входа'),('table','За столом'),('cups','Кружки'),('coffee','Кофемашина')]
if hold:
 views=[('hold','Трюм'),('cases','Стяжки'),('shaft','Лестница'),('lock','Вход в шлюз'),('outer','Иллюминатор')]
 html=html.replace('Камбуз в версиях','Трюм в версиях').replace('Камбуз в деталях','Трюм и шлюз').replace('ПАЛУБА 03','ПАЛУБА 04')
if args.stage:
 import json,io
 from PIL import Image
 labels=dict(amos='Амос',alex='Алекс',owners='Каюта 01',reserve='Резерв',berths='Койки',med='Медотсек',shaft='Трап',galley='Камбуз',hold='Трюм',outer='Шлюз')
 joints=right=='9.1.1'
 fixes=joints or right=='9.0.1'
 freight=right=='9.1.3'
 if freight:
  pairs=dict(seal='opened',**{'case':'collected'},loose='fixed',shut='tray',empty='full',full='delivered')
  labels.update(seal='Шлюз',**{'case':'Контейнер'},loose='Лифт',shut='Ящик',empty='Кофр',full='Фиксатор')
 lighting=right in ('9.1.2','9.1.4','10.0')
 if lighting:
  labels.update(entry='Из коридора',pad='Койка',table='Стол',coffee='Кофеварка',web='Стяжки',closed='Закрыто',open='Открыто',outer='Шлюз')
 root='views/soft' if right=='10.9' else 'views/finish' if right=='10.8' else 'views/audit' if right=='10.6' else 'views/arch' if right=='10.5' else 'views/optic' if right=='10.4' else 'views/crew' if right=='10.3' else 'views/watch' if right=='10.2' else 'views/corner' if right=='10.1.1' else 'views/materials' if right=='10.1' else 'views/service' if right=='10.0.1' else 'views/freight' if freight else 'views/lighting' if lighting else 'views/joints' if joints else 'views/fixes' if fixes else 'views/9'
 if fixes:
  labels.update(post='Каюта Амоса',wash='Прачечная',lift03='Лифт 03',lift02='Лифт 02',landing='У медотсека')
  labels.update(entrance='В медотсек', **{'return':'Из медотсека'}, storage='Медсклад',deck='Пол у люка',pipes='Шлюз')
  html=html.replace('aspect-ratio:1.6;', 'aspect-ratio:16/9;')
 machinery=dict(hatch='Люк 05',aisle='Проход',coolant='Охлаждение',power='Щит',map='Карта 05')
 if right=='10.0':labels.update(machinery)
 if right=='10.0.1':
  labels.update(pantry='Запасы',ladder='У трапа',hold='Трюм',bay='Панель 04-B',closed='Крышка',lock='Шлюз',port='Левая ниша',starboard='Правая ниша',workshop='Мастерская',table='Камбуз')
  html=html.replace('aspect-ratio:1.6;', 'aspect-ratio:960/486;')
 if right=='10.1':
  labels.update(galley='Камбуз',table='Стол',mugs='Кружки',seat='Обивка',pantry='Шкафы',coffee='Кофеварка',counter='Ящики',berths='Койки',bed='Ремни',hold='Стяжки',lock='Шлюз',ward='Медотсек')
  html=html.replace('aspect-ratio:1.6;', 'aspect-ratio:11/6;')
 if right=='10.1.1':
  labels.update(corner='Угол',reverse='От стойки',logo='Эмблема',panel='Панель 03-А',moving='В движении',open='Привод',door='Дверь шлюза',slide='Сдвиг',lock='Из шлюза')
  html=html.replace('aspect-ratio:1.6;', 'aspect-ratio:11/6;')
 if right=='10.2':
  labels.update({'galley-night':'Камбуз ночью','galley-duty':'Дежурный свет','bunk-night':'Койки','ladder-night':'У трапа','hold-night':'Трюм ночью','hold-duty':'Трюм на вахте','lock-night':'Шлюз','ward-night':'Медотсек','plant-night':'Машинная','table':'Стол','galley':'Камбуз днём','lock':'Металл'})
  html=html.replace('aspect-ratio:1.6;', 'aspect-ratio:11/6;')
 if right=='10.3':
  labels.update(owners='Две открытки',amos='Стол Амоса',alex='Карта Алекса',bench='Верстак',tools='Инструменты',tins='Расходники')
  html=html.replace('aspect-ratio:1.6;', 'aspect-ratio:11/6;')
 if right=='10.4':
  labels.update(ladder='У трапа',hold='Трюм',port='Хомуты',lock='Шлюз',workshop='Мастерская',ward='Лазарет',plant='Машинная',galley='Камбуз',table='Стол')
  html=html.replace('aspect-ratio:1.6;', 'aspect-ratio:11/6;')
 if right=='10.5':
  labels.update(side='Вдоль труб',pipes='Ниша трюма',ladder='У трапа',drive='Привод 04-А',face='Приборы',partial='Ход крышки',open='Привод 03-А',doorway='Каюта',jamb='Створки',ceiling='Потолок трюма',clinic='Медотсек',galley='Камбуз')
  html=html.replace('aspect-ratio:1.6;', 'aspect-ratio:11/6;')
 if right=='10.6':
  labels.update(wash='Гальюн 02',slide='В движении',shower='Проход',owners='Каюта 01',amos='Амос',alex='Алекс',hab='Жилая палуба',cargo='Трюм',clinic='Медотсек',plant='Правый борт',exam='Смотровая',shop='Мастерская')
  html=html.replace('aspect-ratio:1.6;', 'aspect-ratio:11/6;')
 if right=='10.8':
  labels.update(seat='Обивка',berths='Койка',grip='Ящик',metal='Трубы',weld='Сварка',seal='Рукоять',hold='Стропы',ward='Медотсек',plant='Палуба 05',galley='Камбуз')
  html=html.replace('aspect-ratio:1.6;', 'aspect-ratio:11/6;')
 if right=='10.9':
  labels.update(seat='Спинки',corner='Уголок',berths='Койка',fold='Подушка',pillow='Складки',owners='Каюта 01',amos='Амос',alex='Алекс',ward='Лазарет',galley='Камбуз')
  html=html.replace('aspect-ratio:1.6;', 'aspect-ratio:11/6;')
 title,keys={
  '10.9':('Мягкие детали','berths fold pillow owners amos alex ward seat corner galley'),
  '10.8':('Фактура вблизи','weld seal metal seat grip berths hold ward plant galley'),
  '10.6':('Инженерный аудит','cargo wash slide shower owners amos alex hab clinic plant exam shop'),
  '10.5':('Панели и коммуникации','side pipes drive face partial open ladder doorway jamb ceiling clinic galley'),
  '10.4':('Свет и материалы','port hold ladder lock workshop ward plant galley table'),
  '10.3':('Жизнь экипажа','owners amos alex bench tools tins'),
  '10.2':('Освещение','galley-night galley-duty bunk-night ladder-night hold-night hold-duty lock-night ward-night plant-night table galley lock'),

  '10.1.1':('Камбуз и двери','corner reverse logo panel moving open door slide lock'),
  '10.1':('Материалы интерьера','table mugs seat pantry counter coffee berths bed hold ward lock galley'),
  '10.0.1':('Освещение труб и шкафов','hold lock port starboard ladder bay closed workshop pantry table'),
  '10.0':('Четыре палубы','galley entry med shaft hold open outer hatch aisle coolant power map'),
  '9.1.4':('Режим осмотра','galley med shaft hold outer'),
  '9.1.3':('Путь груза','seal case loose shut empty full'),
  '9.1.2':('Свет и материалы','med pad entry galley table coffee hold web closed open outer'),
  '9.1.1':('Стыки обшивки','post lift02 landing lift03 wash'),
  '9.0.1':('Видимость и стыки','entrance return storage deck-move pipes'),
  '8.3':('Жилые отсеки','amos alex owners berths reserve'),
  '8.4':('Свет и материалы','owners med galley hold outer'),
  '8.5':('Проверка детализации','galley berths med shaft hold'),
  '9.0':('Три палубы','galley owners amos alex berths med shaft hold outer')
 }[right]
 views=[(key,labels[key.removesuffix("-move")]) for key in keys.split()]
 html=html.replace('Камбуз в версиях',title+' в версиях').replace('Камбуз в деталях',title).replace('ПАЛУБА 03','ВЕРСИЯ '+right)
 html=html.replace('header,footer{','header{row-gap:14px}header,footer{')
 def pose(v):return json.loads(Path(root,v,'poses.json').read_text())
 if freight:
  data=pose(right)
  assert all(data[k]==data[v] for k,v in pairs.items()),'Mismatched action views'
  assert json.loads(Path('views/lighting',left,'poses.json').read_text())==json.loads(Path('views/lighting',right,'poses.json').read_text())
 elif right=='10.0':
  for k,_ in views:
   base='views/machinery' if k in machinery else root
   a,b=[json.loads(Path(base,v,'poses.json').read_text())[k] for v in [left,right]]
   assert a==b,('Mismatched position',k,a,b)
 else:assert pose(left)==pose(right),'Mismatched camera positions'
for i,(_,label) in enumerate(views):
 html+=f'<button aria-pressed="{str(i==0).lower()}">{label}</button>'
html+='</nav></header>'
for i,(key,label) in enumerate(views):
 html+='<section'+(' hidden' if i else '')+'>'
 for side,ver in [('old',left),('new',right)]:
  path=src/f'{side}-{key}.png' if previous or hold or side=='new' else Path('views/8.0')/f'new-{key}.png'
  if args.stage:
   path=Path('views/machinery' if right=='10.0' and key in machinery else root,ver,key+'.png')
   if right=='10.2' and side=='old':path=Path(root,left,key.split('-')[0]+'.png')
   if freight:path=Path(root,right,(key if side=='old' else pairs[key])+'.png')
   img=Image.open(path)
   assert img.size==((1100,600) if right in ('10.1','10.1.1','10.2','10.3','10.4','10.5','10.6','10.8','10.9') else (960,486) if right=='10.0.1' else (960,540) if fixes else (1120,700))
   encoded=io.BytesIO()
   img.save(encoded,format='WEBP',quality=94,method=4)
   data=base64.b64encode(encoded.getvalue()).decode()
  else:data=base64.b64encode(path.read_bytes()).decode()
  html+=f'<img alt="{label} · {ver}" src="data:image/png;base64,{data}">'
 html+='<i></i><input aria-label="Доля кадра версии @left" type="range" min="0" max="100" value="48"></section>'
html+='''<footer><button data-pos="100">Только @left</button><button data-pos="50">Сравнить</button><button data-pos="0">Только @right</button></footer>
<p id="detail"></p>
<p>Перетащите разделитель или используйте клавиши ← и →. Все кадры сняты в режиме «Баланс».</p>
</main><script>
const notes=@notes;
const buttons=[...document.querySelectorAll('nav button')],frames=[...document.querySelectorAll('section')];
const detail=document.querySelector('#detail')
detail.textContent=notes[0]||''
buttons.forEach((b,i)=>b.onclick=()=>frames.forEach((frame,j)=>{
 detail.textContent=notes[i]||'' 
 frame.hidden=i!==j;buttons[j].setAttribute('aria-pressed',String(i===j))
}));
function split(pos){
 for(const frame of frames){
  frame.style.setProperty('--split',pos+'%')
  frame.querySelector('input').value=pos
  frame.querySelector('i').hidden=pos==0||pos==100
 }
}
document.querySelectorAll('input').forEach(slider=>slider.oninput=()=>split(slider.value));
document.querySelectorAll('footer button').forEach(button=>button.onclick=()=>split(button.dataset.pos));
</script></html>'''
import json
notes=[] if previous else [
 'За столом свет теплее, над мойкой и у трапа — холоднее. Посмотрите на потолок над лампой.',
 'Между боковыми валиками спинки видны тканые вставки. У края стола заметны слои ламината.',
 'У каждой кружки своё гнездо. На столешнице вокруг фиксаторов изменился блеск покрытия.',
 'Под носиком кофемашины светит отдельная лампа. У банок справа этикетки огибают грани.'
]
if hold:notes=[
 'У входа в шлюз тёплые полосы света падают на поручни. На полу видны следы колёс грузовой тележки.',
 'Две ленты охватывают штабель целиком. Под лентами на углах лежат защитные накладки.',
 'Боковые светильники разделены на секции. На концах ступеней видны крепления и контрастные метки.',
 'По сторонам от стекла появились утопленные вставки. По краям створки видны тёмные полосы уплотнения.',
 'Стекло удерживает кольцо с болтами. Вдоль рамы наружной двери видны восемь прижимов.'
]
if args.stage:
 caption=dict(amos='У Амоса над постелью осталась карточка проверки насоса. Кольца на столе закреплены по отдельности.',
  alex='Над подушкой Алекса висит гарнитура. На полке за бортиком стоят книги и карточка с Марсом.',
  owners='Между ремнями заметны складки одеяла. Теперь можно пройти вдоль обеих сторон кровати.',
  reserve='Посмотрите на сборку шторы у направляющей и на тень под краем одеяла.',
  berths='В каждой нише появился карман с эластичной кромкой. Светильники направлены на постель.',
  galley='Тёплый свет над столом и рабочая подсветка у кухни. Сравните кромки, сиденья и металлические вставки.',
  med='Сравните покрытие перегородок, матрас и крепления диагностических приборов.',
  shaft='Обратите внимание на кромки ступеней и тёмные вставки между светильниками.',
  hold='Посмотрите на крепления груза, направляющие тележки и ручки у двери.',
  outer='Сравните металлические кольца, резиновые уплотнения и боковые панели.')
 if fixes:
  caption.update({
   'entrance':'Вид из общей зоны. За порогом видны настил, диагностические экраны и обе койки.',
   'return':'Вид из лазарета. За проёмом снова видны лифт и коридор.',
   'storage':'Между бирюзовыми створками и верхним рядом белых ящиков оставлен равномерный зазор.',
   'deck-move':'Подложка кармана люка утоплена под настил. Обратите внимание на две плитки слева от поручня.',
   'pipes':'Концы труб входят в боковины обоих коробов и скрыты за наружной обшивкой.'})
 if lighting:
  caption.update(med='У изголовья появились приборы на направляющих и рабочая подсветка. На центральном экране показан калибровочный образец.',
   pad='Съёмный чехол примят под ремнями. Над матами видны линии приборной стойки.',
   entry='Свет от потолочных панелей распределён между двумя койками. Проверьте вид из общей зоны.',
   galley='Тёплый источник над столом и рассеянный свет от стен. Сравните края подушек и тени под столом.',
   table='Тёмная кромка под фиксаторами и следы на ламинате вокруг кружек.',
   coffee='У поддона и на боковых стойках различается блеск стали.',
   hold='Пол у направляющих истёрт вдоль движения груза. На металле видны блики потолочных ламп.',
   web='Стяжки из тканой ленты. Посмотрите на кромки, которые огибают крышку, и углы контейнеров.',
   closed='Под закрытой створкой видна контактная тень. Переключитесь на «Открыто», чтобы сравнить освещение порога.',
   open='Когда створка уходит в карман, на настил попадает тёплый свет из шлюза.',
   outer='На стальных деталях отражаются светильники шлюзовой камеры.')
 if joints:
  caption.update(post='Угол перегородки у двери Амоса. Здесь две стеновые панели занимали одно место.',
   wash='Стык перегородок между прачечной и медотсеком. Сравните угол у пола и кромки панелей.',
   lift03='Стойка лифта и край обшивки у коек на палубе 03.',
   lift02='Палуба 02. На боковине лифта у красной полосы убран второй слой поверхности.',
   landing='Контрольный вид в сторону медотсека. Проверьте решётку, кнопку вызова и дальний проём.')
 if freight:
  caption.update({'seal':'После проверки перепада внутренняя дверь открывается. Наружная остаётся запертой.',
    'case':'Снимаем с крышки только малый кофр. Стяжки красного контейнера остаются натянуты.',
    'loose':'Перед выбором палубы груз закрепляется на настиле платформы.',
    'shut':'Ход лотка составляет 34 см. Когда посетитель стоит слишком близко, ящик остаётся закрытым.',
    'empty':'Запечатанный кофр входит поперёк лотка. По бокам остаётся место для рук.',
    'full':'После закрытия ящика можно продолжить прогулку на палубе 02 или повторить маршрут.'})
  html=html.replace('Только @left','До действия').replace('Только @right','После действия').replace('версии @left','до действия').replace('в версиях @left и @right','· @right')
 if right=='9.1.4':
  caption.update(galley='Клавиша H скрывает подсказки, прицел и меню. Повторное нажатие или Esc возвращает интерфейс.',
    med='Вид на медотсек без карточек. На положение камеры режим осмотра не влияет.',
    shaft='Середина трапа. Скрыть интерфейс можно и во время перехода.',
    hold='На 04 можно пройти к площадке лифта и осмотреть грузовые стяжки без подсказок.',
    outer='Внутренняя дверь шлюза открыта. Для возвращения к действиям нажмите H.')
 if right=='10.0':
  caption.update(
   galley='Старт на 03. Слева версия 9.3, справа 10.0 с интерфейсом, скрытым клавишей H. В обеих версиях доступен этот режим.',
   entry='Вид с 02 через проём MED BAY. Проверьте настил, потолочные панели и дальние мониторы.',
   med='Медотсек. Осмотрите края стоек и приборы у изголовья. Оба кадра сняты в одной точке.',
   shaft='В середине трапа. Полоса света на поручнях идёт от двух ламп вдоль лестницы.',
   hold='У площадки 04 есть место для разворота с грузом. В журнале можно начать отдельный маршрут с кофром.',
   open='Внутренняя дверь шлюза убрана в карман. Наружная остаётся запертой.',
   outer='Свет внутри шлюза теплее, чем у контейнеров в трюме.',
   hatch='На 04 встаньте слева от крышки 05 / PLANT. Первым нажатием E проверьте давление, вторым начните спуск.',
   aisle='Палуба 05. Оставленный между щитом и фильтрами проход ведёт к закрытой переборке.',
   coolant='В 10.0 у теплообменника слышен насос. Включите звук и повернитесь, чтобы определить направление.',
   power='На противоположной стене расположены силовые шкафы. Цифры на экранах условны.',
   map='В 10.0 план 05 увеличен в 1,79 раза. Метка трапа, маршрут и масштабная линейка увеличены вместе с планом.')
  html=html.replace('</main>', '''<p id="docs" hidden><a style="color:#ffb089" href="plan.pdf">Планы палуб в PDF</a>　<a style="color:#92dfd4" href="report.html">Отчёт о проверке</a></p>
  <script>if(location.protocol.startsWith('http'))document.getElementById('docs').hidden=false</script></main>''')
 if right=='10.0.1':
  caption.update(
   hold='Трюм, палуба 04. Сравните цвета труб и тени от вертикальных опор.',
   lock='Вид из шлюза в трюм. Под верхними кромками обеих ниш видны рабочие светильники.',
   port='Слева от прохода. Торцы труб скрыты за боковинами, свет рассчитан по всей видимой длине.',
   starboard='Справа от прохода. Обратите внимание на тени между трубами и блики на металле.',
   ladder='Жилой отсек, палуба 03. За панелью контроля давления снова видны семь труб.',
   bay='Панель 04-B открыта. Существующий светильник освещает трубы за кабельным жгутом.',
   closed='Та же точка с закрытой крышкой. Сравните боковины и стыки панели.',
   workshop='В мастерской свет попадает в узкий проём между сервисными крышками.',
   pantry='В камбузе над шкафами появилась тёплая подсветка. На каждой створке свой номер.',
   table='Общий свет в камбузе. Сравните потолочные коммуникации и свет над столом.')
 if right=='10.1':
  caption.update(
   table='Под лампой проще всего сравнить рисунок ламината. Посмотрите на тёмную окантовку вдоль бортика и на светлые участки у кромки.',
   mugs='У каждой кружки есть фиксатор. На глазури появилась двойная полоска, а на металле видны следы шлифовки.',
   seat='На спинках видны вертикальные строчки и переход от матовой ткани к гладким боковым валикам.',
   pantry='Следы рук у защёлок, потёртости вокруг крепежа и штампованный кант стальных створок.',
   counter='На ящиках следы рук привязаны к ручкам. Обратите внимание на разницу между полированной кромкой столешницы и матовой вставкой.',
   coffee='Сравните металл поддона и матовые накладки по бокам кофеварки.',
   berths='Вдоль стяжек одеяло примято. Стёганые секции между ними сохраняют объём.',
   bed='Лента на койке отличается по плетению от чехла матраса. Обе кромки усилены.',
   hold='Оранжевые грузовые стяжки выполнены из плетёной ленты. На кромках видны строчки.',
   ward='На кушетке гладкий моющийся чехол. Сравните ткань подушки и широкие фиксирующие ленты.',
   lock='Сравните рассеянные блики на трубах и тёмные накладки поручней по обе стороны прохода.',
   galley='Общий вид с той же точки. Светильники и экспозиция остались прежними.')
 if right=='10.1.1':
  caption.update(
   corner='Одна подушка с диагональной спинкой и одним комплектом ремней на стыке двух рядов.',
   reverse='Тот же угол со стороны стойки. Обратите внимание на боковые валики и крепления.',
   logo='Квадратное поле эмблемы сохраняет исходные пропорции при переносе на стену.',
   panel='Панель привода на палубе 03 в закрытом положении. Найдите царапину рядом с ручкой.',
   moving='Панель опустилась на 12 см. В версии 10.1.1 царапины сместились вместе с ней.',
   open='Панель в нижнем положении. На виду механизм за ней.',
   door='Внутренняя дверь шлюза до открытия.',
   slide='Створка сместилась примерно на 54 см. Фактура теперь перемещается вместе с металлом.',
   lock='Контрольный вид из шлюза при открытой внутренней двери.')
 if right=='10.2':
  for key,_ in views:
   mode='ночное' if key.endswith('-night') else 'дежурное' if key.endswith('-duty') else 'рабочее'
   caption[key]='Слева рабочий свет 10.1.1. Справа '+mode+' освещение 10.2. В туре клавиша L меняет режим.'
 if right=='10.3':
  caption.update(owners='Монтана и Церера по обе стороны от записки о кофе.',amos='В карточке S–04 отмечены три из четырёх уплотнений.',alex='У клавиатуры появилась карта родного Марса.',bench='Слева от экрана ищите сменную дверцу S–04.',tools='Отвёртки зафиксированы поперечной скобой.',tins='У каждой банки своя лента.')
 if right=='10.4':
  caption.update(ladder='На трубах у трапа появились парные полосы с номером каждой линии.',hold='Блик от светильника под верхней полкой повторяет изгиб труб.',port='Под металлическими хомутами видны тёмные упругие вставки.',lock='С обоих бортов шлюза сохранился доступ к креплениям.',workshop='В узкой нише мастерской крепления остаются за кромкой рамы.',ward='На металле смягчены блики от потолочных светильников.',plant='В металле отражаются две холодные лампы и тёплая лампа посередине.',galley='Ореолы у светильников стали шире, яркость у краёв падает плавнее.',table='На столешнице видны тень под планшетом и мягкое отражение лампы.')
 if right=='10.5':
  caption.update(side='Стойки обшивки заканчиваются у рамки ниши. Номер L–04 открыт для осмотра.',pipes='Все семь труб видны между боковыми крышками.',ladder='У трапа на 03 стойки тоже выведены за пределы ниши.',drive='Каждый провод подходит к отдельному вводу. Жгут удерживают две скобы.',face='Условные показания в покое — 24 В на шине и 0 А на приводе.',partial='Крышка движется перед проводами и приборами.',open='На 03-А установлена такая же пара приборов и четыре раздельных ввода.',doorway='Над створками видны направляющая и упоры.',jamb='Кромки и накладки движутся вместе со створками.',ceiling='На потолочных панелях видны швы и крепёж.',clinic='Светлая обшивка с прохладным оттенком у входа в лазарет.',galley='Под тёплым светом видны стыки потолочных панелей.')
 if right=='10.6':
  caption.update(wash='Проём уменьшен с 91 до 75 см и сдвинут на 3 см для размещения карманов.',slide='Обе створки гальюна уходят в отдельные полости.',shower='Проход к душу при полностью открытой двери.',owners='Цельная створка уходит за обшивку.',amos='Карман для каждой половины двери.',alex='Ручка уходит вместе со створкой.',hab='Кронштейны поддерживают пять линий.',cargo='Удлинённые подвесы компенсируют высоту трюма.',clinic='Под потолком у лазарета добавлены подвесы.',plant='На правом борту подкос заменён опорой над трубами.',exam='Стол сдвинут на 24 см, чтобы открыть подход к креслу сбоку.',shop='Кронштейн лотка в мастерской.')
 if right=='10.8':
  caption.update(weld='4× · На стыке опоры и основания стола свет подчёркивает рельеф сварочного валика.',
   seal='2,4× · Под рукоятью панели 03-A видны мелкие поры формованной резины. Края накладки более гладкие.',
   metal='2,6× · На трубах в трюме шлифовка идёт вдоль оси, в том числе у верхнего края блика.',
   seat='2,8× · На мягких вставках спинки виден диагональный рисунок саржи.',
   grip='4× · На фасаде ящика в камбузе заметны следы рук и царапины у защёлки.',
   berths='2,5× · Одеяло, подушка и ремень крупным планом. На ремне сохранено плетение ёлочкой.',
   hold='2,5× · У ручки кофра сравните блик на металле с фактурой строп.',
   ward='2× · Под светильниками медотсека видны различия между тканью и металлом креплений.',
   plant='2,3× · При боковом освещении лучше видны шлифовка и кромки металлических деталей.',
   galley='1× · Общий вид при входе. Мелкий рельеф сглаживается на расстоянии.')
 if right=='10.9':
  caption.update(berths='На походной койке одеяло приподнимается между стяжками. Вдоль краёв ткань мягко опускается на матрас.',
   fold='3,3× · По краю наволочки идёт узкая окантовка. У шва ткань собирается в небольшие складки.',
   pillow='4× · Посмотрите на впадину под лентой и складки, которые расходятся от неё к краям.',
   owners='В каюте 01 обе подушки лежат на одном матрасе. Под поперечными ремнями одеяло примято.',
   amos='С края койки виден изгиб ремня, уходящего к креплению под матрасом.',
   alex='У изголовья отворот ткани переходит в закруглённый край.',
   ward='Края фиксаторов огибают матрас. Пряжки остаются на верхней стороне, доступной медику.',
   seat='Мягкие вставки спинки получили выпуклый профиль и небольшие углубления в центре.',
   corner='На месте у стыка двух секций видны общая подушка и диагональная спинка.',
   galley='Общий план от входа в камбуз. За столом сохранилось свободное место для прохода.')
 notes=[caption[key] if right!='8.5' else 'Обе версии сняты в одинаковом разрешении. Перемещайте границу по мелким деталям и краям предметов.' for key,_ in views]
 html=html.replace('image/png;base64,','image/webp;base64,')
html=html.replace('@left',left).replace('@right',right).replace('@notes',json.dumps(notes,ensure_ascii=False))
out.write_text(html)
# Keep the optional viewer off the main page's download path.
folder=Path('dist/compare') if previous else Path('dist/compare')/right
folder.mkdir(exist_ok=True,parents=True)
(folder/'index.html').write_bytes(out.read_bytes())
