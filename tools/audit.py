"""Measure continuous clearance on the same cm grid as the player."""
import json
from pathlib import Path
import numpy as np
from scipy.ndimage import distance_transform_edt, label
import passages as ship

data=ship.data=json.loads((ship.root/'manifest.json').read_text())
targets=[
 [('Камбуз',1.65,2.38),('Койки',-2.21,-.91),('Каюта',.58,-7.8),('Изголовье слева',-2.53,-6.76),('Изголовье справа',-2.53,-8.70),('Гальюн',2.1,-6.8),('Бельевой шкаф',-2.53,-5.91),('Панель 03-A',1.65,-4.90)],
 [('Трюм',1.25,1.58),('Мастерская',0,-7.16),('Шкафы EVA',-1.84,4.07),('Шлюз',1.25,5.25),('Панель 04-A',1.65,-4.90),('Панель 04-B',1.74,1.73)],
 [('Медотсек',-.24,-8.12),('Медсклад',-2.65,-1.31),('Смотровая',2,-.31),('Каюта Амоса',-1.51,2.5),('Каюта Алекса',1.51,2.5),('Запасные койки',0,5.5),('Прачечная',4.35,-3.51),('Гальюн',4.62,-5.49),('Душ',4.62,-8.18)]
]
targets[1].append(('Трап на 05',.04,-6.705))
targets[2].append(('У кресла',3.7,-1.05))
targets.append([(item[1],*item[-2:]) for item in json.loads(Path('src/plan.json').read_text())['stations']])
def pixel(x,z):
    return round(z*100)+950,round(x*100)+540

report={}
for k,deck in enumerate(['03','04','02','05']):
    field=ship.projection(ship.root,k)
    dist=distance_transform_edt(field)
    ladder=pixel(.04,-6.705) if k==3 else pixel(1.65,-2.06)
    stops=targets[k] if k==3 else targets[k]+[('Лифт',.5,-1.11)]
    points=[pixel(x,z) for _,x,z in stops]
    def widths(start,ends):
        out=[0]*len(ends)
        for r in [23.6,*range(24,81)]:
            if dist[start]<r:break
            regions,_=label(dist>=r)
            near=regions[start]
            for i,end in enumerate(ends):
                if regions[end]==near:out[i]=r*2
        return out
    result=dict(zip([a for a,_,_ in stops],widths(ladder,points)))
    if k==1:
        # Swept footprint 1.20 x 0.90 m including handles along a straight run.
        # This checks unloading into the clear aisle, not a turn into the lift.
        i,j=pixel(.65,-1.56)
        m,n=pixel(1.85,5.70)
        obstacles=np.argwhere(field[i:m+1,j:n+1]==0)
        assert not len(obstacles),obstacles[:3]+[i,j]
        result['Шлюз → лифт']=widths(pixel(1.25,5.25),[points[-1]])[0]
    print(deck,result,flush=True)
    report[deck]=result
assert all(min(v.values())>=47.2 for v in report.values())
assert report['04']['Шлюз → лифт']>=60
Path('benchmarks/clearance.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
