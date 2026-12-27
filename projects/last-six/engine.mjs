const number=(v,lo,hi,def)=>Number.isInteger(v)&&v>=lo&&v<=hi?v:def
export const limits={need:[1,150],left:[1,10]}
export function parseLocation(search){
 const q=new URLSearchParams(search)
 const year=Number(q.get('year'))
 return {need:number(+q.get('need'),1,150,60),left:number(+q.get('left'),1,10,6),year:[2008,2016,2022].includes(year)?year:2008,match:/^\d{5,9}$/.test(q.get('match'))?q.get('match'):''}
}
export function matchGroup(games,{need,left,year}){
 const rows=games.filter(m=>+m.date.slice(0,4)>=year&&Math.abs(m.need-need)<=5&&Math.abs(m.left-left)<=1)
 const won=rows.filter(m=>m.won).length
 return {rows,won,lost:rows.length-won,rate:rows.length?won/rows.length:null}
}
export function replay(game){
 let {left,need}=game
 return game.overs.map(([runs,wkts,balls],i)=>{
   const before=need
   left-=wkts
   need=Math.max(0,need-runs)
   return {over:15+i,runs,wkts,left,balls,need,before}
 })
}
export function plan({need,left},log=[]){
 if(!Number.isInteger(need)||need<1||!Number.isInteger(left)||left<1)throw Error('Check starting equation')
 let overs=6
 for(const delivery of log){
  if(!overs||!left||!need)throw Error('This chase has finished.')
  const {runs,wickets}=delivery
  if(!Number.isInteger(runs)||runs<0||runs>99)throw Error('Enter 0 to 99 runs.')
  if(!Number.isInteger(wickets)||wickets<0||wickets>left)throw Error('Check wickets in hand.')
  if(wickets===left&&runs>=need)throw Error('The chase ends at the target or the last wicket. Record only one finish.')
  overs--; left-=wickets; need=Math.max(0,need-runs)
 }
 const outcome=!need?'Target reached':!left?'All out':!overs?'Overs complete':''
 const next=outcome?0:Math.ceil(need/overs)
 return {need,left,overs,outcome,next}
}
export function scorebook(input){
 const checkpoints=[]
 for(let i=1;i<=6;i++){
  const target=Math.ceil(input.need*i/6)
  checkpoints.push({over:i+14,total:target,remain:input.need-target})
 }
 return checkpoints
}
