import json,hashlib
from pathlib import Path
records=json.load(open('results/records.json'));index=[]
for r in records:
    body=(json.dumps(r,separators=(',',':'))+'\n').encode();name=f"cases/{r['id']:03}.json"
    Path('website',name).write_bytes(body)
    index.append(dict(id=r['id'],n=r['n'],family=r['family'],file=name,sha256=hashlib.sha256(body).hexdigest(),nominal=r['options'][r['nominal_choice']]['worst'],robust=r['options'][r['robust_choice']]['worst']))
Path('website/index.json').write_text(json.dumps(dict(cases=index,candidates=json.load(open('study/inputs.json'))['candidates'],summary=json.load(open('results/summary.json'))),separators=(',',':'))+'\n')
