import { ChatResponse } from "../types";

// API endpoint - production Cloud Run URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://acas-chatbot-api-88837164187.europe-west1.run.app';

export const sendMessageToGemini = async (
  message: string,
  history: string[]
): Promise<ChatResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: message,
        history: history
      })
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    return {
      response: data.response,
      sources: data.sources || [],
      confidence: data.confidence || 0
    };

  } catch (error) {
    console.error("API Error:", error);
    // Fallback response in case of API failure
    return {
      response: "I apologize, but I am currently unable to process your request. Please try again later or contact the ACAS helpline directly on 0300 123 1100.",
      sources: ["System Error"],
      confidence: 0
    };
  }
};
