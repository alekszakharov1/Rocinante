from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from pathlib import Path
import json
from PIL import Image,ImageDraw
from reportlab.lib.utils import ImageReader
for f in ['Regular','Bold']:fm.registerFont(TTFont(f,'/usr/share/fonts/truetype/noto/NotoSans-'+f+'.ttf'))
C=canvas.Canvas('../rocinante-standard-v7.5.pdf',pagesize=(595,842))
C.setTitle('Росинант   /   Компоновка жилой палубы 02')
ink='#102331';fog='#a9c5d5';white='#f3f5ef';orange='#fd945c';mint='#87e4cc'
def text(x,y,s,size=10,col=white,b=False,align='left'):
 C.setFont('Bold' if b else 'Regular',size);C.setFillColor(HexColor(col))
 {'left':C.drawString,'center':C.drawCentredString,'right':C.drawRightString}[align](x,842-y,s)
def line(a,b,x,y,col=fog,w=.5):
 C.setStrokeColor(HexColor(col));C.setLineWidth(w);C.line(a,842-b,x,842-y)
def wrap(x,y,s,w=500,sz=10,col=fog):
 row=''
 for word in s.split():
  if fm.stringWidth(row+' '+word,'Regular',sz)>w:
   text(x,y,row,sz,col);row='';y+=sz*1.47
  row=(row+' '+word).strip()
 text(x,y,row,sz,col)
 return y+sz*1.47
def page(n,title,desc):
 C.setFillColor(HexColor(ink));C.rect(0,0,595,842,fill=1,stroke=0)
 text(36,41,'РОСИНАНТ    /    ПРОЕКТ  07.5',10,orange,True)
 text(559,41,'ОБЩЕЕ УСТРОЙСТВО     •     0%d   /   02'%n,9,fog,True,'right')
 line(36,55,559,55)
 text(36,94,title,26,white,True)
 text(36,119,desc,11,fog)
 line(36,793,559,793)
 text(36,814,'Авторская реконструкция по книгам Джеймса С. А. Кори',9,fog)
 text(559,814,'The Expanse',9,mint,True,'right')
page(1,'Палуба 02  /  Жилой уровень','План по геометрии тура. Все размеры в метрах. Направление к носу — из плоскости листа.')
m=json.load(open('public/manifest.json'))['passages']
im=Image.new('RGB',(1081,1721),ink);d=ImageDraw.Draw(im)
o=[(-3.45,-9.25),(5.21,-9.25),(5.21,-2.14),(5,-2.14),(5,4),(3.45,4),(3.45,6.6),(-3.45,6.6),(-3.45,4),(-5,4),(-5,-2.14),(-3.45,-2.14)]
px=lambda x,z:(540+100*x,950+100*z)
d.polygon([px(*v) for v in o],fill='#293e4d',outline=fog,width=4)
for j,row in enumerate(m['levels'][2]):
 for a,b in zip(row[::2],row[1::2]):d.line([(a,j),(b-1,j)],fill='#4e7586')
for a,b,x,y in [(3.45,-9.25,3.45,-4.6),(3.45,-4.6,3.895,-4.6),(4.805,-4.6,5.21,-4.6),(-3.45,-2.14,-3.165,-2.14),(-2.145,-2.14,-1.82,-2.14),(-3.45,-4.6,-.99,-4.6),(.51,-4.6,3.45,-4.6),(-3.45,4,-.55,4),(.55,4,3.45,4),(-1.82,-2.14,-1.82,1),(1,-1.62,5,-1.62),(1,-1.62,1,-.835),(1,.215,1,1)]:
 d.line([px(a,b),px(x,y)],fill=fog,width=6)
for s in [-1,1]:
 for a,b,x,y in [(1,1,5,1),(1,1,1,1.97),(1,3.03,1,4)]:d.line([px(s*a,b),px(s*x,y)],fill=fog,width=6)
 for x,z,w,h in [(1.99,-7.57,1.117,2.465),(3.97,2.33,1.10,2.21),(2.7,5.25,1.10,2.21)]:
  d.rounded_rectangle([px(s*x-w/2,z-h/2),px(s*x+w/2,z+h/2)],9,fill='#1d3040',outline=mint,width=3)
  for a in [-.48,.46]:d.line([px(s*x-w/2,z+a),px(s*x+w/2,z+a)],fill=mint,width=4)
for x,z,w,h in [(-.96,-1.11,1.6,1.64),(1.65,-3.31,1.58,1.38)]:
 d.rectangle([px(x-w/2,z-h/2),px(x+w/2,z+h/2)],fill=ink,outline=orange,width=5)
X=lambda a:197+30*a
Y=lambda a:440+30*a
C.drawImage(ImageReader(im),35,842-155-516.3,324.3,516.3)
def dim(a,b,y,l):
 line(a,y,b,y);line(a,y-4,a,y+4);line(b,y-4,b,y+4);text((a+b)/2,y-4,l,9,white,True,'center')
