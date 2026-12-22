import {Document,RecursiveCharacterTextSplitter,MemoryVectorStore,ChatPromptTemplate,RunnableLambda,RunnableSequence,AIMessage,StringOutputParser} from './chain-lib.js'

const words=s=>s.normalize('NFKC').toLowerCase().match(/[가-힣a-z0-9]+/g)||[]
// A deterministic bag of hashed words. This does not infer semantic similarity.
function vectorize(text){
 const v=Array(512).fill(0)
 for(const word of words(text)){
  let h=0
  for(const c of word)h=(h*31+c.codePointAt(0))>>>0
  v[h%512]++
 }
 if(!v.some(Boolean))v[0]=1
 return v
}
const embeddings={embedDocuments:async texts=>texts.map(vectorize),embedQuery:async text=>vectorize(text)}
export async function execute(config,records){
 const {size,over,k,query,source,guard,first,split,include}=config
 if(!words(query).length)throw Error('한글, 영문 또는 숫자로 검색어를 입력하세요.')
 const docs=records.map(({text,...metadata})=>new Document({pageContent:text,metadata}))
 if(!docs.length)throw Error('텍스트가 없습니다. 업로드 문서와 파싱 결과를 먼저 확인하세요.')
 let chunks=docs
 if(split){
  const splitter=new RecursiveCharacterTextSplitter({chunkSize:size,chunkOverlap:over})
  chunks=await splitter.splitDocuments(docs)
 }
 if(chunks.length>5000)throw Error('한 번에 5,000조각까지 실습할 수 있어요. 분할 크기를 늘리거나 문서를 나누세요.')
 chunks.forEach((d,i)=>d.metadata={...d.metadata,chunk:i+1})
 const store=await MemoryVectorStore.fromDocuments(chunks,embeddings)
 const retriever=store.asRetriever({k})
 const hits=await retriever.invoke(query)
 const similarity=await store.similaritySearchWithScore(query,Math.max(k,5))
 const topFive=similarity.slice(0,5).map(([doc])=>doc)
 const scores=hits.map(h=>similarity.find(([d])=>d.metadata.chunk===h.metadata.chunk)?.[1]??0)
 const selected=include?hits.slice(0,first?1:k):[]
 const context=selected.map(h=>({quote:h.pageContent,reference:source?h.metadata.reference:''}))
 const prompt=ChatPromptTemplate.fromMessages([
  ['system','검색어와 관련된 원문을 인용한다. {policy} {cite}'],
  ['human','{question}'],['human','{context}']
 ])
 let messages=[]
 const reader=RunnableLambda.from(async value=>{
  messages=value.toChatMessages().map(x=>x.content)
  const [policy,question,payload]=messages
  const data=JSON.parse(payload)
  const exact=data.find(x=>words(question).every(w=>words(x.quote).includes(w)))
  const row=exact||(!policy.includes('보류')&&data[0])
  return new AIMessage(row?row.quote+(row.reference?' ['+row.reference+']':''):'근거 부족 · 답변 보류')
 })
 const chain=RunnableSequence.from([prompt,reader,new StringOutputParser()])
 const answer=await chain.invoke({question:query,context:JSON.stringify(context),policy:guard?'검색어가 모두 없으면 보류한다.':'일치하지 않아도 첫 기록을 읽는다.',cite:source?'출처를 덧붙인다.':'출처를 생략한다.'})
 return {docs,chunks,hits,topFive,scores,selected,messages,answer}
}
