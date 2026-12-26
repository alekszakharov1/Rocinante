"""Regression for portal clipping on the two sides of the medical bulkhead."""
from pathlib import Path
import json,sys
import numpy as np
from PIL import Image

root=Path('views/fixes')
reference=root/'9.0'
current=root/(sys.argv[1] if len(sys.argv)>1 else '9.0.1')
poses=lambda p: json.loads((p/'poses.json').read_text())
assert len(poses(reference))==10 and poses(reference)==poses(current)

def empty(frame):
    # Inner rectangle stays inside the opening at all four recorded positions.
    rgb=np.asarray(Image.open(frame).convert('RGB'))
    return (rgb[195:408,377:583].max(2)<6).mean()

for name in ['entrance','entrance-move','return','return-move']:
    before,after=(empty(base/(name+'.png')) for base in [reference,current])
    print(f'{name}   {before:.2%} -> {after:.2%} black')
    assert before>.30, 'Reference did not reproduce the bug'
    assert after<.02, 'Missing geometry in the medical doorway'
