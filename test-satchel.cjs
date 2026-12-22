// Run from the repository root. No browser state or network access is used.
const fs=require('node:fs'),assert=require('node:assert/strict')
const nodes={},document={getElementById:id=>nodes[id]??={dataset:{},remove(){},insertAdjacentHTML(){},showModal(){},close(){}}}
const localStorage={getItem(){return this.value},setItem(k,v){this.value=v}}
const confirm=()=>true
const app=['engine','guild','game','satchel'].map(x=>fs.readFileSync('dist/'+x+'.js','utf8')).join('\n')
eval(app.replace('return {open,gloss,start,go,reset,set,slide','return {defaults,compute,judge,split,open,gloss,start,go,reset,set,slide')+'\n;('+checks.toString()+')()')
function checks(){
 const {compute,judge,defaults,split}=Satchel
 const wolf={...defaults(0),meta:true,clean:true,mode:2,k:5}
 assert(!compute(wolf).hits.some(r=>r.i===1))
 const vector={...wolf,method:1}
 assert(compute(vector).hits.some(r=>r.i===1))
 const unranked=compute(vector).hits
 const ranked=compute({...vector,rerank:true}).hits
 assert.deepEqual(unranked.map(r=>r.id).sort(),ranked.map(r=>r.id).sort())
 assert.equal(ranked[0].i,1)
 assert.equal(judge(0,{...vector,packed:unranked.filter(r=>r.i<2).map(x=>x.id)}).answer,'화염 마법')
 assert(!compute({...vector,filter:1024,meta:false}).hits.length)
 assert(!compute({...vector,min:100}).hits.length)
 assert.equal(judge(0,{...vector,mode:1,size:8}).fail[0],1)
 assert(split({...wolf,mode:1,size:20,over:10},1).length>split({...wolf,mode:1,size:20},1).length)
 assert.equal(split({...wolf,mode:3},1).length,1)
 assert.equal(judge(1,defaults(1)).fail[0],0)
 const harbors={...defaults(1),clean:true,table:true,meta:true,cuts:{3:[38]},packed:['3-0','3-1']}
 assert.equal(judge(1,harbors).budget.used,146)
 assert.equal(judge(1,harbors).answer,'동항 86% − 서항 71% = 15%p')
 assert.equal(judge(1,{...harbors,packed:['3-0']}).fail[0],4)
 assert.equal(judge(1,{...harbors,k:1}).fail[0],3)
 assert.match(judge(1,{...harbors,packed:[...harbors.packed,'4-0']}).answer,/초과/)
 state={...freshState(),done:[0,1],hall:1,royal:{won:true},chainDone:[0,1]}
 Satchel.open()
 for(let j=0;j<3;j++){
  Satchel.start(j)
  Satchel.set('meta',true)
  Satchel.set('clean',true)
  Satchel.set('table',true)
  Satchel.go(1)
  Satchel.cut(3);Satchel.cut(3)
  Satchel.set('mode',j===1?4:2)
  Satchel.go(2);Satchel.set('method',j===0?1:2)
  Satchel.go(3);Satchel.set('filter',1024)
  Satchel.go(4);Satchel.deliver()
  assert(!state.satchel.best[j])
  Satchel.go(4)
  let s=state.satchel.jobs[j]
  const hits=compute(s).hits
  for(const x of hits.filter(x=>/번개 마법|동항.*86%|서항.*71%|기록하지 않았다/.test(x.text)))Satchel.pack(x.id)
  const result=judge(j,s)
  assert.equal(result.fail,null)
  if(j===2)assert.match(result.answer,/답변 보류/)
  Satchel.deliver()
  state=JSON.parse(localStorage.value)
  Satchel.start(j)
  assert.equal(state.satchel.best[j],2)
  assert.equal(state.satchel.jobs[j].step,4)
  assert.equal(state.satchel.jobs[j].logs.length,2)
  Satchel.set('mode',1)
  assert.deepEqual(state.satchel.jobs[j].packed,[])
  Satchel.reset()
  assert.equal(state.satchel.best[j],2)
 }
 assert.deepEqual(state.done,[0,1]);assert.equal(state.royal.won,true)
 assert.deepEqual(state.chainDone,[0,1]);assert.equal(state.hall,1)
 assert.equal(state.satchel.seen.length,7)
 Satchel.gloss();growth();book();board()
 resetGame()
 assert.equal(state.satchel,undefined)
 console.log('Passed all satchel quests, extraction, scoring, capacity, citations, saving and reset.')
}
