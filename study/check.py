import json, math

def threshold(points):
    n=len(points);edges=[]
    for i,(x,y) in enumerate(points):
        edges.extend([(x,i,n),(1-x,i,n+1)])
        for j in range(i):edges.append((math.hypot(x-points[j][0],y-points[j][1])/2,i,j))
    parent=list(range(n+2))
    def root(x):
        while parent[x]!=x:x=parent[x]
        return x
    for value,u,v in sorted(edges):
        parent[root(u)]=root(v)
        if root(n)==root(n+1):return value

inputs=json.load(open('study/inputs.json'));records=json.load(open('results/records.json'));checks=0
for case,r in zip(inputs['cases'],records,strict=True):
    assert r['points']==case['points']
    for points,e in [(case['points'],r['base'])]+[(case['points']+[c],e) for c,e in zip(inputs['candidates'],r['options'],strict=True)]:
        assert abs(threshold(points)-e['nominal'])<1e-12;checks+=1
        assert len(e['outages'])==len(points)
        for i,saved in enumerate(e['outages']):
            assert abs(threshold(points[:i]+points[i+1:])-saved)<1e-12;checks+=1
    assert r['nominal_choice']==min(range(16),key=lambda i:(r['options'][i]['nominal'],i))
    assert r['robust_choice']==min(range(16),key=lambda i:(max(r['options'][i]['outages']),i))
print(json.dumps(dict(independent_threshold_checks=checks,cases=len(records),passed=True)))
