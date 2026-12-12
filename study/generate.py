import json, random
from pathlib import Path
cases=[]
for n in (6,10,14):
    for family in (0,1):
        for replicate in range(8):
            seed=10000*n+100*family+replicate
            rng=random.Random(seed)
            points=[]
            for i in range(n):
                if family==0:
                    p=[rng.uniform(.03,.97),rng.uniform(.03,.97)]
                else:
                    cx=.25 if i<n//2 else .75
                    p=[min(.97,max(.03,rng.gauss(cx,.10))),min(.97,max(.03,rng.gauss(.5,.18)))]
                points.append(p)
            cases.append(dict(id=len(cases)+1,n=n,family=['uniform','two-cluster'][family],seed=seed,points=points))
Path('study/inputs.json').write_text(json.dumps(dict(cases=cases,candidates=[[x/5,y/5] for x in range(1,5) for y in range(1,5)]),indent=2)+'\n')
