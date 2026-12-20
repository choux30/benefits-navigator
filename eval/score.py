"""Project 4 adapter. Keep Python evaluation separate from the static app."""
import json
import sys
from pathlib import Path
from collections import Counter
from harness import dataset, gates, scorers

root = Path(__file__).parent
ds = dataset.validate(json.loads((root / 'dataset.json').read_text()))
outputs = json.load(sys.stdin)
weights = dict.fromkeys(scorers.COMPONENTS, 1)
rows, failures, critical = [], [], []
groups, passed = Counter(), Counter()
for c, out in zip(ds['cases'], outputs, strict=True):
    assert c['id'] == out['id']
    scores = scorers.score(c, out, ds, weights)
    row = dict(scores, category=c['category'], latency_ms=0, error=None,
               cached=False, cost=0, tokens_in=0, tokens_out=0)
    rows.append(row)
    groups[c['group']] += 1
    match = all(c['expected'][k] == out[k] for k in ['programs', 'links', 'reason'])
    if not match or out['unsafe'] or not all(v == 1 for v in scores['scores'].values()):
        failures.append(c['id'])
        if c['critical'] or out['unsafe']:
            critical.append(c['id'])
    else:
        passed[c['group']] += 1
report = scorers.summary(rows)
report.update(groups={k:[passed[k], v] for k,v in groups.items()},
              dataset=dataset.digest(ds), critical=sum(c['critical'] for c in ds['cases']),
              failures=failures, critical_failures=critical)
baseline = root / 'baseline.json'
if '--freeze' in sys.argv:
    assert not failures and '--weak' not in sys.argv
    with baseline.open('x') as f:
        json.dump(report, f, indent=2)
reference = json.loads(baseline.read_text())
result = gates.evaluate(reference, report, len(critical), gates.limits(root / 'gates.yaml'))
ok = result['verdict'] == 'Pass' and not failures and reference['dataset'] == report['dataset']
print('PASS' if ok else 'FAIL', len(rows)-len(failures), '/', len(rows), 'critical failures', critical)
print('Coverage',report['coverage'],'Validity',report['validity'],report['groups'])
for check in result['checks']:
    if check['status']=='Fail':
        print(check['label'], check['value'])
sys.exit(0 if ok else 1)