dim(X(-3.45),X(3.45),155,'6,90')
dim(X(3.45),X(5.21),155,'1,76')
dim(X(-5),X(5),681,'10,00')
text(X(1.65),Y(-3.31)+3,'Т',10,orange,True,'center');text(X(-.96),Y(-1.11)+3,'Л',10,orange,True,'center')
for j,(x,z,t,desc) in enumerate([(0,-7,'Лазарет','Две койки. Проём 1,50 м.'),(-3.3,-.74,'Медсклад','Шкафы с защёлками.'),(2.84,-.35,'Смотровая','Кресло и монитор.'),(-2.39,2,'Каюта Амоса','4,00 × 3,00. Стол с тисками.'),(2.39,2,'Каюта Алекса','4,00 × 3,00. Схема перелёта.'),(0,5.28,'Запасные койки','Две койки со шторками.'),(4.3,-3.35,'Прачечная','Стиральная машина и отсек для белья.'),(4.32,-6.14,'Второй гальюн','Дверь 0,91 м. Умывальник и ревизионный люк.'),(4.32,-8.31,'Душевая','Поддон, ручной душ и вытяжка.')]):
 C.setFillColor(HexColor(white));C.circle(X(x),842-Y(z),9,fill=1,stroke=0);text(X(x),Y(z)+3,str(j+1),9,ink,True,'center')
 y=164+j*49
 text(372,y,'0%d   %s'%(j+1,t),11,white,True);wrap(372,y+18,desc,180,9.5)
text(372,612,'Т   Трап       Л   Лифт',11,orange,True)
wrap(372,632,'Светло-синим показаны проходы при открытых дверях. Учтены ручки и мебель.',180,9.5)
line(36,707,559,707)
text(36,728,'Границы реконструкции',12,mint,True)
wrap(36,747,'Из романов взяты два жилых уровня, лазарет, трап и платформа. Два гальюна, соседство отсеков, их размеры и бытовое оборудование придуманы для прогулки. На плане показаны только доступные помещения палубы 02.',521,10)
C.showPage()
page(2,'Стандарт интерьера','Проектные размеры для трёх палуб. Нулевая отметка проходит по полу камбуза.')
for i,(deck,label,h,col) in enumerate([('02','Медотсек и каюты','+3,20',mint),('03','Камбуз и жилой отсек','±0,00',white),('04','Трюм и шлюз','–3,20',orange)]):
 y=167+i*50
 text(39,y+6,deck,20,col,True);text(96,y+3,label,11,white,True)
 for a,b in [(263,298),(331,393),(425,459)]:line(a,y,b,y,col,3)
 text(549,y+3,h+' м',11,col,True,'right')
for x in [298,331,393,425]:line(x,153,x,275,fog,1.5)
for y in range(158,276,8):line(393,y,425,y)
line(300,215,329,215,orange,4)
text(315,143,'лифт',9,mint,True,'center');text(409,143,'трап',9,mint,True,'center')
text(36,301,'Тяга направлена к носу. Ощущаемый низ — к двигателю, в сторону палубы 04.',10,fog)
y=320
for title,desc in [
 ('Перекрытия и переборки','Между настилами 3,20 м, до потолочного основания жилых палуб 2,86 м. Верхняя кассета пола 46 мм. Основание перегородок на 02 имеет толщину 105 мм, облицовка с каждой стороны добавляет по 20 мм. Основание переборки камбуза 180 мм.'),
 ('Движение экипажа','Глаза на высоте 1,64 м, радиус персонажа 236 мм. Проходы проверены по срезу от 60 мм до 1,86 м с шагом по плану 10 мм. Высота портала по оси около 2,17 м. У кают проёмы шириной 1,06 м. Трап проходит через люки 1,58 × 1,38 м с шагом ступеней 303 мм.'),
 ('Грузы и пациенты','У платформы настил около 1,35 × 1,40 м и вход около 0,95 м. Предусмотрены переносные модули и кресло. Длинные носилки не помещаются. Контейнеры остаются у грузовых направляющих. На верхней площадке закреплена таль для сумок.'),
 ('Обслуживание и свет','К трубам ведут съёмные панели и потолочные лотки. На 03 и 04 привод люка доступен за трапом. Охрой отмечены поручни и кромки. Бирюзовый выделяет лазарет. Нейтральные рабочие светильники дополнены тёплыми лампами над столом и койками.'),
 ('Пределы проверки','Прямой участок трапа проверен цилиндром диаметром 0,90 м. Размеры взяты из модели. Расчёты прочности, герметичности, эвакуации и движения человека в скафандре выходят за рамки прогулки.')]:
 line(36,y,559,y);text(36,y+22,title,12,mint,True)
 y=wrap(36,y+42,desc,521,10)+9
assert y<792
C.showPage();C.save()
