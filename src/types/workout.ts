export type WorkoutGoal = "Muscle" | "Cardio" | "Flexibility";
export type WorkoutLevel = "Beginner" | "Intermediate" | "Advanced";

export interface WorkoutPlan {
  id: string;
  goal: WorkoutGoal;
  level: WorkoutLevel;
  equipment: string[];
  weeklySchedule: WorkoutDay[];
  createdAt: Date;
  weekNumber: number;
}

export interface WorkoutDay {
  day: string;
  exercises: Exercise[];
  completed: boolean;
}

export interface Exercise {
  name: string;
  sets?: number;
  reps?: string;
  rest?: string;
  notes?: string;
}
