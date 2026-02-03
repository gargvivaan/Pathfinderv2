import { NextRequest, NextResponse } from "next/server";
import { generateWithGemini } from "@/lib/ai/gemini";
import { HOBBY_CHAT_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import type { HobbyRoadmap } from "@/types/hobby";

interface ChatRequest {
    message: string;
    roadmap: HobbyRoadmap;
    apiKey?: string;
}

interface ChatResponse {
    answer: string;
    updatedRoadmap?: HobbyRoadmap;
}

export async function POST(request: NextRequest) {
    try {
        const body = (await request.json()) as ChatRequest;
        const { message, roadmap, apiKey } = body;

        if (!message || !roadmap) {
            return NextResponse.json(
                { error: "Message and roadmap are required" },
                { status: 400 }
            );
        }

        // Check if user-provided API key exists
        if (!apiKey) {
            return NextResponse.json({
                answer: "Please add your Google Gemini API key in Settings to enable AI features. You can get one free at aistudio.google.com",
            });
        }

        // Construct the user prompt
        const userPrompt = `
Current Roadmap Context:
Hobby: ${roadmap.hobbyName}
Level: ${roadmap.levels.find(l => l.weeks.some(w => w.weekNumber === roadmap.currentWeek))?.name}
Current Week: ${roadmap.currentWeek}

User Message: "${message}"

Current Roadmap JSON:
${JSON.stringify(roadmap)}

Respond with a JSON object containing "answer" and optional "updatedRoadmap".
`;

        const result = await generateWithGemini<ChatResponse>(
            HOBBY_CHAT_SYSTEM_PROMPT,
            userPrompt,
            { apiKey }
        );

        if (!result.success || !result.data) {
            console.error("Gemini chat generation failed:", result.error);
            // Return a more helpful error message
            return NextResponse.json({
                answer: `Sorry, there was an issue with the AI: ${result.error || "Unknown error"}. Please check that your API key is valid.`,
            });
        }

        return NextResponse.json(result.data);
    } catch (error) {
        console.error("Error in hobby chat:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
