"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Dumbbell,
  HeartPulse,
  Loader2,
  Sparkles,
  StretchHorizontal,
  Zap,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { saveWorkoutPlan } from "@/lib/storage/localStorage";
import type { WorkoutPlan } from "@/types/workout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

const goals = [
  { value: "Muscle", label: "Muscle", icon: Dumbbell, color: "text-chart-1" },
  { value: "Cardio", label: "Cardio", icon: HeartPulse, color: "text-chart-5" },
  { value: "Flexibility", label: "Flexibility", icon: StretchHorizontal, color: "text-chart-2" },
] as const;

const levels = ["Beginner", "Intermediate", "Advanced"] as const;

const equipmentOptions = [
  { name: "Bodyweight Only", emoji: "🧘" },
  { name: "Dumbbells", emoji: "🏋️" },
  { name: "Barbell", emoji: "🪨" },
  { name: "Bench", emoji: "🛋️" },
  { name: "Resistance Bands", emoji: "🎗️" },
  { name: "Pull-up Bar", emoji: "🪜" },
] as const;

export function WorkoutForm() {
  const router = useRouter();
  const [goal, setGoal] = useState<(typeof goals)[number]["value"]>("Muscle");
  const [level, setLevel] = useState<(typeof levels)[number]>("Beginner");
  const [equipment, setEquipment] = useState<string[]>(["Bodyweight Only"]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleEquipment = (item: string) => {
    setEquipment((prev) =>
      prev.includes(item)
        ? prev.filter((value) => value !== item)
        : [...prev, item]
    );
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (equipment.length === 0) return;

    setIsLoading(true);
    setError(null);
    try {
      let storedApiKey: string | null = null;
      try {
        storedApiKey = typeof window !== "undefined" ? localStorage.getItem("pathfinder-api-key") : null;
      } catch {
        // localStorage not available
      }
      const response = await fetch("/api/workout/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal, level, equipment, apiKey: storedApiKey }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || errorData.error || "Generation failed");
      }

      const data = (await response.json()) as WorkoutPlan;
      saveWorkoutPlan(data);
      setIsLoading(false);
      router.push(`/workout?id=${data.id}`);
    } catch (error) {
      console.error("Failed to generate workout:", error);
      setError(error instanceof Error ? error.message : "Failed to generate workout plan. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <Card className="group relative overflow-hidden border-border/60 bg-card/80 backdrop-blur-sm transition-smooth hover:border-chart-3/30">
      {/* Decorative gradient */}
      <div className="absolute -left-20 -bottom-20 h-40 w-40 rounded-full bg-chart-3/10 blur-3xl transition-all duration-500 group-hover:bg-chart-3/20" />

      <CardHeader className="relative">
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-chart-3/10 ring-1 ring-chart-3/20">
          <Zap className="h-5 w-5 text-chart-3" />
        </div>
        <CardTitle className="text-xl font-semibold">Workout Generator</CardTitle>
        <CardDescription className="text-muted-foreground">
          Create weekly training plans tailored to your goals and equipment.
        </CardDescription>
      </CardHeader>

      <CardContent className="relative">
        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          {/* Goal Selection */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground">Goal</label>
            <div className="grid gap-2 sm:grid-cols-3">
              {goals.map((item) => {
                const Icon = item.icon;
                const isSelected = goal === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setGoal(item.value)}
                    className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-smooth ${
                      isSelected
                        ? "border-primary/50 bg-primary/10 text-foreground ring-1 ring-primary/20"
                        : "border-border/60 bg-background/50 text-muted-foreground hover:border-border hover:bg-background/80 hover:text-foreground"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isSelected ? item.color : ""}`} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Level Selection */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground">
              Experience level
            </label>
            <div className="grid gap-2 sm:grid-cols-3">
              {levels.map((item) => {
                const isSelected = level === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setLevel(item)}
                    className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition-smooth ${
                      isSelected
                        ? "border-primary/50 bg-primary/10 text-foreground ring-1 ring-primary/20"
                        : "border-border/60 bg-background/50 text-muted-foreground hover:border-border hover:bg-background/80 hover:text-foreground"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Equipment Selection */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground">
              Available equipment
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              {equipmentOptions.map((item) => {
                const id = `equipment-${item.name.replace(/\s+/g, "-").toLowerCase()}`;
                const isChecked = equipment.includes(item.name);
                return (
                  <div
                    key={item.name}
                    className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-smooth cursor-pointer ${
                      isChecked
                        ? "border-primary/40 bg-primary/5"
                        : "border-border/60 bg-background/50 hover:border-border hover:bg-background/80"
                    }`}
                  >
                    <Checkbox
                      id={id}
                      checked={isChecked}
                      onCheckedChange={() => toggleEquipment(item.name)}
                    />
                    <Label
                      htmlFor={id}
                      className="flex items-center gap-2 cursor-pointer select-none"
                    >
                      <span>{item.emoji}</span>
                      <span className={isChecked ? "text-foreground" : "text-muted-foreground"}>
                        {item.name}
                      </span>
                    </Label>
                  </div>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 animate-in slide-in-from-top-1">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                <div className="flex-1 space-y-3">
                  <div>
                    <p className="text-sm text-destructive font-semibold">😓 Couldn't create your workout</p>
                    <p className="text-xs text-destructive/80 mt-1">{error}</p>
                  </div>
                  {error.includes("API key") ? (
                    <div className="flex flex-wrap gap-2">
                      <Button asChild variant="outline" size="sm" className="bg-background hover:bg-accent">
                        <Link href="/settings">
                          Add API Key
                        </Link>
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setError(null)}
                      >
                        Dismiss
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={handleSubmit}
                        disabled={isLoading}
                        className="bg-background hover:bg-accent"
                      >
                        Try Again
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setError(null)}
                      >
                        Dismiss
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <Button
            type="submit"
            disabled={equipment.length === 0 || isLoading}
            className="w-full gap-2 bg-chart-3 hover:bg-chart-3/90 text-background transition-all duration-300"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Building your plan...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Plan
              </>
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            AI adjusts rep ranges and rest based on your goal and level.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
