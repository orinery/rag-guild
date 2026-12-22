"""RAG GUILD 실습. Python 3.11 이상 권장.
python -m pip install langchain-core==1.9.6 langchain-text-splitters==1.2.0 numpy
python guild_chain.py --query "1024년 얼음 동굴 성공률" --k 3
python guild_chain.py --file chunks.jsonl --query "얼음 동굴"
"""
import argparse
import json
import os
import re
import unicodedata
from pathlib import Path

# 로컬 실습에서 외부 추적을 사용하지 않습니다.
for key in ("LANGSMITH_TRACING", "LANGCHAIN_TRACING_V2", "LANGCHAIN_TRACING"):
    os.environ[key] = "false"

from langchain_core.documents import Document
from langchain_core.embeddings import Embeddings
from langchain_core.messages import AIMessage
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnableLambda
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_text_splitters import RecursiveCharacterTextSplitter


def words(text):
    return re.findall(r"[가-힣a-z0-9]+", unicodedata.normalize("NFKC", text).lower())


class LocalCounts(Embeddings):
    """실습용 단어 빈도 벡터. 학습된 의미 임베딩은 별도 모델이 필요합니다."""
    def embed_query(self, text):
        v = [0.0] * 512
        for word in words(text):
            code = 0
            for ch in word:
                code = (code * 31 + ord(ch)) % 512
            v[code] += 1
        if not any(v):
            v[0] = 1
        return v

    def embed_documents(self, texts):
        return [self.embed_query(s) for s in texts]


def load(args):
    # 실습실의 JSONL은 이미 분할했으므로 다시 자르지 않습니다.
    if args.file:
        docs = []
        with Path(args.file).open(encoding="utf-8-sig") as f:
            for line in f:
                if not line.strip():
                    continue
                row = json.loads(line)
                text = row.pop("text")
                loc = f"p.{row['page']}" if row.get("page") else f"{row.get('row_start')}~{row.get('row_end')}행"
                row["reference"] = f"{row['source']} · {loc}"
                docs.append(Document(page_content=text, metadata=row))
        return docs
    records = [
        ("1023년 얼음 동굴 성공률 64%", "원정 연보 1023 · p.4"),
        ("1024년 얼음 동굴 성공률 73%", "원정 연보 1024 · p.7"),
        ("1024년 안개 탑 성공률 68%", "원정 연보 1024 · p.8"),
        ("1024년 얼음 동굴 방문객 2950명", "관광 장부 · p.3"),
    ]
    docs = [Document(page_content=text, metadata={"reference": ref}) for text, ref in records]
    splitter = RecursiveCharacterTextSplitter(chunk_size=args.size, chunk_overlap=args.overlap)
    return splitter.split_documents(docs)


def quote(prompt_value):
    # 외부 LLM 대신 메시지를 받아 일치하는 근거를 읽는 함수입니다.
    _, question, context = prompt_value.to_messages()
    for row in json.loads(context.content):
        if set(words(question.content)) <= set(words(row["quote"])):
            return AIMessage(content=f"{row['quote']} [{row['reference']}]")
    return AIMessage(content="근거 부족 · 답변 보류")


def main():
    p = argparse.ArgumentParser(description="왕실 기록 검색 및 근거 인용")
    p.add_argument("--query", default="1024년 얼음 동굴 성공률")
    p.add_argument("--file", help="실습실에서 저장한 chunks.jsonl")
    p.add_argument("--k", type=int, default=3)
    p.add_argument("--size", type=int, default=48)
    p.add_argument("--overlap", type=int, default=2)
    args = p.parse_args()
    if not words(args.query) or args.k < 1 or not 0 <= args.overlap < args.size:
        p.error("검색어를 입력하고 K ≥ 1, 0 ≤ overlap < size를 지키세요.")
    chunks = load(args)
    if not chunks:
        p.error("청크가 없습니다.")
    print("분할 결과", len(chunks), "개")
    store = InMemoryVectorStore(embedding=LocalCounts())
    store.add_documents(chunks)
    retriever = store.as_retriever(search_kwargs={"k": args.k})
    hits = retriever.invoke(args.query)
    context = []
    for i, doc in enumerate(hits, 1):
        print(i, doc.metadata["reference"], doc.page_content)
        context.append({"quote": doc.page_content, "reference": doc.metadata["reference"]})
    prompt = ChatPromptTemplate.from_messages([
        ("system", "검색어 전체를 포함한 근거와 출처를 인용하고 없으면 보류한다."),
        ("human", "{question}"),
        ("human", "{context}"),
    ])
    # | 는 앞 단계의 출력을 다음 단계 입력으로 넘깁니다.
    chain = prompt | RunnableLambda(quote) | StrOutputParser()
    result = chain.invoke({"question": args.query, "context": json.dumps(context, ensure_ascii=False)})
    print("답변", result)


if __name__ == "__main__":
    main()
