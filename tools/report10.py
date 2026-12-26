"""Reproduce the offline and hosted report from the saved test captures."""
from pathlib import Path
from statistics import mean
from PIL import Image
import io,base64,json,re,shutil

def load(key):
 return json.loads(Path('benchmarks',key+'.json').read_text())
def photo(m):
 base,key=m.groups()
 img=Image.open(Path('views',base,'10.0',key+'.png')).convert('RGB')
 assert img.size==(1120,700)
 buf=io.BytesIO()
 img.save(buf,format="WEBP",quality=89)
 return 'data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
def fmt(x):
 return f'{x:,.0f}'.replace(',',' ')
html=Path('tools/report10.html').read_text()
sources=re.findall(r'\((https://www.litres.ru/book/[^)]+)\)',Path('README.md').read_text())
assert len(sources)>=3
for i,url in enumerate(sources[:3]):html=html.replace('@book'+str(i),url)
html=re.sub(r'@(lighting|machinery|freight)/(\w+)',photo,html)
frames=load('visibility-10.0')
assert len(frames)==180 and all(not row['black'] for row in frames)
small=load('single-10.0')
assert len(small)==72 and all(not row['black'] for row in small)
def bench(name):
 rows=load(name)
 return tuple(fmt(mean(r[k] for r in rows)) for k in ('tri','calls','ms'))
for key,name in [('baseline','free-9.2'),('plant','free-9.3'),('release','free-10.0'),('deck','plant-10.0')]:
 tri,calls,ms=bench(name)
 html=html.replace('@'+key+'row',f'<td>{tri}</td><td>{calls}</td><td>{ms}</td>')
html=html.replace('@exceptions',str(sum(r['largest']>8 or r['count']>42 for r in frames)))
assert not re.search(r'@(book|lighting|machinery|freight|exceptions|release|plant|deck|baseline)',html)
folder=Path('dist/compare/10.0');folder.mkdir(exist_ok=True,parents=True)
shutil.copyfile('../rocinante-plan-v10.0.pdf',folder/'plan.pdf')
out=Path('../rocinante-report-v10.0.html')
out.write_text(html)
shutil.copyfile(out,folder/'report.html')
