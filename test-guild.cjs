// Run with node test-guild.cjs. The memory-only DOM keeps this test independent of a browser profile.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const nodes={},document={getElementById:id=>nodes[id]??={dataset:{},nextSibling:{},showModal(){this.open=true},close(){this.open=false},scrollIntoView(){},remove(){},insertAdjacentHTML(){}},querySelector:()=>({})}
const localStorage={getItem(){return this.v},setItem(k,v){this.v=v}}
const confirm=()=>true
const app=['engine','guild','game'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n')
eval(app+'\n('+checks.toString()+')()')
function checks(){
 const fixes=[{rag:true},{clean:true,title:true,table:true,meta:true},{size:48,over:20},{sem:true},{ids:[0,1,2,4]},{k:2},{prompt:safe},{prompt:safe},{size:100},{min:.1},{k:2},{fresh:true},{prompt:safe},{prompt:safe},{prompt:safe}]
 const legacy={...freshState(),done:scenes.map((_,i)=>i),up:[0,1,2],chainDone:[0,1,2,3],royal:{won:true}}
 state=structuredClone(legacy)
 home();roster();journal();construction()
 assert.equal(crew.filter((_,i)=>unlocked(i)).length,7)
 assert.equal(bondList(0).length,5)
 rebuild(2);assert.equal(hallLevel(),0)
 rebuild(1);rebuild(2);rebuild(2)
 assert.equal(gold(),410)
 assert.equal(state.royal.won,true)
 assert.deepEqual(state.chainDone,legacy.chainDone)
 resetGame()
 // The mobile lobby is rendered from the same save as desktop.
 assert.match($('pocketFoot').innerHTML,/의뢰 시작/)
 assert.match($('pocketFoot').innerHTML,/Satchel.open/)
 pocketMenu()
 for(const target of ['construction','roster','journal','facilities','growth','settings','royal','lcOpen','fileLab'])
  assert($('body').innerHTML.includes(target+'()'))
 closePanel()
 for(let n=0;n<21;n++){
  assert($('pocketFoot').innerHTML.includes('start('+n+')'))
  assert($('pocketFoot').innerHTML.includes(scenes[n][2]))
  start(n,0,true)
  const balance=gold()
  submitRun()
  assert(!state.trips[0].win,'bad preset at '+n)
  assert.equal(count(),n)
  assert.equal(gold(),balance)
  backToDesk(true)
  for(const [k,v] of Object.entries(fixes[n]||{ids:[c.q],prompt:safe,table:true}))change(k,v)
  submitRun()
  assert(state.trips[0].win,'cannot win '+n)
  assert.equal(count(),n+1)
  assert.equal(gold(),balance+40)
  let friend=guide(n),bond=bondList(friend).length
  submitRun();assert.equal(gold(),balance+40)
  assert.equal(bondList(friend).length,bond)
  assert.equal(state.trips[0].bonus,'')
  state=JSON.parse(localStorage.v)
  if(n===1)rebuild(1)
  if(n===11)rebuild(2)
 }
 assert.match($('pocketFoot').innerHTML,/업적 보기/)
 assert.match($('pocketHud').innerHTML,/왕립 대전당/)
 assert.equal(state.trips.length,40)
 assert.equal(state.tripCount,63)
 assert.equal(hallLevel(),2)
 assert.equal(ranks[rankAt(count())],'SS')
 assert.equal(state.seen.length,24)
 let earned=gold()
 choosePartner(6,false)
 start(0,0,true);change('rag',true);submitRun()
 assert.equal(state.trips[0].p,6)
 assert.equal(gold(),earned)
 for(const f of [journal,growth,facilities,roster,construction,board,settings,book])f()
 replayTrip(0);assert.equal(state.tripCount,64)
 for(let i=0;i<3;i++){upgrade(i);upgrade(i)}
 assert.equal(gold(),410)
 for(let q=0;q<6;q++){start(-1,q,true);change('prompt',safe);submitRun()}
 assert.equal(state.tripCount,64)
 resetGame();assert.equal(count(),0);assert.equal(hallLevel(),0)
 console.log('Passed 21 quests, replay, legacy saves, companion switching, upgrades and reset.')
}
