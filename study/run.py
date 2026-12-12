import json, math, heapq
from pathlib import Path

def radius(points):
    n=len(points);dist=[float('inf')]*(n+2);dist[n]=0;queue=[(0,n)]
    while queue:
        value,u=heapq.heappop(queue)
        if value!=dist[u]:continue
        if u==n+1:return value
        for v in range(n+2):
            if u==v or (u>=n and v>=n):continue
            if u==n:w=points[v][0]
            elif u==n+1:w=1-points[v][0]
            elif v==n:w=points[u][0]
            elif v==n+1:w=1-points[u][0]
            else:w=math.dist(points[u],points[v])/2
            candidate=max(value,w)
            if candidate<dist[v]:dist[v]=candidate;heapq.heappush(queue,(candidate,v))

def evaluate(points):
    return dict(nominal=radius(points),outages=[radius(points[:i]+points[i+1:]) for i in range(len(points))])

def main():
    inputs=json.load(open('study/inputs.json'));records=[]
    for case in inputs['cases']:
        base=evaluate(case['points']);options=[]
        for candidate in inputs['candidates']:
            e=evaluate(case['points']+[candidate]);e['worst']=max(e['outages']);options.append(e)
        nominal=min(range(16),key=lambda i:(options[i]['nominal'],i))
        robust=min(range(16),key=lambda i:(options[i]['worst'],i))
        records.append(dict(**case,base=base,options=options,nominal_choice=nominal,robust_choice=robust))
    differences=[r['options'][r['robust_choice']]['worst']-r['options'][r['nominal_choice']]['worst'] for r in records]
    summary=dict(cases=len(records),wins=sum(d < -1e-12 for d in differences),ties=sum(abs(d)<=1e-12 for d in differences),losses=sum(d>1e-12 for d in differences),mean_radius_change=sum(differences)/len(differences),largest_reduction=-min(differences),normal_operation_regressions=sum(r['options'][r['robust_choice']]['nominal']>r['options'][r['nominal_choice']]['nominal']+1e-12 for r in records),interpretation='Finite objective optimization; no held-out or field-performance claim.')
    Path('results/records.json').write_text(json.dumps(records,indent=2)+'\n');Path('results/summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print(json.dumps(summary,indent=2))
if __name__=='__main__':main()
