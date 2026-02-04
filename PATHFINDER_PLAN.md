# Pathfinder App - Implementation Plan

## Architecture Overview

```mermaid!!
graph TD
    User[User Interface]
    HobbySearch[Hobby Search Module]
    WorkoutGen[Workout Generator Module]
    Dashboard[Dashboard Hub]
    Checklist[Daily Checklist]
    ClaudeAPI[Claude AI API]
    LocalStore[LocalStorage]
    
    User --> HobbySearch
    User --> WorkoutGen
    User --> Dashboard
    User --> Checklist
    
    HobbySearch --> ClaudeAPI
    WorkoutGen --> ClaudeAPI
    ClaudeAPI --> LocalStore
    Dashboard --> LocalStore
    Checklist --> LocalStore
```

## Phase 1: Project Setup & Foundation

### 1.1 Initialize Next.js Project
- Create Next.js 14+ app with App Router
- Configure TypeScript
- Set up Tailwind CSS
- Install dependencies: `shadcn-ui`, `lucide-react`, `@anthropic-ai/sdk`
- Configure dark mode theme with Tailwind

### 1.2 Project Structure
```
app/
├── layout.tsx (root layout with dark mode)
├── page.tsx (landing page)
├── dashboard/
│   └── page.tsx
├── hobby/
│   └── [id]/page.tsx
├── workout/
│   └── page.tsx
components/
├── ui/ (shadcn components)
├── HobbySearch.tsx
├── WorkoutForm.tsx
├── DailyChecklist.tsx
├── ProgressCard.tsx
lib/
├── ai/
│   ├── claude.ts (AI API client)
│   ├── prompts.ts (prompt templates)
├── storage/
│   ├── localStorage.ts (storage utilities)
│   ├── types.ts (TypeScript interfaces)
types/
├── hobby.ts
├── workout.ts
```

### 1.3 Data Models (TypeScript Interfaces)

**Hobby Roadmap:**
```typescript
interface HobbyRoadmap {
  id: string;
  hobbyName: string;
  createdAt: Date;
  levels: Level[];
  currentWeek: number;
  completed: boolean;
}

interface Level {
  name: "Beginner" | "Intermediate" | "Pro";
  weeks: Week[];
}

interface Week {
  weekNumber: number;
  theme: string;
  dailyTasks: DailyTask[];
}

interface DailyTask {
  day: number;
  title: string;
  description: string;
  resources: Resource[];
  completed: boolean;
}

interface Resource {
  type: "youtube" | "article" | "practice";
  query: string; // YouTube search query or URL
  estimatedTime: string;
}
```

**Workout Plan:**
```typescript
interface WorkoutPlan {
  id: string;
  goal: "Muscle" | "Cardio" | "Flexibility";
  level: "Beginner" | "Intermediate" | "Advanced";
  equipment: string[];
  weeklySchedule: WorkoutDay[];
  createdAt: Date;
  weekNumber: number;
}

interface WorkoutDay {
  day: string; // "Monday", "Tuesday", etc.
  exercises: Exercise[];
  completed: boolean;
}

interface Exercise {
  name: string;
  sets?: number;
  reps?: string; // "8-12" or "30 seconds"
  rest?: string; // "60s"
  notes?: string;
}
```

## Phase 2: Core UI Components

### 2.1 Landing Page (`app/page.tsx`)
- Hero section with app title "Pathfinder"
- Two-column layout:
  - **Left:** Hobby Search Card
  - **Right:** Workout Generator Card
- Responsive mobile stack
- Navigation to Dashboard

### 2.2 Hobby Search Component
- Search input with autocomplete suggestions
- "Generate Roadmap" button
- Level selector (Beginner/Intermediate/Pro - optional filter)
- Shows loading state during AI generation
- Redirects to `/hobby/[id]` after generation

### 2.3 Workout Form Component
- Goal selector (Radio: Muscle, Cardio, Flexibility)
- Experience level (Radio: Beginner, Intermediate, Advanced)
- Equipment multi-select checkboxes:
  - Dumbbells, Barbell, Bench, Resistance Bands, Pull-up Bar, Bodyweight Only
- "Generate Plan" button
- Shows loading state
- Redirects to `/workout` page after generation

### 2.4 Dashboard (`app/dashboard/page.tsx`)
- Grid layout showing:
  - Active Hobby Progress Card (current week/level)
  - Today's Workout Card
  - Daily Checklist
  - Quick actions: "Start New Hobby", "Generate New Workout"
- Progress visualization (week progress bar)

### 2.5 Daily Checklist Component
- Interactive task list with checkboxes
- Pulls today's hobby tasks + today's workout
- Updates LocalStorage on completion
- Celebrates completion with visual feedback

## Phase 3: AI Integration (Claude API)

### 3.1 Claude Client Setup (`lib/ai/claude.ts`)
- Initialize Anthropic SDK
- API key management (environment variable)
- Error handling and retry logic
- Rate limiting considerations

