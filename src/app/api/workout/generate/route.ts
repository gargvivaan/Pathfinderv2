import { NextRequest, NextResponse } from "next/server";
import { generateWithGemini } from "@/lib/ai/gemini";
import {
  WORKOUT_PLAN_SYSTEM_PROMPT,
  generateWorkoutUserPrompt,
} from "@/lib/ai/prompts";
import type { WorkoutPlan, WorkoutDay, WorkoutGoal, WorkoutLevel } from "@/types/workout";

interface GenerateWorkoutRequest {
  goal: WorkoutGoal;
  level: WorkoutLevel;
  equipment: string[];
  apiKey?: string;
}

interface GeneratedWorkoutData {
  weeklySchedule: WorkoutDay[];
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = (await request.json()) as GenerateWorkoutRequest;
    const { goal, level, equipment, apiKey } = body;

    // Validation
    if (!goal || !["Muscle", "Cardio", "Flexibility"].includes(goal)) {
      return NextResponse.json(
        { error: "Valid goal is required (Muscle, Cardio, or Flexibility)" },
        { status: 400 }
      );
    }

    if (!level || !["Beginner", "Intermediate", "Advanced"].includes(level)) {
      return NextResponse.json(
        { error: "Valid level is required (Beginner, Intermediate, or Advanced)" },
        { status: 400 }
      );
    }

    if (!equipment || !Array.isArray(equipment) || equipment.length === 0) {
      return NextResponse.json(
        { error: "At least one equipment option is required" },
        { status: 400 }
      );
    }

    // Require API key for workout generation (no predefined mock data)
    if (!apiKey) {
      return NextResponse.json(
        { 
          error: "API key required",
          message: "Please add your Google Gemini API key in Settings to generate a workout plan. You can get a free API key at https://aistudio.google.com/app/apikey"
        },
        { status: 403 }
      );
    }

    // Generate workout plan with Gemini using user's API key
    const userPrompt = generateWorkoutUserPrompt(goal, level, equipment);
    const result = await generateWithGemini<GeneratedWorkoutData>(
      WORKOUT_PLAN_SYSTEM_PROMPT,
      userPrompt,
      { apiKey }
    );

    if (!result.success || !result.data) {
      console.error("Gemini generation failed:", result.error);
      return NextResponse.json(
        { 
          error: "Generation failed",
          message: result.error || "Failed to generate workout plan. Please check your API key and try again."
        },
        { status: 500 }
      );
    }

    // Build the full workout plan object
    const workoutPlan: WorkoutPlan = {
      id: `workout-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      goal,
      level,
      equipment,
      weeklySchedule: result.data.weeklySchedule.map((day) => ({
        ...day,
        completed: false,
      })),
      createdAt: new Date(),
      weekNumber: 1,
    };

    return NextResponse.json(workoutPlan);
  } catch (error) {
    console.error("Error in workout generation:", error);
    return NextResponse.json(
      { error: "Failed to generate workout plan" },
      { status: 500 }
    );
  }
}
