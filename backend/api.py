"""
FastAPI backend for ACAS Employment Rights Chatbot
Exposes the RAG chatbot as a REST API
"""

import os
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from contextlib import asynccontextmanager

# Import the chatbot components
from app import ACASChatbot, KNOWLEDGE_BASE_PATH

# Global chatbot instance
chatbot: Optional[ACASChatbot] = None


def load_documents(bot: ACASChatbot):
    """Load knowledge base documents"""
    from pathlib import Path
    kb_path = KNOWLEDGE_BASE_PATH
    documents = []

    if kb_path.exists():
        for file_path in kb_path.glob("*.md"):
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
                documents.append({
                    'content': content,
                    'source': file_path.stem.replace('_', ' ').title(),
                    'metadata': {'file': file_path.name}
                })

        for file_path in kb_path.glob("*.txt"):
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
                documents.append({
                    'content': content,
                    'source': file_path.stem.replace('_', ' ').title(),
                    'metadata': {'file': file_path.name}
                })

    if documents:
        chunks = bot.ingest_documents(documents)
        print(f"Loaded {len(documents)} documents, {chunks} chunks")
    return len(documents)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize chatbot on startup"""
    global chatbot
    print("Initializing ACAS Chatbot API...")
    chatbot = ACASChatbot()
    load_documents(chatbot)
    print("Chatbot ready!")
    yield
    # Cleanup (if needed)
    print("Shutting down...")


app = FastAPI(
    title="ACAS Employment Rights Chatbot API",
    description="RAG-powered assistant for UK employment law questions",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str
    history: Optional[List[str]] = []


class ChatResponse(BaseModel):
    response: str
    sources: List[str]
    confidence: int  # 0-100


@app.get("/")
async def root():
    return {
        "status": "ok",
        "service": "ACAS Employment Rights Chatbot",
        "version": "1.0.0"
    }


@app.get("/health")
async def health():
    return {"status": "healthy", "chatbot_ready": chatbot is not None}


@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Send a message to the chatbot and get a response.

    - **message**: The user's question
    - **history**: Optional conversation history (list of previous messages)
    """
    global chatbot

    if chatbot is None:
        raise HTTPException(status_code=503, detail="Chatbot not initialized")

    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    try:
        # Generate response using RAG
        response_text, sources, confidence = chatbot.generate_response(request.message)

        # Convert confidence to 0-100 scale
        confidence_pct = int(confidence * 100)

        return ChatResponse(
            response=response_text,
            sources=sources if sources else ["General ACAS Guidance"],
            confidence=confidence_pct
        )

    except Exception as e:
        print(f"Error generating response: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate response")


@app.post("/api/clear")
async def clear_conversation():
    """Clear the conversation history"""
    global chatbot
    if chatbot:
        chatbot.clear_history()
    return {"status": "cleared"}


@app.get("/api/stats")
async def get_stats():
    """Get chatbot statistics"""
    global chatbot
    if chatbot is None:
        return {"error": "Chatbot not initialized"}
    return chatbot.get_stats()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8080)
