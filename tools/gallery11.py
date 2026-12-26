"""Generate a standalone comparison from matched poses, including the release."""
from pathlib import Path
from PIL import Image
import io,base64,json
root=Path('views/materials')
target=Path('public/compare/11.0')
target.mkdir(parents=True,exist_ok=True)
shots=[]
for key,title,caption in [
 ('bay','Панель 04-B','Утопленный светильник подсвечивает изгибы труб. На крышке видна канавка уплотнения.'),
 ('locker','Трюм','У предупреждения появилась контрастная подложка и обозначение участка.'),
 ('table','Камбуз','Короткие тени у подставки и салфетки дополняют свет подвеса.'),
 ('amos','Каюта Амоса','Слева от экрана закреплены два измерительных щупа.'),
 ('alex','Каюта Алекса','Под прижимом справа от экрана хранятся полётные карточки.'),
 ('owners','Общая каюта','На доске между двумя снимками появилась открытка с видом сада.'),
 ('ward','Медотсек','Контрольный вид при холодном освещении.'),
 ('plant','Машинная палуба','Контрольный вид технического отсека.')]:
 def encode(version):
  out=io.BytesIO()
  with Image.open(root/version/(key+'.png')) as im: im.convert('RGB').save(out,'WEBP',quality=91,method=5)
  return 'data:image/webp;base64,'+base64.b64encode(out.getvalue()).decode()
 shots.append([title,caption,encode('10.11'),encode('11.0')])
(target/'index.html').write_text('''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Росинант · 11.0</title>
<style>
*{box-sizing:border-box}body{background:#10161b;color:#ebeee9;font:16px/1.5 system-ui;margin:4vh auto;width:min(1100px,94vw)}header{display:flex;justify-content:space-between;align-items:center;color:#ff9458;letter-spacing:2px;font:bold 14px monospace}a{color:#afdcd8;letter-spacing:0}nav{display:flex;gap:6px;flex-wrap:wrap;margin:18px 0}button{background:#202b34;color:inherit;padding:9px 13px;border:1px solid #37454f;border-radius:6px;cursor:pointer}button[aria-pressed=true]{background:#ff935c;color:#111;font-weight:bold}figure{position:relative;margin:0;aspect-ratio:11/6;--split:50%;overflow:hidden}img,input{position:absolute;inset:0;width:100%;height:100%;margin:0}#old{clip-path:inset(0 calc(100% - var(--split)) 0 0)}input{opacity:0;cursor:ew-resize}figure:focus-within{outline:2px solid #ff935c}b{position:absolute;top:10px;padding:4px 12px;background:#10161bdd;border-radius:4px;pointer-events:none}i{position:absolute;left:var(--split);background:white;width:2px;height:100%;pointer-events:none}i:after{content:'↔';position:absolute;top:45%;left:-17px;border-radius:50%;background:white;color:black;width:36px;text-align:center;line-height:36px}p{color:#c3d5da}small{color:#a7babf}</style>
<header>РОСИНАНТ / 11.0 <a href="../../">В тур</a></header><nav></nav>
<figure><img id="fresh" alt="Версия 11.0"><img id="old" alt="Версия 10.11"><i></i><b style="left:10px">10.11</b><b style="right:10px">11.0</b><input type="range" aria-label="Доля исходного кадра"></figure>
<p></p><small>Двигайте разделитель мышью или стрелками. Личные вещи и маркировка — авторские детали реконструкции.</small>
<script>const shots='''+json.dumps(shots,ensure_ascii=False)+''';
const q=s=>document.querySelector(s)
q('input').oninput=e=>q('figure').style.setProperty('--split',e.target.value+'%')
for(const [title,caption,before,after] of shots){
 const button=document.createElement('button')
 button.textContent=title
 button.onclick=()=>{
  q('#old').src=before
  q('#fresh').src=after
  q('p').textContent=caption
  document.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
 }
 q('nav').append(button)
}
q('button').click()</script></html>''')