### 3.2 Hobby Roadmap Prompt (`lib/ai/prompts.ts`)
```typescript
// Prompt structure:
- System: "You are an expert learning curriculum designer..."
- User input: Hobby name + desired pace
- Output format: JSON matching HobbyRoadmap structure
- Instructions:
  - Break into Beginner (4 weeks), Intermediate (4 weeks), Pro (4 weeks)
  - Each week has 5-7 daily tasks
  - Each task includes specific YouTube search queries
  - Include practice exercises, not just passive learning
  - Progressive difficulty scaling
```

### 3.3 Workout Plan Prompt
```typescript
// Prompt structure:
- System: "You are a certified personal trainer..."
- User inputs: goal, level, equipment
- Output format: JSON matching WorkoutPlan structure
- Instructions:
  - Goal-specific rep ranges (Hypertrophy: 8-12, Endurance: 15-20)
  - Equipment-constrained exercises only
  - 3-6 days per week based on level
  - Include warm-up and cool-down
  - Rest day recommendations
```

### 3.4 Progressive Overload Logic
- "Next Week" button on workout page
- Sends previous week's plan + "increase difficulty by 10%" prompt
- Increments weight suggestions, adds reps, or reduces rest
- Saves as new week in LocalStorage

## Phase 4: Storage Layer (LocalStorage)

### 4.1 Storage Utilities (`lib/storage/localStorage.ts`)
- `saveHobbyRoadmap(roadmap: HobbyRoadmap)`
- `getHobbyRoadmap(id: string)`
- `getAllHobbyRoadmaps()`
- `updateTaskCompletion(hobbyId, weekId, taskId, completed)`
- `saveWorkoutPlan(plan: WorkoutPlan)`
- `getActiveWorkoutPlan()`
- `updateWorkoutCompletion(planId, day, completed)`
- `incrementWorkoutWeek(planId)` // Progressive overload

### 4.2 Data Synchronization
- On app load, check LocalStorage for existing data
- Dashboard pulls latest active hobby + workout
- Checklist aggregates today's tasks from both modules

## Phase 5: Advanced Features

### 5.1 Resource Fetcher (Mock YouTube API)
- Create mock search function that returns placeholder videos
- Structure code so `fetchYouTubeVideos(query: string)` can be swapped
- Add comment: `// TODO: Replace with YouTube Data API v3`
- Mock returns: title, channel, thumbnail URL, video ID

### 5.2 Progressive Overload UI
- On workout page, show current week number
- "Generate Next Week" button
- Shows comparison: "Week 1 vs Week 2" with highlighted changes
- Stores historical weeks (week1, week2, etc.)

### 5.3 Completion Celebrations
- Confetti animation on completing all daily tasks
- Progress badges (e.g., "5 days streak")
- Weekly recap modal

## Phase 6: Polish & Responsive Design

### 6.1 Dark Mode Aesthetics
- Color palette:
  - Background: `bg-gray-950`
  - Cards: `bg-gray-900 border-gray-800`
  - Accent: `bg-purple-600` (buttons), `text-purple-400` (highlights)
  - Text: `text-gray-100`
- Shadcn UI components with dark variant

### 6.2 Mobile Responsiveness
- Stack layout on mobile (<768px)
- Touch-friendly checkboxes and buttons
- Collapsible sections for long roadmaps
- Bottom navigation for mobile dashboard

### 6.3 Animations & Transitions
- Smooth page transitions
- Loading skeletons during AI generation
- Task completion animations
- Hover states on interactive elements

## Technical Implementation Notes

### Environment Variables (`.env.local`)
```
ANTHROPIC_API_KEY=your_key_here
```

### Key Dependencies
```json
{
  "@anthropic-ai/sdk": "^0.x.x",
  "next": "^14.x.x",
  "tailwindcss": "^3.x.x",
  "lucide-react": "^0.x.x",
  "class-variance-authority": "^0.x.x",
  "clsx": "^2.x.x",
  "tailwind-merge": "^2.x.x"
}
```

### AI Prompt Engineering Tips
1. **JSON Mode:** Use Claude's JSON mode to ensure structured output
2. **Few-shot examples:** Include 1-2 example outputs in system prompt
3. **Token optimization:** Limit roadmap to 12 weeks total (4 per level)
4. **Fallback:** If AI fails, show generic template and retry option

### Performance Optimizations
- Use Next.js dynamic imports for heavy components
- Lazy load hobby roadmap details (only show current week by default)
- Debounce hobby search input
- Cache AI responses in LocalStorage (avoid re-generating same hobby)

## Future Enhancements (Post-MVP)
- Export roadmap to PDF
- Share progress with friends
- Supabase migration path for cloud sync
- Video analysis feature (upload performance videos)
- Community-submitted hobby templates
- Integration with real YouTube Data API

## Success Criteria
✅ User can input a hobby and receive a 12-week structured learning plan  
✅ User can generate a custom workout plan based on goals and equipment  
✅ Dashboard shows active progress for both hobby and workout  
✅ Daily checklist aggregates tasks from both modules  
✅ Progressive overload works for workouts (week-to-week scaling)  
✅ Fully responsive and works on mobile  
✅ Dark mode aesthetic throughout  
✅ Data persists in LocalStorage across sessions
