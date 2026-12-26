"""Portable two-deck comparison between the workshop and proposed machinery space."""
from pathlib import Path
from PIL import Image
import base64,io,json
folder=Path('views/plan/9.2')
out=Path('dist/compare/9.2')
out.mkdir(exist_ok=True,parents=True)
def image(key):
 im=Image.open(folder/(key+'.png'))
 assert im.size==(1120,700)
 b=io.BytesIO()
 im.save(b,format='WEBP',quality=95,method=4)
 return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
items=[('workshop','04 · Мастерская'),('ladder','05 · Трап')]+[('place'+str(i),r[1]) for i,r in enumerate(json.load(open('src/plan.json'))['stations'])]
html='''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Росинант · План 05</title>
<style>
*{box-sizing:border-box}body{max-width:1180px;margin:auto;background:#0d141a;color:#ecf0f3;font:16px/1.5 system-ui,sans-serif;padding:24px}h1{font-size:clamp(22px,3vw,34px);line-height:1.13}
small{color:#ff985e;letter-spacing:1.2px;font:600 14px monospace}nav{display:flex;flex-wrap:wrap;gap:8px}p{color:#bccdd5;max-width:810px}button,a{color:#bddddf;font:inherit;background:#18272e;border:1px solid #495862;border-radius:8px;padding:7px 12px;cursor:pointer}button[aria-pressed=true]{color:#ffb882;background:#382921;border-color:#ea9059}button:hover{border-color:white}img{margin:18px 0;width:100%;border-radius:8px}a{text-decoration:none;display:inline-block}@media(max-width:640px){body{padding:14px}button{font-size:13px}figure{overflow:auto}img{width:820px;margin-left:-134px}}figure{margin:0}
</style>
<small>РОСИНАНТ &nbsp; / &nbsp; 9.2</small>
<h1>Из мастерской на машинную палубу</h1>
<p>Сравните действующую палубу 04 с проектом отсека под мастерской. Масштаб схем разный. На плане 05 круг обозначает место для осмотра диаметром 75 см. Переключайте виды кнопками или стрелками.</p><nav>'''
for _,title in items:html+='<button>'+title+'</button>'
html+='</nav><figure>'
for key,title in items:html+=f'<img hidden alt="{title}" src="{image(key)}">'
html+='''</figure><a href="./plan.pdf">План с размерами · PDF</a>
<script>
const buttons=[...document.querySelectorAll('button')]
let current=1
function show(j){
 current=(j+buttons.length)%buttons.length
 buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===current));document.images[i].hidden=i!==current})
}
buttons.forEach((b,i)=>b.onclick=()=>show(i))
onkeydown=e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)}
show(1)
</script></html>'''
(out/'index.html').write_text(html)
link='data:application/pdf;base64,'+base64.b64encode((out/'plan.pdf').read_bytes()).decode()
html=html.replace('href="./plan.pdf"','download="rocinante-plan-v9.2.pdf" href="'+link+'"')
(out/'index.html').write_text(html)
Path('../rocinante-compare-v9.2.html').write_text(html)
