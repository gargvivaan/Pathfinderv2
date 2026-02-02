import Anthropic from "@anthropic-ai/sdk";

// Initialize the Anthropic client
// The API key should be set in the environment variable ANTHROPIC_API_KEY
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || "",
});

export interface GenerationResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Generate a response from Claude with JSON output
 */
export async function generateWithClaude<T>(
  systemPrompt: string,
  userPrompt: string,
  maxTokens: number = 4096
): Promise<GenerationResult<T>> {
  try {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error("ANTHROPIC_API_KEY is not configured");
    }

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: userPrompt,
        },
      ],
    });

    // Extract text content from the response
    const textContent = response.content.find((block) => block.type === "text");
    if (!textContent || textContent.type !== "text") {
      throw new Error("No text content in response");
    }

    // Parse the JSON from the response
    // Claude sometimes wraps JSON in markdown code blocks, so we need to extract it
    let jsonString = textContent.text;
    
    // Remove markdown code blocks if present
    const jsonMatch = jsonString.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonString = jsonMatch[1].trim();
    }

    // Parse the JSON
    const data = JSON.parse(jsonString) as T;

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error("Claude generation error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}

/**
 * Check if the API key is configured
 */
export function isApiKeyConfigured(): boolean {
  return !!process.env.ANTHROPIC_API_KEY;
}
