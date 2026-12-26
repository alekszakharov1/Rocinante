"""Generate the four deck sheets from the released hull and its navigation mask."""
import ast,json
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from PIL import Image,ImageDraw
import passages
import numpy as np
for f in ['Regular','Bold']:
    fm.registerFont(TTFont(f,'/usr/share/fonts/truetype/noto/NotoSans-'+f+'.ttf'))
C=canvas.Canvas('../rocinante-plan-v10.0.pdf',pagesize=(595,842))
C.setTitle('Росинант   /   Планы палуб 02, 03, 04 и 05   /   10.0')
C.setAuthor('Росинант · 3D-тур')
ink='#0d1921';fog='#afc4cf';white='#f3f5ef';orange='#fd945c';mint='#87e4cc'
def text(x,y,s,size=10,col=white,b=False,align='left'):
    C.setFont('Bold' if b else 'Regular',size);C.setFillColor(HexColor(col))
    {'left':C.drawString,'center':C.drawCentredString,'right':C.drawRightString}[align](x,842-y,s)
def line(a,b,x,y,col=fog,w=.5):
    C.setStrokeColor(HexColor(col));C.setLineWidth(w);C.line(a,842-b,x,842-y)
def wrap(x,y,s,w=500,sz=10,col=fog):
    row=''
    for word in s.split():
        if fm.stringWidth(row+' '+word,'Regular',sz)>w:
            text(x,y,row,sz,col);row='';y+=sz*1.45
        row=(row+' '+word).strip()
    text(x,y,row,sz,col)
    return y+sz*1.45
def badge(x,y,s,col):
    C.setFillColor(HexColor(ink))
    C.circle(x,842-y,9,fill=1,stroke=0)
    C.setFillColor(HexColor(col))
    C.circle(x,842-y,8,fill=1,stroke=0)
    text(x,y+3.1,s,9,ink,True,'center')

