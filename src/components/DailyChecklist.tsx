"use client";

import { useState, useEffect } from "react";
import { BookOpen, CheckCircle2, Dumbbell, PartyPopper } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  getActiveHobbyRoadmap,
  getActiveWorkoutPlan,
  getTodaysHobbyTasks,
  getTodaysWorkout,
  saveHobbyRoadmap,
  saveWorkoutPlan,
} from "@/lib/storage/localStorage";
import type { DailyTask } from "@/types/hobby";
import type { Exercise } from "@/types/workout";

interface ChecklistItem {
  id: string;
  label: string;
  type: "hobby" | "workout";
  completed: boolean;
  hobbyTaskRef?: {
    levelIndex: number;
    weekIndex: number;
    taskIndex: number;
  };
  workoutDayName?: string;
}

export function DailyChecklist() {
  const [items, setItems] = useState<ChecklistItem[]>([]);

  useEffect(() => {
    loadChecklistItems();
  }, []);

  const loadChecklistItems = () => {
    const newItems: ChecklistItem[] = [];
    const hobby = getActiveHobbyRoadmap();
    const workout = getActiveWorkoutPlan();

    // Load hobby tasks
    if (hobby) {
      const tasks = getTodaysHobbyTasks(hobby);
      let weekCounter = 0;
      let levelIndex = -1;
      let weekIndex = -1;

      // Find the indices for current week
      for (let i = 0; i < hobby.levels.length; i++) {
        for (let j = 0; j < hobby.levels[i].weeks.length; j++) {
          weekCounter++;
          if (weekCounter === hobby.currentWeek) {
            levelIndex = i;
            weekIndex = j;
            break;
          }
        }
        if (levelIndex >= 0) break;
      }

      tasks.forEach((task: DailyTask, taskIndex: number) => {
        newItems.push({
          id: `hobby-${task.progression}`,
          label: task.title,
          type: "hobby",
          completed: task.completed,
          hobbyTaskRef: { levelIndex, weekIndex, taskIndex },
        });
      });
    }

    // Load workout exercises
    if (workout) {
      const todayWorkout = getTodaysWorkout(workout);
      if (todayWorkout && todayWorkout.exercises.length > 0) {
        newItems.push({
          id: `workout-${todayWorkout.day}`,
          label: `Complete ${todayWorkout.day}'s workout (${todayWorkout.exercises.length} exercises)`,
          type: "workout",
          completed: todayWorkout.completed,
          workoutDayName: todayWorkout.day,
        });
      }
    }

    setItems(newItems);
  };

  const toggleItem = (id: string) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;

    // Optimistic update - update UI immediately
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, completed: !i.completed } : i
      )
    );

    // Then update storage asynchronously
    requestAnimationFrame(() => {
      // Update hobby task
      if (item.type === "hobby" && item.hobbyTaskRef) {
        const hobby = getActiveHobbyRoadmap();
        if (hobby) {
          const { levelIndex, weekIndex, taskIndex } = item.hobbyTaskRef;
          const task = hobby.levels[levelIndex]?.weeks[weekIndex]?.dailyTasks[taskIndex];
          if (task) {
            task.completed = !task.completed;
            saveHobbyRoadmap(hobby);
          }
        }
      }

      // Update workout day
      if (item.type === "workout" && item.workoutDayName) {
        const workout = getActiveWorkoutPlan();
        if (workout) {
          const day = workout.weeklySchedule.find((d) => d.day === item.workoutDayName);
          if (day) {
            day.completed = !day.completed;
            saveWorkoutPlan(workout);
          }
        }
      }
    });
  };

  const completedCount = items.filter((item) => item.completed).length;
  const allCompleted = completedCount === items.length;

  return (
    <Card className="relative overflow-hidden border-border/60 bg-card/80 backdrop-blur-sm">
      {/* Decorative glow */}
      <div className="absolute -left-16 -bottom-16 h-32 w-32 rounded-full bg-chart-2/10 blur-3xl" />

      <CardHeader className="relative flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-semibold">Daily Checklist</CardTitle>
        <div className="flex items-center gap-2">
          {allCompleted ? (
            <span className="flex items-center gap-1.5 rounded-full bg-chart-2/10 px-2.5 py-1 text-xs font-medium text-chart-2 ring-1 ring-chart-2/20">
              <PartyPopper className="h-3 w-3" />
              All done!
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CheckCircle2 className="h-4 w-4" />
              {completedCount}/{items.length}
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="relative flex flex-col gap-2">
        {items.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No tasks for today. Create a hobby roadmap or workout plan to get started!
          </p>
        ) : (
          items.map((item) => {
          const Icon = item.type === "hobby" ? BookOpen : Dumbbell;
          const colorClass =
            item.type === "hobby"
              ? "border-primary/20 bg-primary/5"
              : "border-chart-3/20 bg-chart-3/5";
          const iconColor =
            item.type === "hobby" ? "text-primary" : "text-chart-3";

          return (
            <div
              key={item.id}
              className={`group flex items-start gap-3 rounded-lg border px-3 py-2.5 transition-smooth ${
                item.completed
                  ? "border-border/40 bg-muted/50"
                  : `${colorClass} hover:border-border hover:bg-card`
              }`}
            >
              <Checkbox
                id={item.id}
                checked={item.completed}
                onCheckedChange={() => toggleItem(item.id)}
                className="mt-0.5"
              />
              <div className="flex flex-1 items-start gap-2">
                <Icon
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    item.completed ? "text-muted-foreground" : iconColor
                  }`}
                />
                <Label
                  htmlFor={item.id}
                  className={`cursor-pointer text-sm leading-tight ${
                    item.completed
                      ? "text-muted-foreground line-through"
                      : "text-foreground"
                  }`}
                >
                  {item.label}
                </Label>
              </div>
            </div>
          );
        })
        )}

        {/* Progress bar */}
        {items.length > 0 && (
        <div className="mt-2 space-y-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-chart-2 transition-all duration-500"
              style={{ width: `${(completedCount / items.length) * 100}%` }}
            />
          </div>
        </div>
        )}
      </CardContent>
    </Card>
  );
}
