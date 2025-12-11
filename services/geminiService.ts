import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ChatResponse } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Define the schema for the structured JSON response
const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    response: {
      type: Type.STRING,
      description: "The answer to the user's question regarding UK employment law. Use Markdown formatting (bold, lists) for readability.",
    },
    sources: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of official UK government acts, ACAS codes of practice, or specific bills referenced.",
    },
    confidence: {
      type: Type.NUMBER,
      description: "A confidence score from 0 to 100 representing how certain the model is about the legal accuracy.",
    },
  },
  required: ["response", "sources", "confidence"],
};

export const sendMessageToGemini = async (
  message: string, 
  history: string[]
): Promise<ChatResponse> => {
  try {
    const modelId = "gemini-2.5-flash"; // Using Flash for speed/efficiency in this prototype
    
    const systemInstruction = `
      You are an expert AI assistant for ACAS (Advisory, Conciliation and Arbitration Service) in the UK. 
      Your role is to help UK citizens understand employment law, workplace rights, and the Employment Rights Bill 2024.
      
      Tone Guidelines:
      - Professional, trustworthy, approachable, and accessible.
      - Use clear, plain English (GOV.UK style).
      - Be objective and impartial.
      
      Knowledge Base (Simulated):
      - Employment Rights Act 1996
      - Equality Act 2010
      - ACAS Codes of Practice
      - Employment Rights Bill 2024 (Simulate knowledge of proposed "Day One" rights, unfair dismissal changes, etc.)

      Disclaimer:
      - Always acknowledge if a specific situation is complex and suggest contacting the helpline.
    `;

    // Construct a prompt context
    const fullPrompt = `
      History: ${history.join('\n')}
      User Question: ${message}
      
      Provide a helpful response.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: fullPrompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.3, // Keep it factual
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    return JSON.parse(text) as ChatResponse;

  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback response in case of API failure or JSON parse error
    return {
      response: "I apologize, but I am currently unable to process your request. Please try again later or contact the ACAS helpline directly.",
      sources: ["System Error"],
      confidence: 0
    };
  }
};