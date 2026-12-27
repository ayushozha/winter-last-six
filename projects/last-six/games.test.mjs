import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {replay,matchGroup,parseLocation,plan,scorebook} from './engine.mjs'
const {games,excluded}=JSON.parse(readFileSync(new URL('data/finishes.json',import.meta.url)))
const def=parseLocation('')
test('all match endings agree with recorded results',()=>{
 assert.equal(new Set(games.map(g=>g.id)).size,1128)
 assert.equal(games.length+Object.values(excluded).reduce((a,b)=>a+b,0),1243)
 for(const g of games){
  const overs=replay(g)
  assert.ok(g.left>=1&&g.left<=10&&g.need>=1)
  assert.ok(overs.length>=1&&overs.length<=6)
  assert.ok(overs.every(o=>o.left>=0&&o.balls<=6&&o.before>0))
  assert.equal(overs.at(-1).need===0,g.won,g.id)
  assert.ok(overs.slice(0,-1).every(o=>o.balls===6&&o.left>0))
 }
})
test('historical counts and replay support the narrated example',()=>{
 const a=matchGroup(games,def),b=matchGroup(games,{...def,left:4})
 assert.deepEqual([a.won,a.lost,b.won,b.lost],[69,62,10,34])
 assert.equal(a.rows[0].id,'1529297')
 const path=replay(a.rows[0])
 assert.equal(path[1].wkts,2)
 assert.equal(path.at(-1).before,15)
 assert.equal(path.at(-1).runs,15)
 assert.equal(matchGroup(games,{...def,year:2022}).rows.length,36)
})
test('all 1500 practice equations use a six-over monotone pace',()=>{
 for(let need=1;need<=150;need++)for(let left=1;left<=10;left++){
  const s={need,left,year:2008},p=scorebook(s)
  assert.equal(p.at(-1).total,need)
  assert.equal(p[0].total,plan(s).next)
  assert.ok(p.every((v,i)=>v.total>=need*(i+1)/6&&v.total<need*(i+1)/6+1))
  const {rows,won,rate}=matchGroup(games,s)
  assert.equal(won,rows.filter(g=>g.won).length)
  assert.ok(rows.every(g=>Math.abs(g.need-need)<=5&&Math.abs(g.left-left)<=1))
  if(!rows.length)assert.equal(rate,null)
 }
})
test('guards input bounds, blanks and shared replay IDs',()=>{
 assert.deepEqual(parseLocation('?need=-42&left=33&year=2047&match=no'),def)
 assert.deepEqual(parseLocation('?need=1&left=2&year=2016&match=1529297'),{need:1,left:2,year:2016,match:'1529297'})
 assert.equal(matchGroup(games,{...def,need:150,left:10}).rate,null)
})
test('attempts stop on wicket, winning stroke or end of overs',()=>{
 const w={runs:10,wickets:1},dot={runs:0,wickets:0}
 assert.equal(plan(def,[{runs:62,wickets:2}]).outcome,'Target reached')
 assert.equal(plan(def,[{runs:1,wickets:6}]).outcome,'All out')
 assert.equal(plan(def,[w,w,w,dot,w,w]).outcome,'Overs complete')
 for(const v of [{runs:-1,wickets:0},{runs:3,wickets:7},{runs:60,wickets:6},{runs:7.5,wickets:0}])assert.throws(()=>plan(def,[v]))
 assert.throws(()=>plan(def,Array(7).fill(dot)))
})
