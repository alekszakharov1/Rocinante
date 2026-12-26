"""Flag enclosed spaces large enough to stand in but cut off from the ladder."""
import json
from scipy.ndimage import label, distance_transform_edt, find_objects
import numpy as np
import passages as ship

ship.data=json.loads((ship.root/'manifest.json').read_text())
for deck,name in enumerate(['03','04','02','05']):
    regions,_=label(distance_transform_edt(ship.projection(ship.root,deck))>=ship.radius*ship.scale)
    landing=regions[280,544] if deck==3 else regions[744,705]
    counts=np.bincount(regions.ravel())
    print(name,'accessible',counts[landing]/1e4)
    for k,(rows,cols) in enumerate(find_objects(regions),1):
        if k==landing or counts[k]<100 or not rows.start or not cols.start:continue
        print('  isolated',counts[k]/1e4,'m²',[(i-540)/100 for i in [cols.start,cols.stop]],[(i-950)/100 for i in [rows.start,rows.stop]])
