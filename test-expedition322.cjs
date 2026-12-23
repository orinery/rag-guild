const fs=require('node:fs');
const source=['engine','satchel','archive31','guild-growth32','wolf-engine','expedition321','expedition322'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n');
new Function('console',source+'\n('+(()=>{
 const X=Expedition322,ok=(v,m)=>{if(!v)throw Error(m)};
 const choose322=(s,id)=>{const v=X.choose(s,id);if(v.ok)delete X.get(s).masteryVersion;return v};
 const s=Wolf.fresh();X.enter(s);ok(s.expedition.showBoard&&!X.unlocked(s,'frost'),'board gating');ok(!X.choose(s,'audit').ok,'locked contract');
 function plan(state,id,query,k,ids){ok(choose322(state,id).ok,'choose '+id);ok(X.start(state).ok,'start');ok(X.search(state,{query,method:0,k,filter:1024}).ok,'search');let r=X.get(state);for(const v of ids)ok(X.toggle(state,v).ok,'select '+v);ok(X.launch(state).ok,'launch');return r}
 function attack(state,acts){for(const a of acts){if(X.get(state).stage!=='battle')break;ok(X.act(state,a).ok,'skill '+a)}return X.get(state)}
 let r=plan(s,'silver','은빛 늑대 약점',1,['1-2']);attack(s,['thunder','strike','thunder']);ok(r.result.win&&r.result.challengeRank==='B'&&r.result.gold===40,'fast win B, first gold');
 ok(X.unlocked(s,'frost')&&Guild32.wallet(s)===140,'first reward unlock');
 r=plan(s,'silver','은빛 늑대 약점',1,['1-2']);attack(s,['thunder','thunder','guard','thunder']);ok(r.result.challengeRank==='S'&&r.result.improved&&r.result.previous.rank==='B'&&!r.result.gold,'mastery improve no duplicate');
 const best=r.result.best.score;
 r=plan(s,'silver','은빛 늑대 약점',1,['1-2']);attack(s,['thunder','strike','thunder']);ok(!r.result.improved&&X.record(s,'silver').best.score===best,'best retained');
 r=plan(s,'frost','서리 은랑 취약',1,['f-real']);attack(s,['fire','guard','fire','fire']);ok(r.armor&&r.hp>50&&r.fx.blocked,'old strategy blocked');X.retreat(s);ok(X.recover(s,'defend').ok,'defend');
 ok(choose322(s,'frost').ok,'retry');r=X.get(s);ok(r.party===50&&r.ward===1,'carry consequence');X.start(s);X.search(s,{query:'서리 은랑 취약',method:0,k:1,filter:1024});X.toggle(s,'f-real');X.launch(s);attack(s,['strike','fire','fire']);ok(r.result.win&&r.result.challengeRank==='A'&&r.result.gold===35,'armor strategy and distinct reward');ok(Guild32.wallet(s)===175,'reward available for real facilities');
 r=plan(s,'frost','서리 은랑 취약',1,['f-real']);attack(s,['strike','fire','fire']);ok(r.result.challengeRank==='S'&&r.result.newSkill&&!r.result.gold&&X.mastered(s)===2,'two S unlock new tactical skill');
 r=plan(s,'pack','북부 은랑 붉은 은랑 약점',3,['p-north']);attack(s,['ice','strike','thunder','strike','thunder']);ok(r.stage==='report'&&r.result.outcome==='unverified'&&!X.record(s,'pack').cleared,'one source fails multi-case proof');
 r=plan(s,'pack','북부 은랑 붉은 은랑 약점',3,['p-north','p-red']);ok(r.supplyUnlocked&&X.canSkill(r,'supply'),'unlocked field supply usable');const cloned=Wolf.restore(JSON.stringify(s));X.act(cloned,'ice');let cr=X.get(cloned),beforeAP=cr.ap;ok(X.act(cloned,'supply').ok&&cr.mana===6&&cr.ap===beforeAP-2,'supply really spends AP and restores MP');attack(s,['ice','strike']);ok(r.phase===1&&r.mana===4,'phase advance with shared mana');attack(s,['guard','thunder','strike']);ok(r.result.win&&r.result.challengeRank==='S'&&r.result.sources.length===2&&r.result.gold===45,'verified multi-source clear');
 r=plan(s,'audit','안개 은랑 약점 인장',3,['a-real']);attack(s,['guard','ice','ice','guard','ice']);ok(r.result.outcome==='unverified'&&!X.record(s,'audit').cleared,'missing certificate blocks mastery');
 r=plan(s,'audit','안개 은랑 약점 인장',3,['a-real','a-cert']);attack(s,['guard','ice','ice','guard','ice']);ok(r.result.win&&r.result.challengeRank==='S'&&r.result.gold===55&&r.result.sources.length===2,'verified certificate');ok(Guild32.wallet(s)===275&&Guild32.reputation(s)===15,'distinct rewards and reputation retained');
 const saved=Wolf.restore(JSON.stringify(s));ok(X.cleared(saved)===4&&X.mastered(saved)===4&&X.record(saved,'silver').best.rank==='S','save roundtrip');
 let old=Wolf.fresh();Expedition321.enter(old);Expedition321.start(old);let legacy=X.get(old);ok(X.legacy(legacy),'legacy active');X.search(old,{query:'은랑 취약',method:1,k:3,filter:1024});X.toggle(old,'1-2');X.launch(old);attack(old,['thunder','guard','thunder','thunder']);ok(legacy.result.win&&X.record(old,'silver').cleared&&Guild32.wallet(old)===140,'legacy run supported without invented record');X.board(old);ok(Wolf.restore(JSON.stringify(old)).view==='expedition','board saved');
 let fail=Wolf.fresh();r=plan(fail,'silver','은빛 늑대 약점',1,['1-2']);X.retreat(fail);X.recover(fail,'rescue');X.next(fail);ok(X.get(fail).index.some(y=>y.id==='rescue-note')&&X.get(fail).village===36,'rescue adds real searchable record');
 console.log('Passed 3.2.2 challenge tiers, divergent tactics, B→S, personal best, real rewards, mastery skill, provenance, multi-source proof, recovery and migration.');
}).toString()+')()')(console);
