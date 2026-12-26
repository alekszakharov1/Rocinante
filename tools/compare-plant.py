"""Portable action views and two same-pose comparisons in the workshop."""
from pathlib import Path
from PIL import Image
import base64,io,json
src=Path('views/machinery')
out=Path('dist/compare/9.3')
out.mkdir(exist_ok=True,parents=True)
poses=lambda v:json.loads((src/v/'poses.json').read_text())
for k in ['entry','hatch']:assert poses('9.2')[k]==poses('9.3')[k],k
def image(v,key):
 im=Image.open(src/v/(key+'.png'))
 assert im.size==(1120,700)
 b=io.BytesIO()
 im.save(b,format='WEBP',quality=95,method=4)
 return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
items=[('entry','Вход'),('hatch','Люк'),('through','Спуск'),('ladder','Трап'),('map','Карта'),('coolant','Теплообменник'),('aisle','Проход'),('pipes','Коллекторы'),('power','Питание'),('end','Переборка'),('return','Обратно'),('up','Подъём')]
html='''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Росинант · Из мастерской на 05</title>
<style>
*{box-sizing:border-box}body{max-width:1180px;margin:auto;background:#0d141a;color:#ecf0f3;font:16px/1.5 system-ui,sans-serif;padding:24px}h1{font-size:clamp(22px,3vw,34px);line-height:1.13}
small{color:#ff985e;letter-spacing:1.2px;font:600 14px monospace}nav{display:flex;flex-wrap:wrap;gap:6px}p{color:#bccdd5;max-width:810px}button{color:#bddddf;font:inherit;background:#18272e;border:1px solid #495862;border-radius:8px;padding:7px 12px;cursor:pointer}button[aria-pressed=true]{color:#ffb882;background:#382921;border-color:#ea9059}button:hover{border-color:white}img{position:absolute;inset:0;width:100%}section{margin:18px 0;aspect-ratio:1.6;position:relative;overflow:hidden;border-radius:8px}section img+img{clip-path:inset(0 0 0 var(--at,50%))}section i{position:absolute;inset:0 auto 0 var(--at,50%);border-left:2px solid white}input{width:100%;accent-color:#f89a64}label{color:#ffb882}@media(max-width:640px){body{padding:14px}button{font-size:13px}}
</style>
<small>РОСИНАНТ &nbsp; / &nbsp; 9.3</small>
<h1>Из мастерской на 05</h1>
<p>Сравните вход и люк в двух версиях с одного места. Дальше — кадры первого маршрута по машинной палубе. Виды можно переключать стрелками.</p><nav>'''
for _,title in items:html+='<button>'+title+'</button>'
html+='</nav><label>9.2 слева &nbsp; / &nbsp; 9.3 справа<input aria-label="Граница сравнения" type="range" min="0" max="100" value="50"></label>'
for i,(key,title) in enumerate(items):
 html+='<section hidden>'
 if i<2:html+=f'<img alt="{title} 9.2" src="{image("9.2",key)}">'
 html+=f'<img alt="{title} 9.3" src="{image("9.3",key)}">'
 if i<2:html+='<i></i>'
 html+='</section>'
html+='''<script>
const buttons=[...document.querySelectorAll('button')],frames=document.querySelectorAll('section'),slider=document.querySelector('input')
let current=1
function show(j){
 current=(j+buttons.length)%buttons.length
 buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===current));frames[i].hidden=i!==current})
 slider.parentNode.hidden=current>1
}
slider.oninput=()=>document.body.style.setProperty('--at',slider.value+'%')
buttons.forEach((b,i)=>b.onclick=()=>show(i))
onkeydown=e=>{if(e.target===slider)return;if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)}
show(1)
</script></html>'''
(out/'index.html').write_text(html)
Path('../rocinante-compare-v9.3.html').write_text(html)
