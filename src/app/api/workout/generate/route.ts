import { NextRequest, NextResponse } from "next/server";
import { generateWithGemini, isGeminiKeyConfigured } from "@/lib/ai/gemini";
import {
  WORKOUT_PLAN_SYSTEM_PROMPT,
  generateWorkoutUserPrompt,
} from "@/lib/ai/prompts";
import type { WorkoutPlan, WorkoutDay, WorkoutGoal, WorkoutLevel } from "@/types/workout";

interface GenerateWorkoutRequest {
  goal: WorkoutGoal;
  level: WorkoutLevel;
  equipment: string[];
}

interface GeneratedWorkoutData {
  weeklySchedule: WorkoutDay[];
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = (await request.json()) as GenerateWorkoutRequest;
    const { goal, level, equipment } = body;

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

    // Check if API key is configured
    if (!isGeminiKeyConfigured()) {
      // Return mock data for development/demo purposes
      return NextResponse.json(generateMockWorkoutPlan(goal, level, equipment));
    }

    // Generate workout plan with Gemini
    const userPrompt = generateWorkoutUserPrompt(goal, level, equipment);
    const result = await generateWithGemini<GeneratedWorkoutData>(
      WORKOUT_PLAN_SYSTEM_PROMPT,
      userPrompt
    );

    if (!result.success || !result.data) {
      console.error("Gemini generation failed:", result.error);
      // Fall back to mock data on failure
      return NextResponse.json(generateMockWorkoutPlan(goal, level, equipment));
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

/**
 * Generate mock workout plan for development/demo
 */
function generateMockWorkoutPlan(
  goal: WorkoutGoal,
  level: WorkoutLevel,
  equipment: string[]
): WorkoutPlan {
  const hasWeights = equipment.some((e) =>
    ["Dumbbells", "Barbell", "Bench"].includes(e)
  );
  const hasBands = equipment.includes("Resistance Bands");
  const hasPullupBar = equipment.includes("Pull-up Bar");

  // Define exercises based on available equipment
  const getExercises = (muscleGroup: string): WorkoutDay["exercises"] => {
    const exercises: WorkoutDay["exercises"] = [];
    
    // Rep ranges based on goal
    const reps = goal === "Muscle" ? "8-12" : goal === "Cardio" ? "15-20" : "30 sec hold";
    const sets = goal === "Muscle" ? 4 : 3;
    const rest = goal === "Muscle" ? "90s" : goal === "Cardio" ? "30s" : "60s";

    switch (muscleGroup) {
      case "Push":
        exercises.push(
          { name: "Push-ups", sets, reps, rest, notes: "Keep core tight, full range of motion" }
        );
        if (hasWeights) {
          exercises.push(
            { name: "Dumbbell Shoulder Press", sets, reps, rest, notes: "Control the descent" },
            { name: "Dumbbell Chest Press", sets, reps, rest, notes: "Squeeze at the top" }
          );
        }
        if (hasBands) {
          exercises.push(
            { name: "Band Chest Flyes", sets, reps, rest, notes: "Focus on the squeeze" }
          );
        }
        break;

      case "Pull":
        if (hasPullupBar) {
          exercises.push(
            { name: "Pull-ups", sets, reps: level === "Beginner" ? "5-8" : reps, rest, notes: "Use assisted variations if needed" }
          );
        }
        if (hasWeights) {
          exercises.push(
            { name: "Dumbbell Rows", sets, reps, rest, notes: "Pull to hip, squeeze shoulder blade" },
            { name: "Dumbbell Curls", sets, reps, rest, notes: "No swinging" }
          );
        }
        if (hasBands) {
          exercises.push(
            { name: "Band Pull-aparts", sets, reps, rest, notes: "Squeeze shoulder blades together" }
          );
        }
        exercises.push(
          { name: "Superman Holds", sets, reps: "30 sec", rest, notes: "Squeeze glutes and back" }
        );
        break;

      case "Legs":
        exercises.push(
          { name: "Bodyweight Squats", sets, reps, rest, notes: "Depth below parallel" }
        );
        if (hasWeights) {
          exercises.push(
            { name: "Goblet Squats", sets, reps, rest, notes: "Keep chest up" },
            { name: "Romanian Deadlifts", sets, reps, rest, notes: "Feel the hamstring stretch" }
          );
        }
        exercises.push(
          { name: "Walking Lunges", sets, reps: "10 each leg", rest, notes: "Control the descent" },
          { name: "Glute Bridges", sets, reps, rest, notes: "Squeeze at the top" }
        );
        break;

      case "Core":
        exercises.push(
          { name: "Plank", sets: 3, reps: "45 sec", rest: "30s", notes: "Keep body in straight line" },
          { name: "Dead Bug", sets: 3, reps: "10 each side", rest: "30s", notes: "Keep lower back pressed to floor" },
          { name: "Mountain Climbers", sets: 3, reps: "20 each side", rest: "30s", notes: "Keep hips level" }
        );
        break;

      case "Mobility":
        exercises.push(
          { name: "World's Greatest Stretch", sets: 2, reps: "5 each side", rest: "30s", notes: "Hold each position" },
          { name: "Hip Flexor Stretch", sets: 2, reps: "30 sec each", rest: "15s", notes: "Squeeze glute of back leg" },
          { name: "Cat-Cow", sets: 2, reps: "10", rest: "15s", notes: "Breathe with the movement" },
          { name: "Pigeon Pose", sets: 2, reps: "45 sec each", rest: "15s", notes: "Relax into the stretch" }
        );
        break;
    }

    return exercises;
  };

  // Create weekly schedule based on level
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const weeklySchedule: WorkoutDay[] = [];

  if (goal === "Flexibility") {
    // Mobility-focused schedule
    days.forEach((day) => {
      if (["Monday", "Wednesday", "Friday", "Sunday"].includes(day)) {
        weeklySchedule.push({
          day,
          exercises: getExercises("Mobility"),
          completed: false,
        });
      } else {
        weeklySchedule.push({ day, exercises: [], completed: false });
      }
    });
  } else {
    // Strength/Cardio schedule
    const schedule =
      level === "Beginner"
        ? { Monday: "Push", Wednesday: "Pull", Friday: "Legs" }
        : level === "Intermediate"
        ? { Monday: "Push", Tuesday: "Pull", Thursday: "Legs", Friday: "Push", Saturday: "Core" }
        : { Monday: "Push", Tuesday: "Pull", Wednesday: "Legs", Thursday: "Core", Friday: "Push", Saturday: "Pull" };

    days.forEach((day) => {
      const muscleGroup = schedule[day as keyof typeof schedule];
      if (muscleGroup) {
        weeklySchedule.push({
          day,
          exercises: getExercises(muscleGroup),
          completed: false,
        });
      } else {
        weeklySchedule.push({ day, exercises: [], completed: false });
      }
    });
  }

  return {
    id: `workout-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
    goal,
    level,
    equipment,
    weeklySchedule,
    createdAt: new Date(),
    weekNumber: 1,
  };
}
