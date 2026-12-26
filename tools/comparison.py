from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
for f in ['Regular','Bold']: fm.registerFont(TTFont(f,'/usr/share/fonts/truetype/noto/NotoSans-'+f+'.ttf'))
C=canvas.Canvas('../rocinante-views-v7.5.pdf',pagesize=(960,660))
C.setTitle('Росинант   /   Камбуз и санитарный блок')
orange='#ffa36d'
light='#f3f5f8'
dim='#b9ccda'
def t(x,y,s,size=12,col=dim,b=False):
 C.setFont('Bold' if b else 'Regular',size)
 C.setFillColor(HexColor(col))
 C.drawString(x,660-y,s)
def head(i,title):
 C.setFillColor(HexColor('#101c25'))
 C.rect(0,0,960,660,fill=1,stroke=0)
 t(32,32,'РОСИНАНТ     /     7.5                                      ПАЛУБА  0'+str(4-i),10,orange,True)
 t(891,32,'0%d / 02'%i,10,dim,True)
 t(30,74,title,27,light,True)
def shot(x,y,file,w=440,ratio=.625):
 C.drawImage('views/'+file+'.png',x,660-y-w*ratio,w,w*ratio)
def para(x,y,title,rows):
 t(x,y,title,15,light,True)
 for j,row in enumerate(rows):t(x,y+26+18*j,row)
head(1,'Камбуз с порога')
for x,v in [(32,'7.1'),(488,'7.5')]:
 t(x,109,'ВЕРСИЯ  '+v+'     /     БАЛАНС',10,orange,True)
 shot(x,119,v+'/quality-balanced',ratio=.6)
shot(32,403,'7.5/table75',374)
para(430,426,'Что изменилось у стола',['На сиденьях видны швы и ремни. У столешницы появились','защитная кромка и следы от кружек. Присмотритесь к эмали','под лампой и к креплениям посуды.'])
para(430,534,'Сколько времени занял кадр',['В среднем 1 118,3 мс в 7.1 и 1 126,8 мс в 7.5. Разница +0,8 %.','По 10 кадров на пути к трапу, 640 × 384, Chromium и программный','WebGL (SwiftShader). На видеокарте результат будет другим.'])
C.showPage()
head(2,'От площадки у трапа до душа')
t(32,101,'Вид из прохода перед гальюном и за его дверью. Компоновка санитарного блока придумана для тура.')
shot(32,122,'7.5/laundry')
shot(488,122,'7.5/head02')
para(32,426,'01    Прачечная',['Контейнер SOILED и стиральная машина стоят перед','дверью. Сюда можно попасть, даже когда душ занят.'])
para(488,426,'02    Второй гальюн',['Чтобы открыть или закрыть дверь, отступите на полшага,','посмотрите на проём и нажмите E.'])
shot(32,502,'7.5/shower',216)
para(270,527,'03    Душевая',['Пройдите мимо поручней к решётчатому настилу. Включите экскурсию клавишей G,','чтобы узнать, как тяга влияет на слив воды. Сантехника показана статично.','На карте M прачечная, гальюн и душ отмечены номерами 7, 8 и 9.'])
C.save()
