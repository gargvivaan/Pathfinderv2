import { NextRequest, NextResponse } from "next/server";
import { generateWithGemini } from "@/lib/ai/gemini";
import {
  PROGRESSIVE_OVERLOAD_SYSTEM_PROMPT,
  generateProgressiveOverloadPrompt,
} from "@/lib/ai/prompts";
import type { WorkoutPlan, WorkoutDay } from "@/types/workout";

interface ProgressRequest {
  plan: WorkoutPlan;
  apiKey?: string;
}

interface GeneratedProgressData {
  weeklySchedule: WorkoutDay[];
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = (await request.json()) as ProgressRequest;
    const { plan, apiKey } = body;

    if (!plan || !plan.weeklySchedule) {
      return NextResponse.json(
        { error: "Valid workout plan is required" },
        { status: 400 }
      );
    }

    // Require API key for workout progression
    if (!apiKey) {
      return NextResponse.json(
        { 
          error: "API key required",
          message: "Please add your Google Gemini API key in Settings to generate the next week's workout plan. You can get a free API key at https://aistudio.google.com/app/apikey"
        },
        { status: 403 }
      );
    }

    // Generate progressed workout with Gemini using user's API key
    const currentPlanJson = JSON.stringify(
      { weeklySchedule: plan.weeklySchedule },
      null,
      2
    );
    const userPrompt = generateProgressiveOverloadPrompt(
      currentPlanJson,
      plan.weekNumber
    );

    const result = await generateWithGemini<GeneratedProgressData>(
      PROGRESSIVE_OVERLOAD_SYSTEM_PROMPT,
      userPrompt,
      { apiKey }
    );

    if (!result.success || !result.data) {
      console.error("Gemini progression failed:", result.error);
      return NextResponse.json(
        { 
          error: "Progression failed",
          message: result.error || "Failed to generate next week's plan. Please check your API key and try again."
        },
        { status: 500 }
      );
    }

    // Build the updated workout plan
    const updatedPlan: WorkoutPlan = {
      ...plan,
      weeklySchedule: result.data.weeklySchedule.map((day) => ({
        ...day,
        completed: false,
      })),
      weekNumber: plan.weekNumber + 1,
    };

    return NextResponse.json(updatedPlan);
  } catch (error) {
    console.error("Error in workout progression:", error);
    return NextResponse.json(
      { error: "Failed to generate next week" },
      { status: 500 }
    );
  }
}
