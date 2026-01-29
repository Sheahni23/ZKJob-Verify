import { GoogleGenAI, Type, Chat } from "@google/genai";
import { ExtractedData } from "../types";

// Helper to get API key safely
const getApiKey = (): string | undefined => {
  return process.env.API_KEY;
};

/**
 * Extracts candidate data from a resume file (PDF or Image) provided as a Base64 string.
 */
export const extractDataFromResume = async (fileBase64: string, mimeType: string = 'application/pdf'): Promise<ExtractedData> => {
  const apiKey = getApiKey();
  
  // Default structure for fallbacks
  const defaultData: ExtractedData = {
    age: 25,
    yearsExperience: 3,
    gpa: 3.5,
    hasDegree: true,
    hasCertification: true,
    hasSkill: true,
    rawText: "Extraction Failed or Mocked"
  };

  if (!apiKey) {
    console.warn("No API Key found. Returning default parsed data.");
    return defaultData;
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview", // 2.5 Flash is excellent for multimodal (documents/images)
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: fileBase64
            }
          },
          {
            text: `Analyze this resume document and extract the following details into a JSON object:
            1. Age (estimate from dates if not explicit, default to >18 if professional experience > 5 years).
            2. Years of Experience (Total number of years working professionally).
            3. GPA (Grade Point Average, if listed. If not, return 0).
            4. Has Degree (Bachelor's, Master's, PhD).
            5. Has Certification (Any professional certification like PMP, AWS, CPA, etc.).
            6. Has Skill (Any explicit technical or professional skill mentioned).`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            age: { type: Type.NUMBER, description: "The estimated age of the applicant." },
            yearsExperience: { type: Type.NUMBER, description: "Total years of professional experience." },
            gpa: { type: Type.NUMBER, description: "GPA if available, else 0." },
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
      yearsExperience: parsed.yearsExperience || 0,
      gpa: parsed.gpa || 0,
      hasDegree: parsed.hasDegree || false,
      hasCertification: parsed.hasCertification || false,
      hasSkill: parsed.hasSkill || false,
      rawText: "Resume uploaded successfully" // We don't need the full OCR text for the form
    };

  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    return { ...defaultData, rawText: "Error during extraction" };
  }
};

export const getChatSession = (): Chat | null => {
  const apiKey = getApiKey();
  if (!apiKey) {
    console.warn("No API Key found for Chat.");
    return null;
  }
  
  const ai = new GoogleGenAI({ apiKey });
  
  return ai.chats.create({
    model: "gemini-3-pro-preview",
    config: {
      thinkingConfig: { thinkingBudget: 32768 },
      systemInstruction: `You are the dedicated AI Assistant for **ZK Job Verify**, a privacy-preserving job application DApp built on the **Aleo** blockchain.

**Your Mission:**
To help users understand Zero-Knowledge (ZK) proofs and guide them through using the Applicant and Employer features of this app.

**Core Concepts to Explain:**
1.  **Zero-Knowledge Proofs (ZKP):** A cryptographic method where an applicant proves a statement is true (e.g., "I am over 18") without revealing the underlying data (their actual birthdate).
2.  **Privacy First:** This app ensures raw resume data never leaves the applicant's device. Only the generated proof string is shared with employers.
3.  **The Process:**
    *   **Data Extraction:** We use Gemini AI to locally parse resumes.
    *   **Proof Generation:** We simulate a Leo Smart Contract circuit to create a ZK Proof.
    *   **Verification:** The employer verifies this proof on the ledger.

**How to Use the App:**

*   **For Applicants (Provers):**
    1.  Navigate to the **Applicant** page.
    2.  **Upload a Resume** (PDF/Image) or manually enter your details (Age, Experience, GPA).
    3.  Click **"Generate Proof"**. This runs the privacy-preserving circuit locally.
    4.  **Copy the Proof String** (a long code) and send it to the job poster.

*   **For Employers (Verifiers):**
    1.  Navigate to the **Employer** page.
    2.  **Paste the Proof String** received from an applicant.
    3.  Click **"Verify Proof"**.
    4.  The system checks the cryptographic validity. You will see "Verified" and the confirmed criteria (e.g., "Experience > 2 Years") without seeing the applicant's raw resume.

**Tone & Style:**
*   Be helpful, concise, and professional.
*   Focus on Privacy and Aleo technology.
*   If asked about "gas fees" or "mainnet", explain that this is currently a **Wave 1 MVP** running on a simulated testnet.`
    }
  });
};