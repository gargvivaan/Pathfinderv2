import type { HobbyRoadmap, DailyTask } from "@/types/hobby";
import type { WorkoutPlan, WorkoutDay } from "@/types/workout";

// Storage keys
const STORAGE_KEYS = {
  HOBBY_ROADMAPS: "pathfinder_hobby_roadmaps",
  WORKOUT_PLANS: "pathfinder_workout_plans",
  ACTIVE_HOBBY_ID: "pathfinder_active_hobby_id",
  ACTIVE_WORKOUT_ID: "pathfinder_active_workout_id",
} as const;

// Type guard to check if we're in the browser
function isBrowser(): boolean {
  return typeof window !== "undefined";
}

// Generic storage helpers
function getItem<T>(key: string, defaultValue: T): T {
  if (!isBrowser()) return defaultValue;
  
  try {
    const item = localStorage.getItem(key);
    if (!item) return defaultValue;
    return JSON.parse(item) as T;
  } catch {
    console.error(`Error reading ${key} from localStorage`);
    return defaultValue;
  }
}

function setItem<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing ${key} to localStorage:`, error);
  }
}

// ============ HOBBY ROADMAP STORAGE ============

/**
 * Save a hobby roadmap to localStorage
 */
export function saveHobbyRoadmap(roadmap: HobbyRoadmap): void {
  const roadmaps = getAllHobbyRoadmaps();
  const existingIndex = roadmaps.findIndex((r) => r.id === roadmap.id);
  
  if (existingIndex >= 0) {
    roadmaps[existingIndex] = roadmap;
  } else {
    roadmaps.push(roadmap);
  }
  
  setItem(STORAGE_KEYS.HOBBY_ROADMAPS, roadmaps);
  setItem(STORAGE_KEYS.ACTIVE_HOBBY_ID, roadmap.id);
}

/**
 * Get a hobby roadmap by ID
 */
export function getHobbyRoadmap(id: string): HobbyRoadmap | null {
  const roadmaps = getAllHobbyRoadmaps();
  return roadmaps.find((r) => r.id === id) || null;
}

/**
 * Get all hobby roadmaps
 */
export function getAllHobbyRoadmaps(): HobbyRoadmap[] {
  return getItem<HobbyRoadmap[]>(STORAGE_KEYS.HOBBY_ROADMAPS, []);
}

/**
 * Get the active hobby roadmap
 */
export function getActiveHobbyRoadmap(): HobbyRoadmap | null {
  const activeId = getItem<string | null>(STORAGE_KEYS.ACTIVE_HOBBY_ID, null);
  if (!activeId) return null;
  return getHobbyRoadmap(activeId);
}

/**
 * Set the active hobby ID
 */
export function setActiveHobbyId(id: string): void {
  setItem(STORAGE_KEYS.ACTIVE_HOBBY_ID, id);
}

/**
 * Update task completion status
 */
export function updateHobbyTaskCompletion(
  hobbyId: string,
  levelIndex: number,
  weekIndex: number,
  dayIndex: number,
  completed: boolean
): void {
  const roadmap = getHobbyRoadmap(hobbyId);
  if (!roadmap) return;

  const task = roadmap.levels[levelIndex]?.weeks[weekIndex]?.dailyTasks[dayIndex];
  if (task) {
    task.completed = completed;
    saveHobbyRoadmap(roadmap);
  }
}

/**
 * Get this week's hobby tasks for a roadmap (progression-based)
 */
export function getTodaysHobbyTasks(roadmap: HobbyRoadmap): DailyTask[] {
  let weekCounter = 0;

  for (const level of roadmap.levels) {
    for (const week of level.weeks) {
      weekCounter++;
      if (weekCounter === roadmap.currentWeek) {
        return week.dailyTasks;
      }
    }
  }

  return [];
}

/**
 * Delete a hobby roadmap
 */
export function deleteHobbyRoadmap(id: string): void {
  const roadmaps = getAllHobbyRoadmaps().filter((r) => r.id !== id);
  setItem(STORAGE_KEYS.HOBBY_ROADMAPS, roadmaps);
  
  // Clear active ID if it was the deleted roadmap
  const activeId = getItem<string | null>(STORAGE_KEYS.ACTIVE_HOBBY_ID, null);
  if (activeId === id) {
    setItem(STORAGE_KEYS.ACTIVE_HOBBY_ID, null);
  }
}

// ============ WORKOUT PLAN STORAGE ============

/**
 * Save a workout plan to localStorage
 */
export function saveWorkoutPlan(plan: WorkoutPlan): void {
  const plans = getAllWorkoutPlans();
  const existingIndex = plans.findIndex((p) => p.id === plan.id);
  
  if (existingIndex >= 0) {
    plans[existingIndex] = plan;
  } else {
    plans.push(plan);
  }
  
  setItem(STORAGE_KEYS.WORKOUT_PLANS, plans);
  setItem(STORAGE_KEYS.ACTIVE_WORKOUT_ID, plan.id);
}

/**
 * Get a workout plan by ID
 */
export function getWorkoutPlan(id: string): WorkoutPlan | null {
  const plans = getAllWorkoutPlans();
  return plans.find((p) => p.id === id) || null;
}

/**
 * Get all workout plans
 */
export function getAllWorkoutPlans(): WorkoutPlan[] {
  return getItem<WorkoutPlan[]>(STORAGE_KEYS.WORKOUT_PLANS, []);
}

/**
 * Get the active workout plan
 */
export function getActiveWorkoutPlan(): WorkoutPlan | null {
  const activeId = getItem<string | null>(STORAGE_KEYS.ACTIVE_WORKOUT_ID, null);
  if (!activeId) return null;
  return getWorkoutPlan(activeId);
}

/**
 * Set the active workout ID
 */
export function setActiveWorkoutId(id: string): void {
  setItem(STORAGE_KEYS.ACTIVE_WORKOUT_ID, id);
}

/**
 * Update workout day completion status
 */
export function updateWorkoutDayCompletion(
  planId: string,
  dayName: string,
  completed: boolean
): void {
  const plan = getWorkoutPlan(planId);
  if (!plan) return;

  const day = plan.weeklySchedule.find((d) => d.day === dayName);
  if (day) {
    day.completed = completed;
    saveWorkoutPlan(plan);
  }
}

/**
 * Get today's workout
 */
export function getTodaysWorkout(plan: WorkoutPlan): WorkoutDay | null {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const today = days[new Date().getDay()];
  
  return plan.weeklySchedule.find((d) => d.day === today) || null;
}

/**
 * Increment workout week number (for progressive overload)
 */
export function incrementWorkoutWeek(planId: string): void {
  const plan = getWorkoutPlan(planId);
  if (!plan) return;

  plan.weekNumber += 1;
  // Reset completion status for the new week
  plan.weeklySchedule.forEach((day) => {
    day.completed = false;
  });
  
  saveWorkoutPlan(plan);
}

/**
 * Delete a workout plan
 */
export function deleteWorkoutPlan(id: string): void {
  const plans = getAllWorkoutPlans().filter((p) => p.id !== id);
  setItem(STORAGE_KEYS.WORKOUT_PLANS, plans);
  
  // Clear active ID if it was the deleted plan
  const activeId = getItem<string | null>(STORAGE_KEYS.ACTIVE_WORKOUT_ID, null);
  if (activeId === id) {
    setItem(STORAGE_KEYS.ACTIVE_WORKOUT_ID, null);
  }
}

// ============ UTILITY FUNCTIONS ============

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Clear all Pathfinder data from localStorage
 */
export function clearAllData(): void {
  if (!isBrowser()) return;
  
  Object.values(STORAGE_KEYS).forEach((key) => {
    localStorage.removeItem(key);
  });
}
