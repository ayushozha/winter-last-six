"""Build a small ODC-By dataset from the Cricsheet IPL JSON archive."""
from pathlib import Path
from zipfile import ZipFile
from collections import Counter
import json, sys, hashlib
url='https://cricsheet.org/downloads/ipl_json.zip'
license_url='https://opendatacommons.org/licenses/by/1-0/'
root=Path(__file__).parent
def parse(m):
    game=m['info']
    date=game['dates'][0]
    if not '2008'<=date[:4]<='2026':return 'outside'
    innings=m['innings']
    result=game['outcome']
    if 'winner' not in result:return 'tie or no result'
    if result.get('method'):return 'adjusted'
    first,chase=innings
    target=chase['target']
    if target.get('overs')!=20 or game['overs']!=20 or game['balls_per_over']!=6:return 'nonstandard'
    if any('penalty_runs' in inn for inn in innings):return 'penalty'
    if sum(d['runs']['total'] for o in first['overs'] for d in o['deliveries'])+1!=target['runs']:
        return 'revised target'
    if len(chase['overs'])<15:return 'finished early'
    overs=[]
    for i,o in enumerate(chase['overs']):
        assert o['over']==i
        runs=wkts=valid=0
        for d in o['deliveries']:
            runs+=d['runs']['total']
            wkts+=sum(w['kind']!='retired hurt' for w in d.get('wickets',[]))
            if not {'noballs','wides'}.intersection(d.get('extras',{})):valid+=1
        overs.append([runs,wkts,valid])
    if any(o[2]!=6 for o in overs[:-1]) or overs[-1][2]>6:return 'ball count'
    score=sum(o[0] for o in overs[:14])
    home=chase['team']
    won=home==result['winner']
    final=sum(o[0] for o in overs)
    assert (final>=target['runs'])==won,(date,final,won)
    if not won and final==target['runs']-1:return 'tie'
    wickets=10-sum(o[1] for o in overs[:14])
    needed=target['runs']-score
    assert 1<=wickets<=10 and needed>=1
    return dict(date=date,bat=home,bowl=first['team'],goal=target['runs'],need=needed,left=wickets,won=won,overs=overs[14:])
def run(path):
    b=Path(path)
    included=[]
    skipped=Counter()
    with ZipFile(b) as z:
        for key in sorted(z.namelist()):
            if not key.endswith('.json'):continue
            d=parse(json.loads(z.read(key)))
            if isinstance(d,str):skipped[d]+=1
            else:included.append(dict(id=key[:-5],**d))
    included.sort(key=lambda m:(m['date'],m['id']),reverse=True)
    data=dict(source='Cricsheet IPL match data',sourceUrl=url,license='ODC-By 1.0',licenseUrl=license_url,
      attribution='Contains information from Cricsheet, available under the ODC Attribution License.',
      edits='Selected 14-over chases and aggregated each subsequent over. No player identifiers.',
      archive_sha256=hashlib.sha256(b.read_bytes()).hexdigest(),excluded=skipped,games=included)
    dest=root/'data'
    dest.mkdir(exist_ok=True)
    (dest/'finishes.json').write_text(json.dumps(data,separators=(',',':'))+'\n',encoding='utf-8')
    print(len(included),skipped,Counter(i['date'][0:4] for i in included))
    def check(r,w,yr='2008'):
        pool=[g for g in included if abs(g['need']-r)<=5 and abs(g['left']-w)<=1 and g['date'][:4]>=yr]
        print(r,w,yr,'from',len(pool),'wins',sum(g['won'] for g in pool),pool[:1])
    for r,w in [(60,6),(60,4),(60,8),(54,6),(72,6),(66,6),(60,3)]:
        check(r,w)
    check(60,6,'2022')
if __name__=='__main__':run(sys.argv[1])
