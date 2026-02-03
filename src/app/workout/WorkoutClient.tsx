"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  Dumbbell,
  Flame,
  Loader2,
  RefreshCw,
  Target,
  Zap,
  AlertCircle,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getActiveWorkoutPlan,
  getWorkoutPlan,
  saveWorkoutPlan,
  deleteWorkoutPlan,
} from "@/lib/storage/localStorage";
import type { Exercise, WorkoutPlan } from "@/types/workout";
import { WorkoutSkeletonLoader } from "@/components/SkeletonLoader";

const dayEmojis: Record<string, string> = {
  Monday: "💪",
  Tuesday: "🔥",
  Wednesday: "⚡",
  Thursday: "🎯",
  Friday: "💥",
  Saturday: "🏋️",
  Sunday: "😴",
};

export default function WorkoutClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [selectedDay, setSelectedDay] = useState<string>("Monday");
  const [isLoading, setIsLoading] = useState(true);
  const [isProgressing, setIsProgressing] = useState(false);
  const [progressError, setProgressError] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    const id = searchParams.get("id");
    let workoutPlan: WorkoutPlan | null = null;

    if (id) {
      workoutPlan = getWorkoutPlan(id);
    } else {
      workoutPlan = getActiveWorkoutPlan();
    }

    if (workoutPlan) {
      setPlan(workoutPlan);
      const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
      setSelectedDay(days[new Date().getDay()]);
    }
    setIsLoading(false);
  }, [searchParams]);

  const toggleDayCompletion = (dayName: string) => {
    if (!plan) return;

    const updatedPlan = { ...plan };
    const day = updatedPlan.weeklySchedule.find((d) => d.day === dayName);
    if (day) {
      day.completed = !day.completed;
      setPlan(updatedPlan);
      saveWorkoutPlan(updatedPlan);
    }
  };

  const handleProgressiveOverload = async () => {
    if (!plan) return;

    setIsProgressing(true);
    setProgressError(null);
    try {
      const storedApiKey = typeof window !== "undefined" ? localStorage.getItem("pathfinder-api-key") : null;
      const response = await fetch("/api/workout/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, apiKey: storedApiKey }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || errorData.error || "Progression failed");
      }

      const updatedPlan = (await response.json()) as WorkoutPlan;
      setPlan(updatedPlan);
      saveWorkoutPlan(updatedPlan);
    } catch (error) {
      console.error("Failed to progress:", error);
      setProgressError(error instanceof Error ? error.message : "Failed to generate next week's plan. Please try again.");
    } finally {
      setIsProgressing(false);
    }
  };

  const getCompletionStats = () => {
    if (!plan) return { completed: 0, total: 0, percentage: 0 };
    const workoutDays = plan.weeklySchedule.filter((d) => d.exercises.length > 0);
    const completed = workoutDays.filter((d) => d.completed).length;
    return {
      completed,
      total: workoutDays.length,
      percentage: workoutDays.length > 0 ? (completed / workoutDays.length) * 100 : 0,
    };
  };

  const handleDelete = () => {
    if (!plan) return;
    deleteWorkoutPlan(plan.id);
    router.push("/dashboard");
  };

  const selectedDayData = plan?.weeklySchedule.find((d) => d.day === selectedDay);
  const stats = getCompletionStats();

  if (isLoading) {
    return <WorkoutSkeletonLoader />;
  }

  if (!plan) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">No workout plan found</p>
        <Button asChild>
          <Link href="/">Create a Workout Plan</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <nav className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Button asChild variant="ghost" size="sm" className="gap-2" aria-label="Back to dashboard">
              <Link href="/dashboard">
                <ArrowLeft className="h-4 w-4" />
                Back
              </Link>
            </Button>
            <div className="h-6 w-px bg-border" />
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-3/10 ring-1 ring-chart-3/20">
                <Compass className="h-4 w-4 text-chart-3" />
              </div>
              <span className="font-medium">{plan.goal} Training</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Week {plan.weekNumber}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => setShowDeleteConfirm(true)}
              aria-label="Delete workout plan"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </nav>

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-md rounded-xl border border-border/60 bg-card p-6 shadow-2xl animate-in fade-in zoom-in">
            <h3 className="text-lg font-semibold">Delete Workout Plan?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Are you sure you want to delete this workout plan? This action cannot be undone.
            </p>
            <div className="mt-6 flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                className="flex-1 gap-2"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10">
        <header className="animate-fade-in">
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="rounded-full bg-chart-3/10 px-3 py-1 text-chart-3 ring-1 ring-chart-3/20">
              {plan.level}
            </span>
            <span>•</span>
            <span>{plan.equipment.join(", ")}</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">
            Week {plan.weekNumber} - {plan.goal} Focus
          </h1>
          <p className="mt-2 text-muted-foreground">
            Your personalized weekly training schedule tailored to your goals and equipment.
          </p>
        </header>

        <section className="flex flex-wrap items-center justify-between gap-4 animate-slide-up delay-100">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-chart-3" />
              <span className="text-sm">
                <span className="font-semibold">{stats.completed}</span>
                <span className="text-muted-foreground">/{stats.total} workouts</span>
              </span>
            </div>
            <div className="h-2 w-32 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-chart-3 transition-all duration-500"
                style={{ width: `${stats.percentage}%` }}
              />
            </div>
            {stats.percentage === 100 && (
              <span className="flex items-center gap-1 text-sm text-chart-2">
                <CheckCircle2 className="h-4 w-4" />
                Week complete!
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2">
            {progressError && (
              <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 animate-in slide-in-from-top-1">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-destructive font-medium">{progressError}</p>
                    {progressError.includes("API key") && (
                      <Button asChild variant="outline" size="sm" className="mt-2 h-7 text-xs">
                        <Link href="/settings">
                          Go to Settings
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )}
            <Button
              onClick={handleProgressiveOverload}
              disabled={isProgressing}
              variant="outline"
              className="gap-2"
            >
              {isProgressing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <ArrowRight className="h-4 w-4" />
                  Next Week
                  <Zap className="h-4 w-4 text-chart-3" />
                </>
              )}
            </Button>
          </div>
        </section>

        <section className="flex gap-2 overflow-x-auto pb-2 animate-slide-up delay-200">
          {plan.weeklySchedule.map((day) => {
            const isSelected = selectedDay === day.day;
            const hasWorkout = day.exercises.length > 0;
            const isCompleted = day.completed;

            return (
              <button
                key={day.day}
                onClick={() => setSelectedDay(day.day)}
                className={`relative shrink-0 rounded-lg border px-4 py-3 text-sm font-medium transition-smooth ${
                  isSelected
                    ? "border-chart-3/50 bg-chart-3/10 text-foreground ring-1 ring-chart-3/20"
                    : "border-border/60 bg-background/50 text-muted-foreground hover:border-border hover:text-foreground"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span>{dayEmojis[day.day] || "📅"}</span>
                  <span>{day.day.slice(0, 3)}</span>
                </div>
                <div className="mt-1 text-xs opacity-60">
                  {hasWorkout ? `${day.exercises.length} exercises` : "Rest day"}
                </div>
                {isCompleted && (
                  <div className="absolute -right-1 -top-1">
                    <CheckCircle2 className="h-4 w-4 text-chart-2" />
                  </div>
                )}
              </button>
            );
          })}
        </section>

        <section className="animate-slide-up delay-300">
          {selectedDayData && (
            <Card className="overflow-hidden border-border/60 bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-3/10 text-xl">
                        {dayEmojis[selectedDay] || "📅"}
                      </div>
                    <div>
                      <CardTitle className="text-xl">{selectedDay}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {selectedDayData.exercises.length > 0
                          ? `${selectedDayData.exercises.length} exercises`
                          : "Rest & Recovery Day"}
                      </p>
                    </div>
                  </div>
                  {selectedDayData.exercises.length > 0 && (
                    <Button
                      variant={selectedDayData.completed ? "secondary" : "default"}
                      onClick={() => toggleDayCompletion(selectedDay)}
                      className="gap-2"
                    >
                      {selectedDayData.completed ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          Completed
                        </>
                      ) : (
                        <>
                          <Flame className="h-4 w-4" />
                          Mark Complete
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                {selectedDayData.exercises.length === 0 ? (
                  <div className="flex flex-col items-center gap-4 py-8 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted text-3xl">
                      😴
                    </div>
                    <div>
                      <h3 className="font-semibold">Rest Day</h3>
                      <p className="text-sm text-muted-foreground">
                        Take it easy today. Focus on recovery, stretching, and nutrition.
                      </p>
                    </div>
                  </div>
                ) : (
                  selectedDayData.exercises.map((exercise, idx) => (
                    <ExerciseCard key={idx} exercise={exercise} index={idx + 1} />
                  ))
                )}
              </CardContent>
            </Card>
          )}
        </section>

        <section className="animate-fade-in delay-400">
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">
            Equipment for this plan
          </h3>
          <div className="flex flex-wrap gap-2">
            {plan.equipment.map((item) => (
              <span
                key={item}
                className="rounded-full border border-border/60 bg-background/50 px-3 py-1 text-sm"
              >
                {item}
              </span>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

interface ExerciseCardProps {
  exercise: Exercise;
  index: number;
}

function ExerciseCard({ exercise, index }: ExerciseCardProps) {
  return (
    <div className="flex items-start gap-4 rounded-lg border border-border/60 bg-background/50 p-4 transition-smooth hover:bg-background/80">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-chart-3/10 text-sm font-semibold text-chart-3">
        {index}
      </div>
      <div className="flex-1">
        <h4 className="font-semibold">{exercise.name}</h4>
        <div className="mt-2 flex flex-wrap gap-3 text-sm">
          {exercise.sets && (
            <span className="flex items-center gap-1 text-muted-foreground">
              <RefreshCw className="h-3.5 w-3.5" />
              {exercise.sets} sets
            </span>
          )}
          {exercise.reps && (
            <span className="flex items-center gap-1 text-muted-foreground">
              <Zap className="h-3.5 w-3.5" />
              {exercise.reps} reps
            </span>
          )}
          {exercise.rest && (
            <span className="flex items-center gap-1 text-muted-foreground">
              ⏱️ {exercise.rest} rest
            </span>
          )}
        </div>
        {exercise.notes && (
          <p className="mt-2 text-sm text-muted-foreground">{exercise.notes}</p>
        )}
      </div>
    </div>
  );
}

