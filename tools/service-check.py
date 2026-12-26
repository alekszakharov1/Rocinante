"""Measure exposed runs, excluding the lights, framing and grab handles."""
from pathlib import Path
import json
from PIL import Image, ImageStat

root=Path('views/service')
old,new=root/'10.0',root/'10.0.1'
assert json.loads((old/'poses.json').read_text())==json.loads((new/'poses.json').read_text())
def stats(folder,view,box):
    with Image.open(folder/(view+'.png')) as im:
        assert im.size==(960,486)
        patch=im.crop(box).convert('L')
        return [round(ImageStat.Stat(patch).mean[0],2),round(sum(patch.histogram()[:16])*100/(patch.width*patch.height),2)]
for view,box in {
    'hold':(305,95,765,424),'ladder':(285,150,487,413),
    'bay':(482,138,593,338),'workshop':(417,143,522,362),
    'port':(351,76,464,432),'starboard':(500,76,612,432),
    'lock':(98,159,221,406),'pantry':(210,160,675,305),
    'table':(0,0,960,486)
}.items():
    before,after=(stats(d,view,box) for d in (old,new))
    print(view,box,'mean luma, % below 16',before,'->',after)
    if view=='table':
        assert abs(after[0]-before[0])<5
    elif view=='pantry':
        assert after[0]>before[0]
    else:
        assert after[0]>35 and after[0]-before[0]>20 and after[1]<25,view
