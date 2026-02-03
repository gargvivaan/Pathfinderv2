import { NextRequest, NextResponse } from "next/server";
import { generateWithGemini } from "@/lib/ai/gemini";
import {
  HOBBY_ROADMAP_SYSTEM_PROMPT,
  generateHobbyUserPrompt,
} from "@/lib/ai/prompts";
import type { HobbyRoadmap, Level, LevelName } from "@/types/hobby";

interface GenerateHobbyRequest {
  hobby: string;
  level?: LevelName;
  apiKey?: string;
}

interface GeneratedRoadmapData {
  levels: Level[];
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = (await request.json()) as GenerateHobbyRequest;
    const { hobby, level, apiKey } = body;

    if (!hobby || typeof hobby !== "string" || hobby.trim().length === 0) {
      return NextResponse.json(
        { error: "Hobby name is required" },
        { status: 400 }
      );
    }

    // If no user-provided API key, check if we have mock data for this hobby
    if (!apiKey) {
      // Check if we have predefined mock data (not generic fallback)
      if (!hasPredefinedMockData(hobby)) {
        return NextResponse.json(
          { 
            error: "API key required",
            message: "Please add your Google Gemini API key in Settings to generate a roadmap for this hobby. You can get a free API key at https://aistudio.google.com/app/apikey"
          },
          { status: 403 }
        );
      }
      // Generate and return mock data for supported hobbies
      return NextResponse.json(generateMockRoadmap(hobby));
    }

