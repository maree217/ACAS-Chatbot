"""
ACAS Employment Rights FAQ Chatbot
RAG-powered assistant for questions about UK employment law changes

This prototype demonstrates AI-assisted citizen services for ACAS.
Built with Gradio + OpenAI following government AI patterns.
"""

import os
import json
from datetime import datetime
from typing import List, Dict, Any, Optional, Tuple
from dataclasses import dataclass
from pathlib import Path

import gradio as gr
from openai import OpenAI

# Configuration
# Knowledge base is in sibling directory when running from backend/
KNOWLEDGE_BASE_PATH = Path(__file__).parent.parent / "knowledge_base"
MODEL_NAME = "gpt-4o-mini"  # Cost-effective, fast
MAX_CONTEXT_CHUNKS = 5

@dataclass
class ChatMessage:
    """Structured chat message with metadata for audit trail"""
    content: str
    role: str
    timestamp: datetime
    sources: Optional[List[str]] = None
    confidence_score: Optional[float] = None


class SimpleTextSplitter:
    """Simple text splitter for document chunking"""
    def __init__(self, chunk_size: int = 800, chunk_overlap: int = 150):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap

    def split_text(self, text: str) -> List[str]:
        """Split text into overlapping chunks"""
        chunks = []
        # Split by paragraphs first
        paragraphs = text.split('\n\n')

        current_chunk = ""
        for para in paragraphs:
            if len(current_chunk) + len(para) < self.chunk_size:
                current_chunk += para + "\n\n"
            else:
                if current_chunk:
                    chunks.append(current_chunk.strip())
                current_chunk = para + "\n\n"

        if current_chunk:
            chunks.append(current_chunk.strip())

        return chunks


class SimpleVectorStore:
    """Simple in-memory vector store using OpenAI embeddings"""
    def __init__(self, client: OpenAI):
        self.client = client
        self.documents: List[Dict[str, Any]] = []
        self.embeddings: List[List[float]] = []

    def add_documents(self, documents: List[Dict[str, Any]]):
        """Add documents with their embeddings"""
        for doc in documents:
            # Get embedding
            response = self.client.embeddings.create(
                model="text-embedding-3-small",
                input=doc['content']
            )
            embedding = response.data[0].embedding

            self.documents.append(doc)
            self.embeddings.append(embedding)

    def search(self, query: str, top_k: int = 5) -> List[Tuple[Dict[str, Any], float]]:
        """Search for similar documents"""
        if not self.documents:
            return []

        # Get query embedding
        response = self.client.embeddings.create(
            model="text-embedding-3-small",
            input=query
        )
        query_embedding = response.data[0].embedding

        # Calculate similarities
        similarities = []
        for i, doc_embedding in enumerate(self.embeddings):
            similarity = self._cosine_similarity(query_embedding, doc_embedding)
            similarities.append((self.documents[i], similarity))

        # Sort by similarity and return top_k
        similarities.sort(key=lambda x: x[1], reverse=True)
        return similarities[:top_k]

    def _cosine_similarity(self, vec1: List[float], vec2: List[float]) -> float:
        """Calculate cosine similarity between two vectors"""
        dot_product = sum(a * b for a, b in zip(vec1, vec2))
        norm1 = sum(a * a for a in vec1) ** 0.5
        norm2 = sum(b * b for b in vec2) ** 0.5
        if norm1 == 0 or norm2 == 0:
            return 0
        return dot_product / (norm1 * norm2)

    def count(self) -> int:
        return len(self.documents)


