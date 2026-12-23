import json,re
d=json.load(open('/mnt/project-files/shizi-game/plan/curriculum.json'))
O,C,U,V,P=d['order'],d['characters'],d['units'],d['chapters'],d['policy']
han=lambda s:[c for c in s if '\u4e00'<=c<='\u9fff']
print('units10',all(len(u['chars'])==10 for u in U),'uniq',len(set(O)),'order==units',''.join(u['chars'] for u in U)==O)
main=O[:800]
for k in('basic','write','top500'):print(k,sum(1 for c in O if C[c][k]),'main',sum(1 for c in main if C[c][k]))
from collections import Counter
print('source',Counter(d['sourceNames'][C[c]['source']] for c in O))
chap={u['id']:u['chapter'] for u in U}
def allowed(n):
    ch=chap[n]
    if ch<=8:return set(O[:n*10])
    first=V[ch-1]['first'];return set(main)|set(O[(first-1)*10:n*10])
bad=[]
for u in U:
    A=allowed(u['id'])
    for k in['practice','transfer']+['extra']:
        for t in ([u[k]] if isinstance(u[k],str) else u[k]):
            m=[c for c in han(t) if c not in A]
            if m:bad.append((u['id'],k,t,m))
    t=u['practice']+''.join(u['extra']);mm=[c for c in u['chars'] if c not in t]
    if mm:bad.append((u['id'],'uncovered',mm))
    pr=set(c for c in han(u['practice']+''.join(u['extra'])+u['transfer']) if c not in u['chars'])
    if set(u['prerequisites'])!=pr: bad.append((u['id'],'prereq differs',sorted(pr^set(u['prerequisites']))))
    if set(u['transferTargets'])!=set(c for c in han(u['transfer']) if c in u['chars']) : bad.append((u['id'],'targets',u['transferTargets'],u['transfer']))
for b in V:
    m=[c for c in han(b['story']['title']+b['story']['text']) if c not in allowed(b['last'])]
    if m:bad.append(('story',b['id'],m))
print(len(bad));[print(b) for b in bad[:40]]
# polyphonic: in-unit anchor word reading vs reading in unit sentence
try:
    from pypinyin import pinyin,Style
except Exception as e: print(e)
print(sum(len(u['extra']) for u in U),'extra')
print(d['simulations'][:3]);print({k:sorted(set(s[k] for s in d['simulations'])) for k in('week','mistake','items')})
