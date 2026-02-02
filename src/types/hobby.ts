export type LevelName = "Beginner" | "Intermediate" | "Pro";

export interface HobbyRoadmap {
  id: string;
  hobbyName: string;
  createdAt: Date;
  levels: Level[];
  currentWeek: number;
  completed: boolean;
}

export interface Level {
  name: LevelName;
  weeks: Week[];
}

export interface Week {
  weekNumber: number;
  theme: string;
  dailyTasks: DailyTask[];
}

export interface DailyTask {
  progression: number; // Step order in the learning path (1, 2, 3...)
  title: string;
  description: string;
  resources: Resource[];
  completed: boolean;
}

export interface Resource {
  type: "youtube" | "article" | "practice" | "website" | "course";
  title?: string; // Specific title/name of the resource
  url?: string; // Direct URL to the resource (preferred)
  query?: string; // Search query contextual to this progression step (hobby + specific skill + level)
  description?: string; // Why this resource is optimal for this step
  estimatedTime: string;
}
