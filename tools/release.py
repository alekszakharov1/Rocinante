"""Rebuild comparison pages after Vite. Compact exports ship old pages intact."""
import subprocess,sys
from pathlib import Path
assert Path('dist/index.html').is_file()

def script(name,*args):
    subprocess.run([sys.executable,'tools/'+name+'.py',*args],check=True)

if Path('public/compare/10.0.1/index.html').exists():
    # The source archive includes prebuilt older galleries instead of duplicate
    # sets of raw captures. Vite has already copied them from public.
    for p in Path('public/compare').rglob('*'):
        if p.is_file():
            assert (Path('dist')/p.relative_to('public')).read_bytes()==p.read_bytes(),p
else:
    for args in (['--previous'],[],['--hold']):
        script('compare8',*args)
    for version in ['8.3','8.4','8.5','9.0','9.0.1','9.1.1','9.1.2','9.1.3','9.1.4','10.0','10.0.1']:
        script('compare8','--stage',version)
    for name in ('plant-pdf','compare-plan','compare-plant','standard10','report10'):
        script(name)
for stage in ['10.1','10.1.1','10.2','10.3','10.4','10.5']:
    if not Path('public/compare',stage,'index.html').exists():
        script('compare8','--stage',stage)
if not Path('public/compare/10.6/index.html').exists():script('compare8','--stage','10.6')
if not Path('public/compare/10.7/index.html').exists():script('compare-lens')
if not Path('public/compare/10.8/index.html').exists():script('compare8','--stage','10.8')
script('compare8','--stage','10.9')
script('standalone','rocinante-v11.3.html')
