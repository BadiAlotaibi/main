
import { GoogleGenAI, Type } from "@google/genai";
import { Locker } from "../types";

export const getSecurityReport = async (lockers: Locker[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  
  const prompt = `
    Review the current status of these lockers and provide a brief security summary.
    Current Lockers: ${JSON.stringify(lockers)}
    
    Provide insights like:
    1. Are too many lockers occupied?
    2. Are there any lockers that have been locked for an unusually long time (over 24 hours)?
    3. Suggest any security improvements or maintenance checks.
    
    Keep the tone professional and concise.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Could not generate security report at this time. Please check your connection.";
  }
};

export const suggestLockerNumber = async (occupiedNumbers: string[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  
  const prompt = `
    Suggest a next available locker number. Occupied numbers: ${occupiedNumbers.join(", ")}.
    Prefer sequential numbers if possible, but keep it varied.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedNumber: { type: Type.STRING },
            reason: { type: Type.STRING }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    return { suggestedNumber: "A-00", reason: "Automatic fallback" };
  }
};
