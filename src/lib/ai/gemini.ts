import { GoogleGenerativeAI } from "@google/generative-ai";

export interface GenerationResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface GenerationOptions {
  apiKey: string;
}

/**
 * Generate a response from Gemini with JSON output
 * Requires a user-provided API key
 */
export async function generateWithGemini<T>(
  systemPrompt: string,
  userPrompt: string,
  options: GenerationOptions
): Promise<GenerationResult<T>> {
  try {
    if (!options.apiKey) {
      throw new Error("API key is required. Please add your API key in Settings.");
    }

    // Create client with user's API key
    const genAI = new GoogleGenerativeAI(options.apiKey);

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
