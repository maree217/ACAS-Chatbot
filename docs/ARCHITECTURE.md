# Architecture Overview

## System Design

The ACAS Employment Rights Assistant uses a **Retrieval-Augmented Generation (RAG)** architecture to provide accurate, grounded answers to employment law questions.

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Interface                           │
│                    (React + TypeScript + Vite)                   │
└─────────────────────────────┬───────────────────────────────────┘
                              │ HTTP/REST
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         FastAPI Backend                          │
│                     (Python + Pydantic)                          │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │   Router    │  │   CORS      │  │   Request Validation    │ │
│  └──────┬──────┘  └─────────────┘  └─────────────────────────┘ │
│         │                                                        │
│         ▼                                                        │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  ACASChatbot Class                        │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │  • Document Ingestion      • Embedding Generation        │   │
│  │  • Semantic Search         • Response Generation         │   │
│  │  • Confidence Scoring      • Source Attribution          │   │
│  └──────────────────────────┬──────────────────────────────┘   │
└─────────────────────────────┼───────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
              ▼               ▼               ▼
       ┌──────────┐    ┌──────────┐    ┌──────────┐
       │ OpenAI   │    │ Vector   │    │Knowledge │
       │ API      │    │ Store    │    │ Base     │
       │(GPT-4o)  │    │(In-mem)  │    │(42 docs) │
       └──────────┘    └──────────┘    └──────────┘
```

## Component Details

### Frontend (React)

| Component | Purpose |
|-----------|---------|
| `ChatInterface.tsx` | Main chat UI with message display and input |
| `Header.tsx` | ACAS branding and navigation |
| `Sidebar.tsx` | Response insights, confidence scores, sources |
| `Footer.tsx` | Legal disclaimers and links |
| `geminiService.ts` | API client for backend communication |

### Backend (Python)

| Module | Purpose |
|--------|---------|
| `api.py` | FastAPI endpoints for chat, health, stats |
| `app.py` | Core chatbot logic, RAG implementation |

### RAG Pipeline

1. **Document Ingestion**
   - Load markdown files from knowledge base
   - Split into semantic chunks (800 tokens, 150 overlap)
   - Generate embeddings via OpenAI

2. **Query Processing**
   - Generate embedding for user question
   - Semantic search for top-5 relevant chunks
   - Calculate confidence based on similarity scores

3. **Response Generation**
   - Build context from retrieved chunks
   - System prompt enforces ACAS persona
   - GPT-4o-mini generates grounded response
   - Extract and cite sources

## Data Flow

```
User Question
     │
     ▼
┌──────────────┐
│ Embed Query  │ → OpenAI text-embedding-3-small
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Vector Search│ → Find top-5 relevant chunks
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Build Prompt │ → Context + System Prompt + Question
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Generate     │ → GPT-4o-mini completion
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Post-process │ → Extract sources, calculate confidence
└──────┬───────┘
       │
       ▼
Response with Sources + Confidence
```

## Security Considerations

- No PII stored or processed
- Knowledge base contains only public ACAS guidance
- API keys stored as environment variables
- CORS configured for production domains
- Input validation on all endpoints

## Scalability

Current implementation uses in-memory vector store. For production:

- Replace with Pinecone/Milvus for persistence
- Add Redis for session caching
- Deploy to Cloud Run with auto-scaling
- Consider Azure OpenAI for enterprise compliance
