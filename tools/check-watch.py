from pathlib import Path
from PIL import Image,ImageStat
import json
root=Path('views/watch/10.2')
poses=json.loads((root/'poses.json').read_text())
assert poses==json.loads((root.parent/'10.1.1/poses.json').read_text())
def mean(k):
    with Image.open(root/(k+'.png')) as im:
        return round(ImageStat.Stat(im.convert('L')).mean[0],1)
for k in poses:
    day,night=mean(k),mean(k+'-night')
    duty=mean(k+'-duty') if (root/(k+'-duty.png')).exists() else None
    print(k,day,duty,night)
    assert 15<night<day
    if duty:assert night<duty<day
