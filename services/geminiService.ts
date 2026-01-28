import { GoogleGenAI, Type } from "@google/genai";
import { ExtractedData } from "../types";

// Helper to get API key safely
const getApiKey = (): string | undefined => {
  return process.env.API_KEY;
};

export const extractDataFromResume = async (resumeText: string): Promise<ExtractedData> => {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    console.warn("No API Key found. Returning default parsed data.");
    // Fallback if no key is present to prevent app crash
    return {
      age: 25,
      hasDegree: true,
      hasCertification: true,
      hasSkill: true,
      rawText: resumeText
    };
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Extract the following from the candidate's resume text:
      1. Age (estimate from dates if not explicit, default to >18 if professional experience > 5 years).
      2. Has Degree (Bachelor's, Master's, PhD).
      3. Has Certification (Any professional certification like PMP, AWS, CPA, etc.).
      4. Has Skill (Any explicit technical or professional skill mentioned).
      
      Text: "${resumeText}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            age: { type: Type.NUMBER, description: "The estimated age of the applicant." },
            hasDegree: { type: Type.BOOLEAN, description: "True if a university degree is mentioned." },
            hasCertification: { type: Type.BOOLEAN, description: "True if any professional certification is mentioned." },
            hasSkill: { type: Type.BOOLEAN, description: "True if any specific professional skills are mentioned." }
          },
          required: ["hasDegree", "hasCertification", "hasSkill"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const parsed = JSON.parse(text);
    
    return {
      age: parsed.age || 0,
      hasDegree: parsed.hasDegree || false,
      hasCertification: parsed.hasCertification || false,
      hasSkill: parsed.hasSkill || false,
      rawText: resumeText
    };

  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    // Fallback on error
    return {
      age: null,
      hasDegree: null,
      hasCertification: null,
      hasSkill: null,
      rawText: resumeText
    };
  }
};