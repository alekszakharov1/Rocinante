set -eu
node tools/finishes.js
node tools/model.js
python tools/passages.py
python tools/index_mesh.py
g++ -O3 -ffast-math -fopenmp tools/lighting.cpp -l:libembree4.so.4 -o /tmp/ship-light
OMP_NUM_THREADS=2 /tmp/ship-light "${SAMPLES:-40}"
python - <<'PY'
from PIL import Image
Image.frombytes('RGB',(512,3072),open('/tmp/probes.rgb','rb').read()).save('public/probes.png')
data=open('/tmp/ship.rgb','rb').read()
Image.frombytes("RGBA",(2096,len(data)//8384),data).save("public/light.png")
PY
