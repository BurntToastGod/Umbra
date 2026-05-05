import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export const generateShadowPrompt = async () => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Generate a deep, introspective Shadow Work journal prompt. It should challenge the user to look at their hidden motivations, suppressed emotions, or unacknowledged parts of their personality. Return only the question.",
      config: {
        temperature: 0.9,
      }
    });
    return response.text?.trim() || "What part of yourself are you currently hiding from others?";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "What part of yourself are you currently hiding from others?";
  }
};

export const getArchetypeMapping = async (entries: string[]) => {
  try {
    const combinedContent = entries.slice(0, 10).join("\n---\n");
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Based on these journal entries, identify the top 3 Jungian archetypes present in the user's subconscious explorations. Provide a brief explanation for each and a percentage score (totaling 100). Return as a JSON array of objects with keys: name, description, score. \n\nEntries: ${combinedContent}`,
      config: {
        temperature: 0.5,
        responseMimeType: "application/json"
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Archetype mapping error:", error);
    return [
      { name: "The Shadow", description: "Hidden desires and traits that remain unacknowledged.", score: 60 },
      { name: "The Persona", description: "The social mask presented to the world.", score: 40 }
    ];
  }
};

export const getEntryInsights = async (content: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following journal entry for psychological patterns, recurring themes, or potential growth areas within the context of shadow work. Be empathetic but truthful. \n\nEntry: ${content}`,
      config: {
        temperature: 0.7,
      }
    });
    return response.text?.trim() || "No insights available yet.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to generate insights.";
  }
};
