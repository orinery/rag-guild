import {execute} from './dist/chain-run.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const src=fs.readFileSync('dist/chain.js','utf8')
const {lcDefault,lcRecords,lcJudge}=Function(src+';return {lcDefault,lcRecords,lcJudge}')()
for(let n=0;n<4;n++){
 let cfg=lcDefault(n)
 for(let fixed of [false,true]){
  if(fixed)Object.assign(cfg,[{size:48},{query:'1024년 얼음 동굴 성공률'},{source:true,include:true},{guard:true}][n])
  const r=await execute(cfg,lcRecords)
  let why=lcJudge(n,r,cfg)
  console.log(n,fixed,r.answer,why)
  assert.equal(!why,fixed)
 }
}
const cfg={...lcDefault(4),query:'얼음 동굴 성공률',k:1,gold:'73%'}
const r=await execute(cfg,lcRecords)
assert.equal(r.hits.length,1)
assert.match(lcJudge(4,r,cfg),/누락/)
assert.equal(r.topFive[1].metadata.year,1024)