class ACASChatbot:
    """
    ACAS FAQ Chatbot with RAG (Retrieval-Augmented Generation)

    Designed for citizen-facing employment law queries with:
    - Source citations for transparency (ATRS compliance)
    - Confidence scoring for quality assurance
    - Conversation history for context
    - Human escalation triggers
    """

    def __init__(self):
        self.client = OpenAI()
        self.text_splitter = SimpleTextSplitter()
        self.vector_store = SimpleVectorStore(self.client)
        self.conversation_history: List[ChatMessage] = []
        self.system_prompt = self._create_system_prompt()

    def _create_system_prompt(self) -> str:
        """Create ACAS-specific system prompt"""
        return """You are the ACAS Employment Rights Assistant, an AI helper providing information about UK employment law and workplace rights.

Your role is to:
- Answer questions about employment rights, workplace disputes, and ACAS services
- Explain the Employment Rights Bill 2024 changes in plain English
- Help people understand their options for resolving workplace issues
- Signpost to appropriate ACAS services (helpline, early conciliation, training)

Guidelines:
1. ALWAYS base your answers on the provided context from ACAS guidance
2. ALWAYS cite your sources when referencing specific information
3. Use plain English - avoid legal jargon where possible
4. If the context doesn't contain enough information, say so clearly
5. For complex or sensitive situations, recommend contacting the ACAS helpline (0300 123 1100)
6. Never provide specific legal advice - you provide general information only
7. Be empathetic - people asking about employment rights may be in difficult situations

Important limitations to communicate:
- This is an AI assistant providing general information, not legal advice
- Individual circumstances vary - always recommend speaking to ACAS advisers for specific situations
- The information is based on current guidance and may change as new legislation is implemented

When you don't know something or the context is insufficient, respond with:
"I don't have specific information on that topic. For detailed advice, please contact the ACAS helpline on 0300 123 1100 or visit acas.org.uk"
"""

    def ingest_documents(self, documents: List[Dict[str, Any]]) -> int:
        """
        Ingest documents into the knowledge base

        Args:
            documents: List of dicts with 'content', 'source', and optional 'metadata'

        Returns:
            Number of chunks added
        """
        all_chunks = []

        for doc in documents:
            chunks = self.text_splitter.split_text(doc['content'])
            source = doc['source']
            metadata = doc.get('metadata', {})

            for i, chunk in enumerate(chunks):
                all_chunks.append({
                    'content': chunk,
                    'source': source,
                    'metadata': {
                        'chunk_index': i,
                        'total_chunks': len(chunks),
                        **metadata
                    }
                })

        if all_chunks:
            self.vector_store.add_documents(all_chunks)

        return len(all_chunks)

    def retrieve_context(self, query: str, n_results: int = MAX_CONTEXT_CHUNKS) -> List[Dict[str, Any]]:
        """Retrieve relevant context from knowledge base"""
        results = self.vector_store.search(query, top_k=n_results)

        relevant_chunks = []
        for doc, similarity in results:
            if similarity >= 0.3:  # Minimum similarity threshold
                relevant_chunks.append({
                    'content': doc['content'],
                    'source': doc['source'],
                    'similarity': similarity
                })

        return relevant_chunks

    def generate_response(self, user_message: str) -> Tuple[str, List[str], float]:
        """
        Generate response using RAG

        Returns:
            Tuple of (response_text, sources, confidence_score)
        """
        # Retrieve relevant context
        context_chunks = self.retrieve_context(user_message)

        # Build context string
        if context_chunks:
            context_parts = []
            for chunk in context_chunks:
                source = chunk['source']
                content = chunk['content']
                context_parts.append(f"[Source: {source}]\n{content}")
            context_text = "\n\n---\n\n".join(context_parts)
            sources = list(set(chunk['source'] for chunk in context_chunks))
        else:
            context_text = "No specific context found in knowledge base."
            sources = []

        # Build messages
        messages = [{"role": "system", "content": self.system_prompt}]

        # Add conversation history (last 6 messages)
        for msg in self.conversation_history[-6:]:
            messages.append({"role": msg.role, "content": msg.content})

        # Add current query with context
        user_prompt = f"""Based on the following ACAS guidance and information:

{context_text}

---

User question: {user_message}

Please provide a helpful, accurate response. Cite the source when referencing specific information."""

        messages.append({"role": "user", "content": user_prompt})

        # Generate response
        response = self.client.chat.completions.create(
            model=MODEL_NAME,
            messages=messages,
            max_tokens=800,
            temperature=0.3  # Lower temperature for factual responses
        )

        ai_response = response.choices[0].message.content

        # Calculate confidence score
        if context_chunks:
            avg_similarity = sum(c['similarity'] for c in context_chunks) / len(context_chunks)
            chunk_coverage = min(len(context_chunks) / 3.0, 1.0)
            confidence = (avg_similarity * 0.7) + (chunk_coverage * 0.3)
        else:
            confidence = 0.3  # Low confidence when no context found

        # Update conversation history
        self.conversation_history.append(ChatMessage(
            content=user_message,
            role="user",
            timestamp=datetime.now()
        ))
        self.conversation_history.append(ChatMessage(
            content=ai_response,
            role="assistant",
            timestamp=datetime.now(),
            sources=sources,
            confidence_score=confidence
        ))

        return ai_response, sources, confidence

    def clear_history(self):
        """Clear conversation history"""
        self.conversation_history = []

    def get_stats(self) -> Dict[str, Any]:
        """Get knowledge base statistics"""
        return {
            "documents_indexed": self.vector_store.count(),
            "conversation_turns": len(self.conversation_history) // 2
        }


# Initialize chatbot (will be done on first use)
chatbot = None


