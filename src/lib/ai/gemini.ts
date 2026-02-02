import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize the Gemini client
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "");

export interface GenerationResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Generate a response from Gemini with JSON output
 */
export async function generateWithGemini<T>(
  systemPrompt: string,
  userPrompt: string
): Promise<GenerationResult<T>> {
  try {
    if (!process.env.GOOGLE_API_KEY) {
      throw new Error("GOOGLE_API_KEY is not configured");
    }

    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      systemInstruction: systemPrompt
    });

    const result = await model.generateContent(userPrompt);
    const response = await result.response;
    const text = response.text();

    // Parse the JSON from the response
    let jsonString = text;
    
    // Gemini often wraps JSON in markdown code blocks
    const jsonMatch = jsonString.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonString = jsonMatch[1].trim();
    } else {
      // Sometimes it might not have code blocks but just be text
      jsonString = jsonString.trim();
    }

    const data = JSON.parse(jsonString) as T;

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error("Gemini generation error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}

/**
 * Check if the API key is configured
 */
export function isGeminiKeyConfigured(): boolean {
  return !!process.env.GOOGLE_API_KEY;
}
