"use client";

import { useState } from "react";
import { BookOpen, CheckCircle2, Dumbbell, PartyPopper } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface ChecklistItem {
  id: string;
  label: string;
  type: "hobby" | "workout";
  completed: boolean;
}

const initialItems: ChecklistItem[] = [
  {
    id: "hobby-1",
    label: "Practice brush strokes for 20 minutes",
    type: "hobby",
    completed: false,
  },
  {
    id: "hobby-2",
    label: "Watch tutorial on color mixing",
    type: "hobby",
    completed: false,
  },
  {
    id: "workout-1",
    label: "Complete lower-body workout (40 mins)",
    type: "workout",
    completed: false,
  },
];

export function DailyChecklist() {
  const [items, setItems] = useState<ChecklistItem[]>(initialItems);

  const toggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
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
        {items.map((item) => {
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
        })}

        {/* Progress bar */}
        <div className="mt-2 space-y-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-chart-2 transition-all duration-500"
              style={{ width: `${(completedCount / items.length) * 100}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
