# API Reference

Base URL: `https://acas-chatbot-api-88837164187.europe-west1.run.app`

## Endpoints

### GET /

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "service": "ACAS Employment Rights Chatbot",
  "version": "1.0.0"
}
```

---

### GET /health

Detailed health status.

**Response:**
```json
{
  "status": "healthy",
  "chatbot_ready": true
}
```

---

### POST /api/chat

Send a message to the chatbot and receive a response.

**Request Body:**
```json
{
  "message": "What are my rights on a zero-hours contract?",
  "history": []
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `message` | string | Yes | User's question |
| `history` | array | No | Previous messages for context |

**Response:**
```json
{
  "response": "On a zero-hours contract, you have several key rights...",
  "sources": ["Zero Hours Contracts", "Employment Rights Bill 2024"],
  "confidence": 78
}
```

| Field | Type | Description |
|-------|------|-------------|
| `response` | string | AI-generated answer |
| `sources` | array | Documents used to generate response |
| `confidence` | integer | Confidence score (0-100) |

**Error Responses:**

| Status | Description |
|--------|-------------|
| 400 | Empty message |
| 500 | Server error |
| 503 | Chatbot not initialized |

---

### POST /api/clear

Clear conversation history.

**Response:**
```json
{
  "status": "cleared"
}
```

---

### GET /api/stats

Get chatbot usage statistics.

**Response:**
```json
{
  "total_queries": 150,
  "documents_loaded": 42,
  "chunks_indexed": 287,
  "average_confidence": 0.76
}
```

---

## Usage Examples

### cURL

```bash
curl -X POST https://acas-chatbot-api-88837164187.europe-west1.run.app/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What is early conciliation?", "history": []}'
```

### JavaScript (fetch)

```javascript
const response = await fetch('https://acas-chatbot-api.../api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: 'What is early conciliation?',
    history: []
  })
});
const data = await response.json();
console.log(data.response);
console.log(`Confidence: ${data.confidence}%`);
```

### Python (requests)

```python
import requests

response = requests.post(
    'https://acas-chatbot-api.../api/chat',
    json={
        'message': 'What is early conciliation?',
        'history': []
    }
)
data = response.json()
print(f"Response: {data['response']}")
print(f"Sources: {data['sources']}")
print(f"Confidence: {data['confidence']}%")
```

---

## Rate Limits

Currently no rate limits are enforced. For production:
- Implement per-IP rate limiting
- Add authentication for high-volume users
- Consider usage quotas

## CORS

API accepts requests from any origin (`*`). For production, restrict to:
- `https://acas-chatbot-demo.web.app`
- `https://acas-ai-portfolio.web.app`
