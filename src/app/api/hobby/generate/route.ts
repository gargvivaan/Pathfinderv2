import { NextRequest, NextResponse } from "next/server";
import { generateWithGemini, isGeminiKeyConfigured } from "@/lib/ai/gemini";
import {
  HOBBY_ROADMAP_SYSTEM_PROMPT,
  generateHobbyUserPrompt,
} from "@/lib/ai/prompts";
import type { HobbyRoadmap, Level, LevelName } from "@/types/hobby";

interface GenerateHobbyRequest {
  hobby: string;
  level?: LevelName;
}

interface GeneratedRoadmapData {
  levels: Level[];
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = (await request.json()) as GenerateHobbyRequest;
    const { hobby, level } = body;

    if (!hobby || typeof hobby !== "string" || hobby.trim().length === 0) {
      return NextResponse.json(
        { error: "Hobby name is required" },
        { status: 400 }
      );
    }

    // Check if API key is configured
    if (!isGeminiKeyConfigured()) {
      // Return mock data for development/demo purposes
      return NextResponse.json(generateMockRoadmap(hobby));
    }

    // Generate roadmap with Gemini
    const userPrompt = generateHobbyUserPrompt(hobby.trim(), level);
    const result = await generateWithGemini<GeneratedRoadmapData>(
      HOBBY_ROADMAP_SYSTEM_PROMPT,
      userPrompt
    );

    if (!result.success || !result.data) {
      console.error("Gemini generation failed:", result.error);
      // Fall back to mock data on failure
      return NextResponse.json(generateMockRoadmap(hobby));
    }

    // Build the full roadmap object
    const roadmap: HobbyRoadmap = {
      id: `hobby-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      hobbyName: hobby.trim(),
      createdAt: new Date(),
      levels: result.data.levels,
      currentWeek: 1,
      completed: false,
    };

    return NextResponse.json(roadmap);
  } catch (error) {
    console.error("Error in hobby generation:", error);
    return NextResponse.json(
      { error: "Failed to generate roadmap" },
      { status: 500 }
    );
  }
}

/**
 * Generate mock roadmap data for development/demo
 * Uses progression-based tasks with contextual search queries (hobby + specific skill + level)
 */
function generateMockRoadmap(hobby: string): HobbyRoadmap {
  const hobbyLower = hobby.toLowerCase();
  const levelLower = (name: string) => name.toLowerCase();

  // Each skill = exact task. Query uses THIS task's skill, not a generic one.
  const beginnerSkills = [
    "Equipment and setup",
    "Basic brush strokes",
    "Color mixing fundamentals",
    "Form and composition",
    "First practice project",
  ];

  const intermediateSkills = [
    "Intermediate techniques",
    "Combining skills",
    "Common mistakes to avoid",
    "Speed and efficiency",
    "Intermediate showcase project",
  ];

  const proSkills = [
    "Advanced techniques",
    "Personal style development",
    "Troubleshooting and refinement",
    "Mastery concepts",
    "Final showcase project",
  ];

  const createTasks = (skills: string[], levelName: string) =>
    skills.map((skill, i) => {
      // Query = hobby + THIS exact task skill + level (specific to this step)
      const searchQuery = `${hobby} ${skill} ${levelLower(levelName)} tutorial`;
      return {
        progression: i + 1,
        title: skill,
        description: `Focus on ${skill.toLowerCase()} for ${hobbyLower}. This step builds on previous progress and prepares you for the next stage.`,
        resources: [
          {
            type: "youtube" as const,
            title: `${skill} tutorial`,
            query: searchQuery,
            description: `Tutorial for ${skill.toLowerCase()} at ${levelLower(levelName)} level.`,
            estimatedTime: "15 min",
          },
          {
            type: "practice" as const,
            query: `Practice ${skill.toLowerCase()} for 20 minutes`,
            description: `Hands-on practice to build muscle memory for this specific skill.`,
            estimatedTime: "20 min",
          },
      ],
      completed: false,
    };
    });

  const levels: Level[] = [
    {
      name: "Beginner",
      weeks: [1, 2, 3, 4].map((weekNum) => ({
        weekNumber: weekNum,
        theme: `Week ${weekNum}: ${weekNum === 1 ? "Getting Started" : weekNum === 2 ? "Building Foundation" : weekNum === 3 ? "Developing Skills" : "First Milestone Project"}`,
        dailyTasks: createTasks(beginnerSkills, "Beginner"),
      })),
    },
    {
      name: "Intermediate",
      weeks: [5, 6, 7, 8].map((weekNum) => ({
        weekNumber: weekNum,
        theme: `Week ${weekNum}: ${weekNum === 5 ? "Expanding Techniques" : weekNum === 6 ? "Style Development" : weekNum === 7 ? "Complex Projects" : "Intermediate Showcase"}`,
        dailyTasks: createTasks(intermediateSkills, "Intermediate"),
      })),
    },
    {
      name: "Pro",
      weeks: [9, 10, 11, 12].map((weekNum) => ({
        weekNumber: weekNum,
        theme: `Week ${weekNum}: ${weekNum === 9 ? "Advanced Techniques" : weekNum === 10 ? "Personal Style" : weekNum === 11 ? "Portfolio Building" : "Mastery Project"}`,
        dailyTasks: createTasks(proSkills, "Pro"),
      })),
    },
  ];

  return {
    id: `hobby-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
    hobbyName: hobby,
    createdAt: new Date(),
    levels,
    currentWeek: 1,
    completed: false,
  };
}
