import {limits,parseLocation,matchGroup,replay,plan,scorebook} from './engine.mjs'
const $=s=>document.querySelector(s)
const tag=(parent,name,t,c)=>{
 const el=document.createElement(name)
 if(t!=null)el.textContent=t
 if(c)el.className=c
 parent.append(el)
 return el
}
const team={'Sunrisers Hyderabad':'SRH','Punjab Kings':'PBKS','Pune Warriors':'PWI','Royal Challengers Bangalore':'RCB','Royal Challengers Bengaluru':'RCB','Rising Pune Supergiant':'RPS','Rising Pune Supergiants':'RPS','Delhi Daredevils':'DD','Kings XI Punjab':'KXIP','Deccan Chargers':'DCH','Kochi Tuskers Kerala':'KTK'}
const code=v=>team[v]||v.split(' ').map(n=>n[0]).join('')
const yearDate=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'})
const mini=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'2-digit',timeZone:'UTC'})
const pageSize=8
let games=[],state=parseLocation(location.search),page=0,rows=[],log=[],error=''
const msg=t=>$('#notice').textContent=t
function url(){
 const q=new URLSearchParams({need:state.need,left:state.left,year:state.year})
 if(state.match)q.set('match',state.match)
 return '?'+q
}
function write(){history.replaceState(null,'',url())}
function show(g){
 const open=state.match===g.id
 const el=tag($('#matches tbody'),'tr',null,'match'+(open?' open':''))
 const stamp=tag(el,'td')
 tag(stamp,'span',yearDate.format(new Date(g.date)),'wide')
 tag(stamp,'span',mini.format(new Date(g.date)),'thin')
 const b=tag(tag(el,'td'),'button',code(g.bat)+' v '+code(g.bowl))
 b.dataset.id=g.id
 b.setAttribute('aria-expanded',String(open))
 b.setAttribute('aria-label',g.bat+' chasing against '+g.bowl+', '+g.date)
 tag(el,'td',g.need)
 tag(el,'td',g.left)
 tag(el,'td',g.won?'Won':'Lost')
 tag(el,'td',open?'−':'+').setAttribute('aria-hidden','true')
 el.onclick=()=>{
   state.match=open?'':g.id
   write()
   display()
   $('[data-id="'+g.id+'"]').focus({preventScroll:true})
 }
 if(!open)return
 const detail=tag(tag($('#matches tbody'),'tr',null,'showmore'),'td')
 detail.colSpan=6
 tag(detail,'p',g.bat+' chasing '+g.goal+' against '+g.bowl+' · '+(g.goal-g.need)+'/'+(10-g.left)+' after 14 overs')
 const block=tag(detail,'div',null,'rounds')
 const path=replay(g)
 for(let i=0;i<6;i++){
   const cell=tag(block,'div'),o=path[i]
   tag(cell,'small','Ov '+(15+i))
   tag(cell,'strong',o?String(o.runs).padStart(2,'0'):'–')
   if(o){
    tag(cell,'small',o.balls+(o.balls===1?' ball':' balls'))
    tag(cell,'small',o.wkts?o.wkts+' W':'0 W',o.wkts?'wicket':'')
   }
 }
 const final=path.at(-1)
 tag(detail,'p','Runs by over · W = wickets. '+(path.length<6?'Dashes mark unplayed overs. ':'')+
  'Before over '+final.over+', the batting side needed '+final.before+'. They scored '+final.runs+' in that over. '+(g.won?'Target reached.':final.need+' short of the target.'))
}
function display(){
 const pages=Math.ceil(rows.length/pageSize)
 $('#matches tbody').replaceChildren()
 $('#matches').hidden=!rows.length
 $('nav').hidden=!rows.length
 $('#none').hidden=!!rows.length
 $('#none').textContent=error||'Try a different equation or a wider season range.'
 for(const g of rows.slice(page*pageSize,(page+1)*pageSize))show(g)
 $('#page').textContent=(page+1)+' / '+pages
 $('#prev').disabled=!page
 $('#next').disabled=page+1>=pages
}
function paint(restore=false){
 for(const k of ['year','need','left'])$('#'+k).value=state[k]
 const {need,left}=state, g=matchGroup(games,state)
 rows=g.rows
 let at=rows.findIndex(m=>m.id===state.match)
 if(at<0)state.match=''
 page=restore&&at>=0?Math.floor(at/pageSize):0
 const s=$('#stats')
 s.replaceChildren()
 tag(s,'h2',error?'Match data unavailable':!rows.length?'No matches found':g.won+' of '+rows.length+(rows.length===1?' chase won':' chases won'))
 if(rows.length){
   if(rows.length>=20){
     const track=tag(s,'div',null,'track')
     track.setAttribute('aria-hidden','true')
     tag(track,'i').style.width=g.rate*100+'%'
   }
   const key=tag(s,'div',null,'key')
   const win=Math.round(g.rate*1000)/10
   tag(key,'span',g.won+' won'+(rows.length>=20?' · '+win+'%':''))
   tag(key,'span',g.lost+' lost'+(rows.length>=20?' · '+Number((100-win).toFixed(1))+'%':''))
 }
 tag(s,'p',Math.max(1,need-5)+'–'+(need+5)+' runs needed, '+Math.max(1,left-1)+'–'+Math.min(10,left+1)+' wickets in hand.')
 tag(s,'small',error||(!rows.length?'You can still practice the drill.':rows.length<20?'Fewer than 20 matches. Small samples make comparisons unstable.':'Historical results. Players, venue and season vary.'))
 for(const b of document.querySelectorAll('[data-edit]')){
   const [k,str]=b.dataset.edit.split(':'),next=state[k]+Number(str)
   b.disabled=next<limits[k][0]||next>limits[k][1]
 }
 display()
 write()
}
function change(d){
 msg('')
 state={...state,...d,match:''}
 log=[]
 paint()
}
for(const b of document.querySelectorAll('[data-edit]')){
 const [k,str]=b.dataset.edit.split(':')
 b.onclick=()=>change({[k]:state[k]+Number(str)})
}
for(const k of ['need','left']){
 const input=$('#'+k)
 input.onfocus=()=>input.select()
 input.onkeydown=e=>{
  if(e.key==='Enter'){e.preventDefault();input.blur()}
  if(e.key==='Escape'){input.value=state[k];input.blur()}
 }
 input.onchange=()=>{
   const v=Number(input.value),[a,b]=limits[k]
   if(!Number.isInteger(v)||v<a||v>b){
     input.value=state[k]
     msg('Enter a whole number from '+a+' to '+b+'.')
   }else if(v!==state[k])change({[k]:v})
   else input.value=state[k]
 }
}
$('#year').onchange=e=>change({year:Number(e.target.value)})
$('#reset').onclick=()=>change(parseLocation(''))
for(const [s,dx] of [['#prev',-1],['#next',1]])$(s).onclick=()=>{
 page+=dx
 state.match=''
 write()
 display()
 $('#replay').scrollIntoView()
}
$('#share').onclick=async()=>{
 try{
  await navigator.clipboard.writeText(location.href)
  $('#share').lastChild.nodeValue='Copied'
  msg('Scenario link copied. Practice scores stay on this page.')
  setTimeout(()=>{$('#share').lastChild.nodeValue='Copy link'},2350)
 }catch{
  msg('Copy the scenario link below.')
  const box=tag($('#notice'),'input')
  box.setAttribute('aria-label','Scenario link')
  box.readOnly=true
  box.value=location.href
  box.select()
 }
}
function refresh(){
 $('.err').textContent=''
 $('#log tbody').replaceChildren()
 $('#drill-origin').textContent=state.need+' from 36 balls · '+state.left+' wickets in hand. Changing the scenario resets this attempt.'
 const p=plan(state,log)
 $('.current').textContent=p.outcome?p.outcome+(p.need?' · '+p.need+' short of target':''):'Need '+p.need+' from '+(6*p.overs)+' balls · '+p.left+' wickets left. Aim for '+p.next+' this over.'
 for(let i=0;i<log.length;i++){
  const row=tag($('#log tbody'),'tr')
  for(const v of [15+i,log[i].runs,log[i].wickets,plan(state,log.slice(0,i+1)).need])tag(row,'td',v)
 }
 $('#undo').disabled=$('#clear').disabled=!log.length
 $('#record').hidden=!!p.outcome
 $('#record').reset()
 $('#wickets').max=p.left
 if(!p.outcome)$('#runs').focus()
 else $('#undo').focus()
}
$('#record').onsubmit=e=>{
 e.preventDefault()
 const attempt=log.concat([{runs:$('#runs').valueAsNumber,wickets:$('#wickets').valueAsNumber}])
 try{plan(state,attempt);log=attempt;refresh()}catch(err){$('.err').textContent=err.message}
}
$('#practice').onclick=()=>{$('#drill').showModal();refresh()}
$('#close').onclick=()=>$('#drill').close()
$('#undo').onclick=()=>{log.pop();refresh()}
$('#clear').onclick=()=>{log=[];refresh()}
function printSheet(){
 const sheet=$('#paper')
 sheet.replaceChildren()
 tag(sheet,'h1','Last Six · Practice sheet')
 tag(sheet,'p','Player ________________________      Date ________________')
 tag(sheet,'h2',state.need+' runs from 36 balls')
 tag(sheet,'p',state.left+' wickets in hand. Rotate the strike, count legal balls and record each over. Stop on reaching the target, running out of wickets or completing six overs.')
 tag(sheet,'p','The pace column gives an even cumulative target. Fill the other columns with your actual results.')
 const t=tag(sheet,'table'),hr=tag(tag(t,'thead'),'tr')
 for(const v of ['Over','Pace','Scored','Wickets','Still need'])tag(hr,'th',v)
 const body=tag(t,'tbody')
 for(const [i,e] of scorebook(state).entries()){
  const row=tag(body,'tr'),l=log[i]
  for(const v of [e.over,e.total,l?.runs,l?.wickets,l?plan(state,log.slice(0,i+1)).need:''])tag(row,'td',v)
 }
 tag(sheet,'h2','Debrief')
 tag(sheet,'p','Which over changed the chase? What would you try with '+(state.left>2?'two fewer':'two more')+' wickets?')
 tag(sheet,'p','____________________________________________________')
 tag(sheet,'small','Practice drill generated by Last Six. Comparison data from Cricsheet under ODC-By 1.0. cricsheet.org · opendatacommons.org/licenses/by/1-0/')
}
window.addEventListener('beforeprint',printSheet)
$('#print').onclick=()=>{printSheet();window.print()}
try{
 const res=await fetch('./data/finishes.json')
 if(!res.ok)throw Error()
 games=(await res.json()).games
 if(!Array.isArray(games)||games.length!==1128)throw Error()
}catch{
 games=[]
 error='The archive could not load. Reload or use the practice log offline in this tab.'
}
paint(true)