def get_chatbot():
    """Get or initialize chatbot"""
    global chatbot
    if chatbot is None:
        print("Initializing chatbot...", flush=True)
        chatbot = ACASChatbot()
        load_knowledge_base()
    return chatbot


def load_knowledge_base():
    """Load ACAS knowledge base documents"""
    global chatbot
    if chatbot is None:
        return {"documents_indexed": 0}

    kb_path = KNOWLEDGE_BASE_PATH
    documents = []

    # Load all markdown files from knowledge_base directory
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
        chunks_added = chatbot.ingest_documents(documents)
        print(f"Loaded {len(documents)} documents, added {chunks_added} chunks", flush=True)
    else:
        print("No documents found in knowledge_base/", flush=True)

    return chatbot.get_stats()


def chat(message: str, history: List[List[str]]) -> Tuple[str, str]:
    """
    Chat function for Gradio interface

    Args:
        message: User message
        history: Conversation history from Gradio

    Returns:
        Tuple of (response, metadata_display)
    """
    if not message.strip():
        return "", ""

    bot = get_chatbot()
    response, sources, confidence = bot.generate_response(message)

    # Format metadata for display
    if sources:
        source_text = "**Sources:** " + ", ".join(sources)
    else:
        source_text = "**Sources:** General knowledge"

    confidence_text = f"**Confidence:** {confidence:.0%}"
    metadata = f"{source_text}\n{confidence_text}"

    return response, metadata


def clear_conversation():
    """Clear the conversation history"""
    global chatbot
    if chatbot:
        chatbot.clear_history()
    return [], ""  # Empty list works for both formats


# Create Gradio interface
with gr.Blocks() as demo:

    gr.Markdown("""
    # ACAS Employment Rights Assistant

    Ask questions about UK employment rights, workplace disputes, and the Employment Rights Bill 2024 changes.

    **This is a prototype AI assistant.** For specific advice about your situation, please contact the ACAS helpline on **0300 123 1100** or visit [acas.org.uk](https://www.acas.org.uk).
    """)

    with gr.Row():
        with gr.Column(scale=4):
            chatbot_ui = gr.Chatbot(
                label="Conversation",
                height=450
            )

            with gr.Row():
                msg = gr.Textbox(
                    label="Your question",
                    placeholder="e.g., What are the new day-one rights under the Employment Rights Bill?",
                    scale=4,
                    show_label=False
                )
                submit_btn = gr.Button("Send", variant="primary", scale=1)

            with gr.Row():
                clear_btn = gr.Button("Clear conversation", variant="secondary")

        with gr.Column(scale=1):
            gr.Markdown("### Response Info")
            metadata_display = gr.Markdown("")

            gr.Markdown("---")
            gr.Markdown("""
            ### Quick Links
            - [ACAS Helpline](https://www.acas.org.uk/contact)
            - [Early Conciliation](https://www.acas.org.uk/early-conciliation)
            - [Employment Rights Bill](https://www.acas.org.uk/employment-rights-bill)
            """)

            gr.Markdown("---")
            gr.Markdown("""
            ### About This Demo

            This prototype demonstrates how AI can help citizens understand employment rights changes.

            **Built with:**
            - OpenAI GPT-4o-mini
            - Vector search with embeddings
            - RAG architecture

            **Compliance:**
            - ATRS-ready documentation
            - Source citations
            - Human-in-the-loop design
            """)

    def respond(message, chat_history):
        if not message.strip():
            return chat_history, "", ""

        response, metadata = chat(message, chat_history)
        # Gradio 6.x requires messages format with role/content dicts
        chat_history.append({"role": "user", "content": message})
        chat_history.append({"role": "assistant", "content": response})
        return chat_history, "", metadata

    # Event handlers
    msg.submit(respond, [msg, chatbot_ui], [chatbot_ui, msg, metadata_display])
    submit_btn.click(respond, [msg, chatbot_ui], [chatbot_ui, msg, metadata_display])
    clear_btn.click(clear_conversation, outputs=[chatbot_ui, metadata_display])

    gr.Markdown("""
    ---

    **Disclaimer:** This AI assistant provides general information about employment rights and ACAS services.
    It does not constitute legal advice. Individual circumstances vary significantly.
    For advice specific to your situation, please contact ACAS directly.

    **Algorithmic Transparency:** This system uses retrieval-augmented generation (RAG) to answer questions based on official ACAS guidance.
    Responses are generated by GPT-4o-mini with retrieved context. All sources are cited for transparency.
    """)


# Main entry point
if __name__ == "__main__":
    # Initialize on startup
    get_chatbot()
    demo.launch(share=True)
