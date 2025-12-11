# ACAS Employment Rights Assistant

A RAG-powered chatbot prototype for answering employment rights questions using official ACAS guidance.

**Live Demo:** [https://acas-chatbot-demo.web.app](https://acas-chatbot-demo.web.app)

---

## Overview

This prototype demonstrates how AI can help ACAS meet rising demand for employment rights guidance. It uses Retrieval-Augmented Generation (RAG) to provide accurate, source-cited answers based on 42 official ACAS guidance documents.

### Key Features

- **RAG Architecture** - Answers grounded in ACAS guidance, not hallucinated
- **Confidence Scoring** - Each response shows reliability (0-100%)
- **Source Citations** - Transparent about information sources
- **Multi-turn Conversations** - Context-aware follow-up handling
- **GOV.UK Styling** - Professional, accessible design

### Validation Results

Tested with 10 user personas (new employee, pregnant worker, zero-hours worker, etc.) - **100% pass rate**.

---

## Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   React UI      │────▶│   FastAPI       │────▶│   OpenAI        │
│   (Vite + TS)   │     │   Backend       │     │   Embeddings    │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                               │
                               ▼
                        ┌─────────────────┐
                        │  Knowledge Base │
                        │  (42 docs)      │
                        └─────────────────┘
```

### Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | React 19 + TypeScript + Vite |
| Styling | Tailwind CSS + GOV.UK Design System |
| Backend | Python FastAPI |
| Embeddings | OpenAI text-embedding-3-small |
| Generation | GPT-4o-mini |
| Hosting | Firebase Hosting + Cloud Run |

---

## Quick Start

### Prerequisites

- Node.js 18+
- Python 3.11+
- OpenAI API key

### 1. Clone the Repository

```bash
git clone https://github.com/maree217/ACAS-Chatbot.git
cd ACAS-Chatbot
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set your OpenAI API key
export OPENAI_API_KEY="your-key-here"

# Run the API server
uvicorn api:app --host 0.0.0.0 --port 8080
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The chatbot will be available at `http://localhost:3000`

---

## Project Structure

```
/
├── frontend/              # React application
│   ├── components/        # UI components
│   │   ├── ChatInterface.tsx
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── Footer.tsx
│   ├── services/          # API integration
│   ├── App.tsx            # Main component
│   └── package.json
│
├── backend/               # Python API
│   ├── api.py             # FastAPI endpoints
│   ├── app.py             # Core chatbot logic
│   └── requirements.txt
│
├── knowledge_base/        # ACAS guidance documents
│   ├── acas_code_of_practice.md
│   ├── employment_rights_bill.md
│   ├── zero_hours_contracts.md
│   └── ... (42 files total)
│
├── docs/                  # Documentation
├── Dockerfile             # Container configuration
└── firebase.json          # Firebase hosting config
```

---

## API Reference

### POST /api/chat

Send a message to the chatbot.

**Request:**
```json
{
  "message": "What are my rights on a zero-hours contract?",
  "history": ["previous", "messages"]
}
```

**Response:**
```json
{
  "response": "On a zero-hours contract, you have several rights...",
  "sources": ["Zero Hours Contracts", "Employment Rights Bill 2024"],
  "confidence": 78
}
```

---

## Deployment

### Firebase Hosting (Frontend)

```bash
cd frontend
npm run build
firebase deploy --only hosting
```

### Cloud Run (Backend)

```bash
gcloud run deploy acas-chatbot-api \
  --source . \
  --region europe-west1 \
  --allow-unauthenticated \
  --set-env-vars "OPENAI_API_KEY=your-key"
```

### Docker

```bash
docker build -t acas-chatbot .
docker run -p 8080:8080 -e OPENAI_API_KEY=your-key acas-chatbot
```

---

## Knowledge Base

The chatbot is trained on 42 ACAS guidance documents covering:

- Employment Rights Bill 2024
- Zero-hours contracts
- Unfair dismissal
- Early conciliation
- Maternity/paternity rights
- Redundancy procedures
- Discrimination & harassment
- Flexible working requests
- And more...

To add new documents, place `.md` files in the `knowledge_base/` directory.

---

## Business Value

| Metric | Impact |
|--------|--------|
| Cost per interaction | ~£0.01 vs £5-10 helpline call |
| Availability | 24/7 vs office hours |
| Scalability | Unlimited concurrent users |
| Accuracy | 100% persona pass rate |

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/improvement`)
3. Commit changes (`git commit -am 'Add new feature'`)
4. Push to branch (`git push origin feature/improvement`)
5. Open a Pull Request

---

## License

MIT License - see [LICENSE](LICENSE) for details.

---

## Links

- **Live Demo:** https://acas-chatbot-demo.web.app
- **Portfolio:** https://acas-ai-portfolio.web.app (coming soon)
- **ACAS Official:** https://www.acas.org.uk

---

*Built as a prototype to demonstrate AI capabilities for ACAS employment rights services.*
