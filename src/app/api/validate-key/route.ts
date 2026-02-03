import { NextRequest, NextResponse } from "next/server";
import { generateWithGemini } from "@/lib/ai/gemini";

interface ValidateRequest {
    apiKey: string;
}

export async function POST(request: NextRequest) {
    try {
        const body = (await request.json()) as ValidateRequest;
        const { apiKey } = body;

        if (!apiKey) {
            return NextResponse.json(
                { valid: false, error: "API key is required" },
                { status: 400 }
            );
        }

        // Try a simple generation to validate the key
        const result = await generateWithGemini<{ response: string }>(
            "You are a validation bot. Respond with valid JSON: { \"response\": \"ok\" }",
            "Validate this key",
            { apiKey }
        );

        if (result.success) {
            return NextResponse.json({ valid: true });
        } else {
            return NextResponse.json({
                valid: false,
                error: result.error || "Failed to validate API key"
            });
        }
    } catch (error) {
        console.error("Validation error:", error);
        return NextResponse.json(
            { valid: false, error: "Internal server error" },
            { status: 500 }
        );
    }
}
