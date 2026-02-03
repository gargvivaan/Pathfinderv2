"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Dumbbell,
  Plus,
  Sparkles,
  Settings,
  Zap,
} from "lucide-react";
import { DailyChecklist } from "@/components/DailyChecklist";
import { ProgressCard } from "@/components/ProgressCard";
import { ApiKeyStatus } from "@/components/ApiKeyStatus";
import { OnboardingBanner } from "@/components/OnboardingBanner";
import { Button } from "@/components/ui/button";
import {
  getActiveHobbyRoadmap,
  getActiveWorkoutPlan,
  getTodaysHobbyTasks,
  getTodaysWorkout,
  getCurrentStreak,
  getTotalCompletedTasks,
  getTotalCompletedWorkouts,
} from "@/lib/storage/localStorage";
import type { HobbyRoadmap } from "@/types/hobby";
import type { WorkoutPlan } from "@/types/workout";

export default function DashboardPage() {
  const [activeHobby, setActiveHobby] = useState<HobbyRoadmap | null>(null);
  const [activeWorkout, setActiveWorkout] = useState<WorkoutPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ streak: 0, tasks: 0, workouts: 0 });

  useEffect(() => {
    const hobby = getActiveHobbyRoadmap();
    const workout = getActiveWorkoutPlan();
    setActiveHobby(hobby);
    setActiveWorkout(workout);
    setStats({
      streak: getCurrentStreak(),
      tasks: getTotalCompletedTasks(),
      workouts: getTotalCompletedWorkouts(),
    });
    setIsLoading(false);
  }, []);

  const getHobbyProgress = () => {
    if (!activeHobby) return { week: 0, percentage: 0 };
    
    let weekCounter = 0;
    let currentWeekData = null;
    
    for (const level of activeHobby.levels) {
      for (const week of level.weeks) {
        weekCounter++;
        if (weekCounter === activeHobby.currentWeek) {
          currentWeekData = week;
          break;
        }
      }
      if (currentWeekData) break;
    }
    
    if (!currentWeekData) return { week: activeHobby.currentWeek, percentage: 0 };
    
    const total = currentWeekData.dailyTasks.length;
    const completed = currentWeekData.dailyTasks.filter((t) => t.completed).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return { week: activeHobby.currentWeek, percentage };
  };

  const getWorkoutProgress = () => {
    if (!activeWorkout) return { week: 0, percentage: 0 };
    
    const workoutDays = activeWorkout.weeklySchedule.filter((d) => d.exercises.length > 0);
    const completed = workoutDays.filter((d) => d.completed).length;
    const total = workoutDays.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return { week: activeWorkout.weekNumber, percentage };
  };

  const getCurrentLevel = () => {
    if (!activeHobby) return null;
    let weekCounter = 0;
    for (const level of activeHobby.levels) {
      for (const week of level.weeks) {
        weekCounter++;
        if (weekCounter === activeHobby.currentWeek) {
          return level.name;
        }
      }
    }
    return null;
  };

  const hobbyProgress = getHobbyProgress();
  const workoutProgress = getWorkoutProgress();
  return (
    <div className="min-h-screen">
      {/* Onboarding Banner */}
      <OnboardingBanner />
      
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
              <Compass className="h-5 w-5 text-primary" />
            </div>
            <span className="text-lg font-semibold tracking-tight">Pathfinder</span>
          </Link>
          <div className="flex items-center gap-2">
            <ApiKeyStatus />
            <Button asChild variant="ghost" size="sm">
              <Link href="/">Home</Link>
            </Button>
            <Button asChild variant="ghost" size="sm" aria-label="Open settings">
              <Link href="/settings">
                <Settings className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="sm" className="gap-2">
              <Link href="/">
                <Plus className="h-4 w-4" />
                New
              </Link>
            </Button>
          </div>
        </div>
      </nav>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10">
        {/* Header */}
        <header className="flex flex-wrap items-end justify-between gap-4 animate-fade-in">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Welcome back</p>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline" size="sm" className="gap-2">
              <Link href="/">
                <BookOpen className="h-4 w-4" />
                New Hobby
              </Link>
            </Button>
            <Button asChild size="sm" className="gap-2">
              <Link href="/">
                <Dumbbell className="h-4 w-4" />
                New Workout
              </Link>
            </Button>
          </div>
        </header>

        {/* Progress Cards */}
        <section className="grid gap-6 md:grid-cols-2 animate-slide-up delay-100">
          {activeHobby ? (
            <ProgressCard
              title="Active Hobby"
              subtitle={activeHobby.hobbyName}
              level={getCurrentLevel() || "Beginner"}
              week={hobbyProgress.week}
              progressLabel={`Week ${hobbyProgress.week} completion`}
              progressValue={hobbyProgress.percentage}
              accentColor="primary"
              href={`/hobby/${activeHobby.id}`}
            />
          ) : (
            <div className="group relative overflow-hidden rounded-xl border border-border/60 bg-card/80 p-6 backdrop-blur-sm transition-all hover:border-primary/30">
              <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/5 blur-3xl transition-all duration-500 group-hover:scale-150" />
              <div className="relative flex flex-col items-center justify-center gap-4 py-8 text-center">
                <div className="rounded-full bg-primary/10 p-4 ring-1 ring-primary/20">
                  <BookOpen className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Start Your Learning Journey</h3>
                  <p className="text-sm text-muted-foreground mt-2 max-w-sm">
                    Get a structured 12-week roadmap for any hobby. Track your progress, complete daily tasks, and master new skills.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 justify-center mt-2">
                  <span className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full">🎸 Guitar</span>
                  <span className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full">🎨 Painting</span>
                  <span className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full">♟️ Chess</span>
                  <span className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full">💻 Coding</span>
                </div>
                <Button asChild size="default" className="gap-2 mt-2">
                  <Link href="/">
                    <Sparkles className="h-4 w-4" />
                    Create Hobby Roadmap
                  </Link>
                </Button>
              </div>
            </div>
          )}
          
          {activeWorkout ? (
            <ProgressCard
              title="Current Training"
              subtitle={`${activeWorkout.goal} Focus`}
              level={activeWorkout.level}
              week={workoutProgress.week}
              progressLabel={`Week ${workoutProgress.week} completion`}
              progressValue={workoutProgress.percentage}
              accentColor="chart-3"
              href={`/workout?id=${activeWorkout.id}`}
            />
          ) : (
            <div className="group relative overflow-hidden rounded-xl border border-border/60 bg-card/80 p-6 backdrop-blur-sm transition-all hover:border-chart-3/30">
              <div className="absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-chart-3/5 blur-3xl transition-all duration-500 group-hover:scale-150" />
              <div className="relative flex flex-col items-center justify-center gap-4 py-8 text-center">
                <div className="rounded-full bg-chart-3/10 p-4 ring-1 ring-chart-3/20">
                  <Dumbbell className="h-8 w-8 text-chart-3" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Build Your Workout Plan</h3>
                  <p className="text-sm text-muted-foreground mt-2 max-w-sm">
                    Get a personalized training program adapted to your goals, experience level, and available equipment.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 justify-center mt-2">
                  <span className="text-xs bg-chart-3/10 text-chart-3 px-3 py-1 rounded-full">💪 Muscle</span>
                  <span className="text-xs bg-chart-3/10 text-chart-3 px-3 py-1 rounded-full">🏃 Cardio</span>
                  <span className="text-xs bg-chart-3/10 text-chart-3 px-3 py-1 rounded-full">🧘 Flexibility</span>
                </div>
                <Button asChild size="default" className="gap-2 mt-2 bg-chart-3 hover:bg-chart-3/90 text-background">
                  <Link href="/">
                    <Zap className="h-4 w-4" />
                    Generate Workout Plan
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </section>

        {/* Today's Focus & Checklist */}
        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] animate-slide-up delay-200">
          {/* Today's Focus Card */}
          <div className="relative overflow-hidden rounded-xl border border-border/60 bg-card/80 p-6 backdrop-blur-sm">
            <div className="absolute -right-16 -top-16 h-32 w-32 rounded-full bg-primary/10 blur-3xl" />
            
            <div className="relative space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                  <Sparkles className="h-4 w-4 text-primary" />
                </div>
                <h2 className="text-lg font-semibold">Today&apos;s Focus</h2>
              </div>
              
              {activeHobby || activeWorkout ? (
                <>
                  <p className="text-muted-foreground">
                    {activeHobby && activeWorkout
                      ? `Continue your ${activeHobby.hobbyName} learning journey, then complete today's ${activeWorkout.goal.toLowerCase()} workout.`
                      : activeHobby
                      ? `Continue your ${activeHobby.hobbyName} learning journey.`
                      : `Complete today's ${activeWorkout.goal.toLowerCase()} workout.`}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {activeHobby && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs text-primary">
                        <BookOpen className="h-3 w-3" />
                        {getTodaysHobbyTasks(activeHobby).length} hobby task{getTodaysHobbyTasks(activeHobby).length !== 1 ? "s" : ""}
                      </span>
                    )}
                    {activeWorkout && getTodaysWorkout(activeWorkout) && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-chart-3/20 bg-chart-3/5 px-3 py-1 text-xs text-chart-3">
                        <Dumbbell className="h-3 w-3" />
                        {getTodaysWorkout(activeWorkout)?.exercises.length || 0} exercise{getTodaysWorkout(activeWorkout)?.exercises.length !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-muted-foreground">
                  Get started by creating a hobby roadmap or workout plan to see your daily focus here.
                </p>
              )}

              <div className="flex gap-3 pt-2">
                {activeHobby ? (
                  <Button asChild size="sm" className="gap-2">
                    <Link href={`/hobby/${activeHobby.id}`}>
                      Start Hobby Tasks
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </Button>
                ) : (
                  <Button asChild size="sm" className="gap-2" variant="outline">
                    <Link href="/">
                      <BookOpen className="h-4 w-4" />
                      Start New Hobby
                    </Link>
                  </Button>
                )}
                {activeWorkout ? (
                  <Button asChild variant="outline" size="sm" className="gap-2">
                    <Link href={`/workout?id=${activeWorkout.id}`}>
                      View Workout
                    </Link>
                  </Button>
                ) : (
                  <Button asChild variant="outline" size="sm" className="gap-2">
                    <Link href="/">
                      <Dumbbell className="h-4 w-4" />
                      Create Workout
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Daily Checklist */}
          <DailyChecklist />
        </section>

        {/* Quick Stats */}
        <section className="animate-slide-up delay-300">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: "Current Streak", value: `${stats.streak} ${stats.streak === 1 ? 'task' : 'tasks'}`, icon: "🔥" },
              { label: "Tasks Completed", value: stats.tasks.toString(), icon: "✅" },
              { label: "Workouts Done", value: stats.workouts.toString(), icon: "💪" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-border/60 bg-card/50 p-4 text-center transition-smooth hover:border-border hover:bg-card/80"
              >
                <div className="mb-1 text-2xl">{stat.icon}</div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
