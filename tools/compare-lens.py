from pathlib import Path
from base64 import b64encode
out=Path('dist/compare/10.7')
out.mkdir(exist_ok=True,parents=True)
html="""<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Росинант · Осмотр деталей</title>
<style>
*{box-sizing:border-box}body{margin:5vh auto;padding:0 4vw;max-width:1640px;background:#0d141a;color:#ecf0f3;font:16px/1.5 system-ui}
small,b{font:600 14px monospace;letter-spacing:.07em;color:#ff995c}h1{font-size:clamp(28px,4vw,48px);margin:8px 0}p{color:#c1d1d8;max-width:66ch}h2{font-size:20px;margin:32px 0 12px}
section{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}figure{position:relative;margin:0}img{display:block;width:100%;border:1px solid #394651;border-radius:10px}b{position:absolute;top:8px;left:8px;padding:4px 9px;background:#10171e;border-radius:6px}
@media(max-width:850px){section{grid-template-columns:1fr}}
</style>
<small>РОСИНАНТ &nbsp; / &nbsp; 10.7</small><h1>Осмотр деталей</h1>
<p>Оба кадра каждой пары сняты с одной точки. Нажмите Z в туре, чтобы приблизить изображение втрое. Колесо мыши даёт увеличение до 4×.</p>"""
for room,title in [('panel','03-A · Привод люка'),('galley','03 · Из камбуза к трапу')]:
 html+=f'<h2>{title}</h2><section>'
 for n in (1,3):
  pic=b64encode(Path(f'views/lens/{room}{n}.jpg').read_bytes()).decode()
  html+=f'<figure><img alt="{title}, {n}×" src="data:image/jpeg;base64,{pic}"><b>{n}×</b></figure>'
 html+='</section>'
 if room=='panel':html+='<p>На левой шкале 24 В, на правой 0 А. В этой реконструкции питание подано, а двигатель привода остановлен.</p>'
for p in (out/'index.html',Path('../rocinante-compare-v10.7.html')):p.write_text(html+'</html>')