    // Generate roadmap with Gemini using user's API key
    const userPrompt = generateHobbyUserPrompt(hobby.trim(), level);
    const result = await generateWithGemini<GeneratedRoadmapData>(
      HOBBY_ROADMAP_SYSTEM_PROMPT,
      userPrompt,
      { apiKey }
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
 * Check if we have predefined mock data for a hobby (not generic fallback)
 */
function hasPredefinedMockData(hobby: string): boolean {
  const hobbyLower = hobby.toLowerCase();
  const predefinedHobbies = ["guitar", "oil painting", "chess", "coding", "painting", "programming"];
  
  // Check exact match
  if (predefinedHobbies.includes(hobbyLower)) {
    return true;
  }
  
  // Check partial matches
  const matchedKey = predefinedHobbies.find(key => hobbyLower.includes(key) || key.includes(hobbyLower));
  return !!matchedKey;
}

/**
 * Generate mock roadmap data for development/demo
 * Uses progression-based tasks with contextual search queries (hobby + specific skill + level)
 */
function generateMockRoadmap(hobby: string): HobbyRoadmap {
  const hobbyLower = hobby.toLowerCase();
  const levelLower = (name: string) => name.toLowerCase();

  // Define skills for different hobbies
  const skillSets: Record<string, { beginner: string[], intermediate: string[], pro: string[] } | string> = {
    "guitar": {
      beginner: [
        "Holding the guitar and pick",
        "Basic open chords (A, E, D)",
        "Strumming patterns",
        "Reading tablature",
        "First simple song",
      ],
      intermediate: [
        "Barre chords",
        "Major and minor scales",
        "Fingerpicking basics",
        "Hammer-ons and pull-offs",
        "Improvisation basics",
      ],
      pro: [
        "Advanced music theory",
        "Complex solos and shredding",
        "Modal playing",
        "Composition and songwriting",
        "Performance techniques",
      ],
    },
    "oil painting": {
      beginner: [
        "Equipment and setup",
        "Basic brush strokes",
        "Color mixing fundamentals",
        "Form and composition",
        "First practice project",
      ],
      intermediate: [
        "Intermediate techniques",
        "Combining skills",
        "Common mistakes to avoid",
        "Speed and efficiency",
        "Intermediate showcase project",
      ],
      pro: [
        "Advanced techniques",
        "Personal style development",
        "Troubleshooting and refinement",
        "Mastery concepts",
        "Final showcase project",
      ],
    },
    "chess": {
      beginner: [
        "Board setup and piece movement",
        "Basic rules and value of pieces",
        "Checkmate patterns",
        "Opening principles",
        "Basic tactics (fork, pin, skewer)",
      ],
      intermediate: [
        "Intermediate tactics and combinations",
        "Positional understanding",
        "Endgame basics",
        "Analyzing your games",
        "Opening repertoire",
      ],
      pro: [
        "Advanced strategic concepts",
        "Complex endgame theory",
        "Grandmaster game analysis",
        "Calculation and visualization",
        "Tournament preparation",
      ],
    },
    "coding": {
      beginner: [
        "Setting up development environment",
        "Variables and data types",
        "Control flow (loops, conditionals)",
        "Functions and modularity",
        "First script project",
      ],
      intermediate: [
        "Object-oriented programming",
        "Data structures and algorithms",
        "Working with APIs",
        "Version control (Git)",
        "Building a small application",
      ],
      pro: [
        "System design and architecture",
        "Advanced algorithms",
        "Performance optimization",
        "Security best practices",
        "Deploying scalable applications",
      ],
    },
    // Add aliases
    "painting": "oil painting",
    "programming": "coding",
  };

  // Resolve skill set
  let selectedSkills = skillSets[hobbyLower];

  // Handle aliases or partial matches if exact match fails
  if (!selectedSkills) {
    const matchedKey = Object.keys(skillSets).find(key => hobbyLower.includes(key) || key.includes(hobbyLower));
    if (matchedKey) {
      const value = skillSets[matchedKey];
      if (typeof value === 'string') {
        selectedSkills = skillSets[value];
      } else {
        selectedSkills = value;
      }
    }
  }

  // Fallback if no match found
  if (!selectedSkills) {
    selectedSkills = {
      beginner: [
        `Basics of ${hobby}`,
        `Essential tools for ${hobby}`,
        `First steps in ${hobby}`,
        `Foundational techniques`,
        `Simple ${hobby} project`,
      ],
      intermediate: [
        `Intermediate ${hobby} concepts`,
        `Refining your technique`,
        `Common challenges in ${hobby}`,
        `Increasing complexity`,
        `Intermediate ${hobby} project`,
      ],
      pro: [
        `Advanced ${hobby} mastery`,
        `Professional techniques`,
        `Developing unique style`,
        `Complex ${hobby} challenges`,
        `Masterpiece project`,
      ],
    };
  }

  const createTasks = (skills: string[], levelName: string) =>
    skills.map((skill, i) => {
      // Query = hobby + THIS exact task skill + level (specific to this step)
      const searchQuery = `${hobby} ${skill} ${levelLower(levelName)} tutorial`;
      return {
        progression: i + 1,
        title: skill,
        description: `Focus on ${skill.toLowerCase()}. This step builds on previous progress and prepares you for the next stage.`,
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
        dailyTasks: createTasks((selectedSkills as { beginner: string[] }).beginner, "Beginner"),
      })),
    },
    {
      name: "Intermediate",
      weeks: [5, 6, 7, 8].map((weekNum) => ({
        weekNumber: weekNum,
        theme: `Week ${weekNum}: ${weekNum === 5 ? "Expanding Techniques" : weekNum === 6 ? "Style Development" : weekNum === 7 ? "Complex Projects" : "Intermediate Showcase"}`,
        dailyTasks: createTasks((selectedSkills as { intermediate: string[] }).intermediate, "Intermediate"),
      })),
    },
    {
      name: "Pro",
      weeks: [9, 10, 11, 12].map((weekNum) => ({
        weekNumber: weekNum,
        theme: `Week ${weekNum}: ${weekNum === 9 ? "Advanced Techniques" : weekNum === 10 ? "Personal Style" : weekNum === 11 ? "Portfolio Building" : "Mastery Project"}`,
        dailyTasks: createTasks((selectedSkills as { pro: string[] }).pro, "Pro"),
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
