// Uses the existing pinned, bundled LangChain.js library; no API key or model.
import {Document,ChatPromptTemplate,RunnableLambda,RunnableSequence,AIMessage,StringOutputParser} from './chain-lib.js';
export async function replay(run,rows,reader){
 const docs=rows.map(({text,...metadata})=>new Document({pageContent:text,metadata}));
 const prompt=ChatPromptTemplate.fromMessages([
   ['system','{policy}'],
   ['human','{question}'],
   ['human','{context}']
 ]);
 const ruleReader=RunnableLambda.from(value=>{
   const messages=value.toChatMessages();
   const policy=messages[0].content.startsWith('grounded')?'grounded':'first';
   const raw=JSON.parse(messages[2].content);
   const restored=raw.map(({pageContent,metadata})=>({...metadata,text:pageContent}));
   return new AIMessage(reader(restored,policy).text);
 });
 const sequence=RunnableSequence.from([prompt,ruleReader,new StringOutputParser()]);
 const policy=(run.promptPolicy==='grounded'?'grounded · 현재 연도와 출처를 확인하고 충돌하면 보류':'first · 첫 일치 원문 추출');
 const answer=await sequence.invoke({question:run.config.query,context:JSON.stringify(docs.map(d=>({pageContent:d.pageContent,metadata:d.metadata}))),policy});
 return {count:docs.length,answer};
}
