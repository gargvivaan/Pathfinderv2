import { NextRequest, NextResponse } from "next/server";
import { generateWithGemini, isGeminiKeyConfigured } from "@/lib/ai/gemini";
import {
  PROGRESSIVE_OVERLOAD_SYSTEM_PROMPT,
  generateProgressiveOverloadPrompt,
} from "@/lib/ai/prompts";
import type { WorkoutPlan, WorkoutDay } from "@/types/workout";

interface ProgressRequest {
  plan: WorkoutPlan;
}

interface GeneratedProgressData {
  weeklySchedule: WorkoutDay[];
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = (await request.json()) as ProgressRequest;
    const { plan } = body;

    if (!plan || !plan.weeklySchedule) {
      return NextResponse.json(
        { error: "Valid workout plan is required" },
        { status: 400 }
      );
    }

    // Check if API key is configured
    if (!isGeminiKeyConfigured()) {
      // Return mock progressed data
      return NextResponse.json(generateMockProgress(plan));
    }

    // Generate progressed workout with Gemini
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
      userPrompt
    );

    if (!result.success || !result.data) {
      console.error("Gemini progression failed:", result.error);
      // Fall back to mock progression
      return NextResponse.json(generateMockProgress(plan));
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

/**
 * Generate mock progression for development/demo
 */
function generateMockProgress(plan: WorkoutPlan): WorkoutPlan {
  const progressedSchedule = plan.weeklySchedule.map((day) => {
    if (day.exercises.length === 0) {
      return { ...day, completed: false };
    }

    const progressedExercises = day.exercises.map((exercise) => {
      const newExercise = { ...exercise };

      // Add reps if it's a rep-based exercise
      if (exercise.reps && !exercise.reps.includes("sec")) {
        const repParts = exercise.reps.split("-");
        if (repParts.length === 2) {
          const low = parseInt(repParts[0]) + 1;
          const high = parseInt(repParts[1]) + 1;
          newExercise.reps = `${low}-${high}`;
        } else if (repParts.length === 1) {
          const current = parseInt(repParts[0]);
          if (!isNaN(current)) {
            newExercise.reps = `${current + 2}`;
          }
        }
      }

      // Reduce rest time slightly
      if (exercise.rest) {
        const restSeconds = parseInt(exercise.rest);
        if (!isNaN(restSeconds) && restSeconds > 30) {
          newExercise.rest = `${restSeconds - 5}s`;
        }
      }

      // Add a set every other week
      if (plan.weekNumber % 2 === 0 && exercise.sets && exercise.sets < 5) {
        newExercise.sets = exercise.sets + 1;
      }

      // Add progression note
      newExercise.notes = exercise.notes
        ? `${exercise.notes} (Week ${plan.weekNumber + 1} progression)`
        : `Week ${plan.weekNumber + 1} progression - aim for higher intensity`;

      return newExercise;
    });

    return {
      ...day,
      exercises: progressedExercises,
      completed: false,
    };
  });

  return {
    ...plan,
    weeklySchedule: progressedSchedule,
    weekNumber: plan.weekNumber + 1,
  };
}
