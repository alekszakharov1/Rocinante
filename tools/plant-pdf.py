from pathlib import Path
import json,shutil
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor as col
for f in ['Regular','Bold']:
 fm.registerFont(TTFont(f,'/usr/share/fonts/truetype/noto/NotoSans-'+f+'.ttf'))
model=json.loads(Path('src/plan.json').read_text())
out=Path('dist/compare/9.2')
out.mkdir(exist_ok=True,parents=True)
C=canvas.Canvas(str(out/'plan.pdf'),pagesize=(595,842))
C.setTitle('Росинант · Проект 05')
white='#f3f5ef';ink='#101b22';fog='#b4c6cf';mint='#85d8cf';orange='#ff965c'
def label(x,y,t,size=10,color=white,b=False,centre=False):
 C.setFillColor(col(color));C.setFont('Bold' if b else 'Regular',size)
 assert fm.stringWidth(t,'Bold' if b else 'Regular',size)<(2*min(x,595-x) if centre else 585-x),t
 (C.drawCentredString if centre else C.drawString)(x,842-y,t)
def line(a,b,x,y,c=fog,w=.7):
 C.setStrokeColor(col(c));C.setLineWidth(w);C.line(a,842-b,x,842-y)
def box(x,y,w,h,fill,edge):
 C.setLineWidth(.65);C.setStrokeColor(col(edge));C.setFillColor(col(fill));C.rect(x,842-y-h,w,h,fill=1)
def dot(x,y,r,fill):
 C.setFillColor(col(fill));C.circle(x,842-y,r,fill=1,stroke=0)
box(0,0,595,842,ink,ink)
label(36,38,'РОСИНАНТ     /     ПРОЕКТ   05                                          АВТОРСКАЯ РЕКОНСТРУКЦИЯ     ·     9.2',10,orange,True)
label(36,79,'Машинная палуба',26,white,True)
label(36,103,'Площадка под мастерской   ·   настил на 3,20 м ниже грузовой палубы',11,fog)
X=lambda v: 189+v*54
Y=lambda v: 153+(v+9.2)*54
box(X(-2.35),153,4.7*54,7.4*54,'#24353f',fog)
for i in range(-2,3):line(X(i),153,X(i),Y(-1.8),'#3c4d58')
for i in range(-9,-1):line(X(-2.35),Y(i),X(2.35),Y(i),'#3c4d58')
for x in [X(-2.35),X(2.35)]:line(x,128,x,148)
line(X(-2.35),134,X(2.35),134)
label(189,130,'4,70 м',9,fog,False,True)
line(42,153,42,Y(-1.8))
for y in [153,Y(-1.8)]:line(36,y,56,y)
label(24,576,'7,40 м',10,fog)
line(74,570,128,570,white,2)
label(139,574,'1 м',9,fog)
label(242,574,'Вид сверху',9,fog)
hx,hz=model['hatch']
rows=model['stations']+[['access','Трап из мастерской',hx-.475,hz-.475,hx+.475,hz+.475,*model['landing']]]
colors=['#356c70','#356c70','#806343','#5a5060','#356c70','#4d6170','#a8532d']
for i,(_,name,x,z,a,b,u,v) in enumerate(rows):
 box(X(x),Y(z),(a-x)*54,(b-z)*54,colors[i],fog)
 xx,yy=X((x+a)/2),Y((z+b)/2)
 line(xx,yy,X(u),Y(v),mint)
 dot(xx,yy,9,white)
 label(xx,yy+3,str(i+1),9,ink,True,True)
 C.setStrokeColor(col(mint));C.setDash(2,2);C.circle(X(u),842-Y(v),.375*54,fill=0);C.setDash()
 yy=169+i*46
 dot(352,yy-3,9,colors[i]);label(352,yy,str(i+1),9,white,True,True)
 label(370,yy,name,10,white,True)
 label(370,yy+15,('%.2f × %.2f м'%((a-x),(b-z))).replace('.',','),9,fog)
label(342,498,'Круг Ø 0,75 м',11,mint,True)
for i,t in enumerate(['Площадка для осмотра. Проверен','подход к шести узлам на плане.','Круг игрока в туре — Ø 0,472 м.','Люк на 04 пока заперт.']):
 label(342,518+i*15,t,9.5,fog)
line(36,593,557,593,'#4c616b')
label(36,619,'Переход между палубами',14,white,True)
for i,(y,n) in enumerate([(646,'04'),(741,'05')]):
 line(76,y,158 if not i else 236,y,fog,4)
 if not i:line(188,y,236,y,fog,4)
 label(44,y+4,n,11,orange,True)
line(188,638,188,741,orange,2)
for i in range(10):line(178,654+8.8*i,188,654+8.8*i,orange,2)
line(88,653,88,734)
label(99,699,'3,20 м',9,fog)
label(267,647,'Высота до потолка 2,80 м',11,mint,True)
for i,t in enumerate(['Проём в свету 0,95 × 0,95 м. Трап справа,','сход к оси прохода. Крышка уходит вдоль','настила, в сторону верстака. Лифт на 05','не выходит. Эта площадка предназначена','для осмотра и переносных инструментов.']):
 label(267,667+i*15,t,10,fog)
line(36,764,557,764,'#4c616b')
label(36,787,'Книжные ориентиры',10,orange,True)
label(36,805,'«Война Калибана», гл. 2 и «Пожар Сиболы», гл. 7 — путь через мастерскую вниз.',9.5,white)
label(36,820,'Размеры, оборудование и граница реакторного зала выбраны для этой версии тура.',9.5,fog)
C.save()
shutil.copy(out/'plan.pdf','../rocinante-plan-v9.2.pdf')