src=Path('src/map.js').read_text()
def table(name):return ast.literal_eval(src.split('const '+name+'=')[1].split(chr(10)+']')[0]+chr(10)+']')
pins=table('points')
outlines=table('outlines')
machinery=json.loads(Path('src/plan.json').read_text())
pins.append([(name,(a+c)/2,(b+d)/2) for _,name,a,b,c,d,_,_ in machinery['stations']])
outlines.append([[-2.35,-9.20],[2.35,-9.20],[2.35,-1.80],[-2.35,-1.80]])
passages.data=json.loads(Path('public/manifest.json').read_text())
m=passages.data['passages']
labels=['Камбуз и жилой отсек','Трюм и шлюз','Каюты и медотсек','Машинная палуба']
notes=[
 'Стол оставляет свободным правый проход к проёму HAB / CARGO. За трапом есть место для работы с приводом люка. В каюте кровать 2,04 × 1,36 м придвинута к изголовью. Обе стороны доступны.',
 'Восемь ящиков закреплены в пяти местах. Из шлюза к площадке перед лифтом проходит груз 1,20 × 0,90 м. Между косяками лифта около 0,96 м. Для подъёма на жилые палубы крупный груз делят на сумки.',
 'По обе стороны от центрального коридора расположены каюты. Душ находится за вторым гальюном. Дверь отделяет его от прачечной. Гальюн палубы 03 смещён к оси корабля, поэтому в модели предусмотрена боковая ветка слива.'
]
notes.append('Из мастерской на 04 сюда ведёт отдельный трап. Внутренний проём 0,95 × 0,95 м. Мимо теплообменника и шкафов можно пройти к торцевой переборке. Дальше проход закрыт.')
for page,d in enumerate([2,0,1,3],1):
    deck=['03','04','02','05'][d]
    C.setFillColor(HexColor(ink));C.rect(0,0,595,842,fill=1,stroke=0)
    text(32,36,'РОСИНАНТ     /     10.0',10,orange,True)
    text(563,36,'ПЛАН ПАЛУБЫ      •      0%d   /   04'%page,9,fog,True,'right')
    line(32,48,563,48,'#465f71')
    text(32,83,deck,26,orange,True)
    text(86,83,labels[d],24,white,True)
    shape=outlines[d]
    w,h=np.ptp(shape,axis=0)
    lcd=lambda x:('%.2f'%x).replace('.',',')
    area=sum(b-a for row in m['levels'][d] for a,b in zip(row[::2],row[1::2]))/10000
    text(33,106,'Габариты в плане   '+lcd(w)+' × '+lcd(h)+' м      /      Отметка пола   '+['0,00','−3,20','+3,20','−6,40'][d]+' м      /      Зона ходьбы   '+lcd(area)+' м²',10,fog)
    ox,oy=m['origin']
    im=Image.new('RGB',(1081,1721),ink);draw=ImageDraw.Draw(im)
    mask=Image.new('L',im.size,0)
    poly=[(ox+100*x,oy+100*z) for x,z in shape]
    ImageDraw.Draw(mask).polygon(poly,fill=255)
    draw.polygon(poly,fill='#2f4655')
    objects=passages.projection(passages.root,d)
    im.paste('#1b2b36',(0,0,*im.size),Image.fromarray(np.minimum(255-objects,np.asarray(mask))))
    for j,row in enumerate(m['levels'][d]):
        for a,b in zip(row[::2],row[1::2]):draw.line([(a,j),(b-1,j)],fill='#527889')
    draw.polygon(poly,outline=fog,width=3)
    shafts=[] if d==3 else [(-.96,-1.11,1.6,1.64),(1.65,-3.31,1.58,1.38)]
    transitions=[] if d==3 else [('Лифт',-.96,-1.11),('Трап',1.65,-3.31)]
    if d in (1,3):
        shafts.append((1.035,-6.705,1.05,1.05))
        transitions.append(('Малый трап на '+('04' if d==3 else '05'),1.035,-6.705))
    for x,z,w,h in shafts:
        draw.rectangle((ox+100*x-w*50,oy+100*z-h*50,ox+100*x+w*50,oy+100*z+h*50),outline=mint,width=4)
    if d==3:
        im=im.crop((245,0,835,875))
        C.drawImage(ImageReader(im),21,842-126-455,306.8,455)
    else:C.drawImage(ImageReader(im),24,842-126-464.67,291.87,464.67)
    for i,(name,x,z) in enumerate(pins[d]+transitions):
        lift=i>=len(pins[d]);s=name[0] if lift else str(i+1);col=mint if lift else white
        if d==3:badge(21+.52*(ox-245+100*x),126+.52*(oy+100*z),s,col)
        else:badge(24+.27*(ox+100*x),126+.27*(oy+100*z),s,col)
        badge(346,146+23*i,s,col)
        text(362,149+23*i,name,10,col,True)
    line(338,399,560,399,'#465f71')
    text(338,419,'НА ЧТО ОБРАТИТЬ ВНИМАНИЕ',9,orange,True)
    yy=wrap(338,440,notes[d],219,10.6,white)
    assert yy<565
    line(34,603,86 if d==3 else 88,603,white,2)
    text(95,606,'1 м' if d==3 else '2 м',9,white,True)
    text(138,606,'Светло-синим показана зона ходьбы при открытых дверях.',9,fog)
    for j,(key,label) in enumerate([[('med','Лазарет'),('pad','Приборы у койки')],[('galley','Вход в камбуз'),('table','Фиксаторы на столе')],[('hold','Грузовая зона'),('outer','Внешняя дверь шлюза')],[('coolant','Теплообменники'),('aisle','Проход к переборке')]][page-1]):
        x=33+j*271
        photo=Path('views','machinery' if d==3 else 'lighting','10.0',key+'.png')
        assert photo.is_file(),photo
        C.drawImage(str(photo),x,842-623-160,256,160)
        text(x,798,label,9,fog,True)
    line(32,810,563,810,'#465f71')
    text(32,826,'Авторская реконструкция по книгам Джеймса С. А. Кори. Размеры приняты для тура.',8.8,fog)
    C.showPage()
C.save()
