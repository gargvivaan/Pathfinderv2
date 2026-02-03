"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  ExternalLink,
  Play,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  getHobbyRoadmap,
  saveHobbyRoadmap,
  deleteHobbyRoadmap,
} from "@/lib/storage/localStorage";
import type { HobbyRoadmap, Week, DailyTask, Resource } from "@/types/hobby";
import { HobbyChat } from "@/components/HobbyChat";
import { HobbySkeletonLoader } from "@/components/SkeletonLoader";

export default function HobbyPage() {
  const params = useParams();
  const router = useRouter();
  const [roadmap, setRoadmap] = useState<HobbyRoadmap | null>(null);
  const [expandedWeek, setExpandedWeek] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    const id = params.id as string;
    if (id) {
      const stored = getHobbyRoadmap(id);
      if (stored) {
        setRoadmap(stored);
        setExpandedWeek(stored.currentWeek);
      }
      setIsLoading(false);
    }
  }, [params.id]);

  const toggleTaskCompletion = (
    levelIndex: number,
    weekIndex: number,
    taskIndex: number
  ) => {
    if (!roadmap) return;

    const updatedRoadmap = { ...roadmap };
    const task =
      updatedRoadmap.levels[levelIndex]?.weeks[weekIndex]?.dailyTasks[taskIndex];
    if (task) {
      const wasCompleted = task.completed;
      task.completed = !task.completed;
      setRoadmap(updatedRoadmap);
      saveHobbyRoadmap(updatedRoadmap);

      // Check if week is now complete and trigger confetti
      if (!wasCompleted && task.completed) {
        const currentInfo = getCurrentLevel();
        if (currentInfo && levelIndex === currentInfo.levelIndex && weekIndex === currentInfo.weekIndex) {
          setTimeout(() => {
            if (isCurrentWeekComplete()) {
              triggerConfetti();
            }
          }, 100);
        }
      }
    }
  };

  const triggerConfetti = () => {
    // Create confetti elements
    const colors = ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];
    const confettiCount = 80;
    const confettiShapes = ['▄', '▪', '●', '■', '◆', '★'];
    
    for (let i = 0; i < confettiCount; i++) {
      const confetti = document.createElement('div');
      confetti.className = 'confetti-piece';
      confetti.textContent = confettiShapes[Math.floor(Math.random() * confettiShapes.length)];
      confetti.style.left = Math.random() * 100 + 'vw';
      confetti.style.color = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.fontSize = (Math.random() * 10 + 10) + 'px';
      confetti.style.animationDelay = Math.random() * 0.3 + 's';
      confetti.style.animationDuration = (Math.random() * 1 + 2) + 's';
      document.body.appendChild(confetti);
      
      setTimeout(() => confetti.remove(), 3000);
    }
    
    // Play a celebratory sound effect (optional - browser support varies)
    try {
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZRQ0XZLXr6qNUEwtDm+DxxmwhBTGC0PPTgjMGHm6/7+OZRQ0XZLXr6qNUEwtDm+DxxmwhBTGC0PPTgjMGHm6/7+OZRQ0XZLXr6qNUEwtDm+DxxmwhBTGC0PPTgjMGHm6/7+OZRQ0XZLXr6qNUEwtDm+DxxmwhBTGC0PPTgjMGHm6/7+OZRQ0XZLXr6qNUEwtDm+DxxmwhBTGC0PPTgjMGHm6/7+OZRQ0XZLXr6qNUEwtDm+DxxmwhBTGC0PPTgjMGHm6/7+OZRQ0XZLXr6qNUEwtDm+DxxmwhBTGC0PPTgjMGHm6/7+OZRQ0XZLXr6qNUEwtDm+DxxmwhBTGC0PPTgjMGHm6/7+OZRQ0XZLXr6qNUEwtDm+DxxmwhBTGC0PPTgjMGHm6/7+OZRQ0XZLXr6qNUEwtDm+DxxmwhBTGC0PPTgjMGHm6/7+OZRQ0XZLXr6qNUEwtDm+DxxmwhBTGC0PPTgjMGHm6/7+OZRQ0XZLXr6qNUEwtDm+DxxmwhBTGC0PPTgjMGHm6/7+OZRQ0XZLXr6qNUEwtDm+DxxmwhBTGC0PPTgjMGHm6/7+OZ');
      audio.volume = 0.3;
      audio.play().catch(() => {}); // Ignore errors if audio fails
    } catch (e) {
      // Silently fail if audio doesn't work
    }
  };

  const getCurrentLevel = () => {
    if (!roadmap) return null;
    let weekCounter = 0;
    for (let i = 0; i < roadmap.levels.length; i++) {
      const level = roadmap.levels[i];
      for (let j = 0; j < level.weeks.length; j++) {
        weekCounter++;
        if (weekCounter === roadmap.currentWeek) {
          return { levelIndex: i, weekIndex: j, level, week: level.weeks[j] };
        }
      }
    }
    return null;
  };

  const getWeekProgress = (week: Week) => {
    const total = week.dailyTasks.length;
    const completed = week.dailyTasks.filter((t) => t.completed).length;
    return { total, completed, percentage: total > 0 ? (completed / total) * 100 : 0 };
  };

  const advanceToNextWeek = () => {
    if (!roadmap || roadmap.currentWeek >= 12) return;
    
    const updatedRoadmap = { ...roadmap, currentWeek: roadmap.currentWeek + 1 };
    setRoadmap(updatedRoadmap);
    saveHobbyRoadmap(updatedRoadmap);
    setExpandedWeek(updatedRoadmap.currentWeek);
  };

  const isCurrentWeekComplete = () => {
    const currentInfo = getCurrentLevel();
    if (!currentInfo) return false;
    const progress = getWeekProgress(currentInfo.week);
    return progress.percentage === 100;
  };

  const handleDelete = () => {
    if (!roadmap) return;
    deleteHobbyRoadmap(roadmap.id);
    router.push("/dashboard");
  };

  const openResource = async (resource: Resource) => {
    if (resource.url) {
      window.open(resource.url, "_blank");
      return;
    }
    if (!resource.query) return;

    if (resource.type === "youtube") {
      // Try to get a direct video link via YouTube API
      try {
        const res = await fetch(
          `/api/youtube/search?q=${encodeURIComponent(resource.query)}`
        );
        const data = (await res.json()) as { url?: string; error?: string };
        if (data.url) {
          window.open(data.url, "_blank");
          return;
        }
      } catch {
        // Fall through to search fallback
      }
      // Fallback: open YouTube search
      const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(resource.query)}`;
      window.open(searchUrl, "_blank");
    } else if (resource.type === "article" || resource.type === "website") {
      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(resource.query)}`;
      window.open(searchUrl, "_blank");
    }
  };

  if (isLoading) {
    return <HobbySkeletonLoader />;
  }

  if (!roadmap) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Roadmap not found</p>
        <Button asChild>
          <Link href="/">Go Home</Link>
        </Button>
      </div>
    );
  }

  const currentInfo = getCurrentLevel();

  return (
    <div className="min-h-screen">
      {/* Navigation */}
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
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                <Compass className="h-4 w-4 text-primary" />
              </div>
              <span className="font-medium">{roadmap.hobbyName}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Week {roadmap.currentWeek} of 12
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => setShowDeleteConfirm(true)}
              aria-label="Delete roadmap"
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
            <h3 className="text-lg font-semibold">Delete Roadmap?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Are you sure you want to delete this hobby roadmap? This action cannot be undone.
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
        {/* Header */}
        <header className="animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="rounded-full bg-primary/10 px-3 py-1 text-primary ring-1 ring-primary/20">
                  {currentInfo?.level.name || "Beginner"}
                </span>
                <span>•</span>
                <span>{currentInfo?.week.theme || "Getting Started"}</span>
              </div>
              <h1 className="mt-3 text-3xl font-bold tracking-tight">
                {roadmap.hobbyName} Learning Path
              </h1>
              <p className="mt-2 text-muted-foreground">
                A 12-week structured curriculum to take you from beginner to proficient.
              </p>
            </div>
            {isCurrentWeekComplete() && roadmap.currentWeek < 12 && (
              <Button
                onClick={advanceToNextWeek}
                className="gap-2 shrink-0"
              >
                <CheckCircle2 className="h-4 w-4" />
                Advance to Week {roadmap.currentWeek + 1}
              </Button>
            )}
          </div>
        </header>

        {/* Level Navigation */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {roadmap.levels.map((level, levelIndex) => {
            const firstWeekOfLevel = levelIndex * 4 + 1;
            return (
              <button
                key={level.name}
                onClick={() => setExpandedWeek(firstWeekOfLevel)}
                className={`shrink-0 rounded-lg border px-4 py-2 text-sm font-medium transition-smooth ${levelIndex === (currentInfo?.levelIndex || 0)
                  ? "border-primary/50 bg-primary/10 text-foreground"
                  : "border-border/60 bg-background/50 text-muted-foreground hover:border-border hover:text-foreground"
                  }`}
              >
                {level.name}
                <span className="ml-2 text-xs opacity-60">
                  Weeks {firstWeekOfLevel}-{(levelIndex + 1) * 4}
                </span>
              </button>
            );
          })}
        </div>

        {/* Weeks Grid */}
        <section className="space-y-4 animate-slide-up delay-100">
          {roadmap.levels.map((level, levelIndex) => (
            <div key={level.name} className="space-y-3">
              <h2 className="text-lg font-semibold text-muted-foreground">
                {level.name} Level
              </h2>
              {level.weeks.map((week, weekIndex) => {
                const globalWeekNum = levelIndex * 4 + weekIndex + 1;
                const isExpanded = expandedWeek === globalWeekNum;
                const progress = getWeekProgress(week);
                const isCurrent = globalWeekNum === roadmap.currentWeek;

                return (
                  <Card
                    key={week.weekNumber}
                    className={`overflow-hidden border-border/60 bg-card/80 backdrop-blur-sm transition-all ${isCurrent ? "ring-1 ring-primary/30" : ""
                      }`}
                  >
                    <CardHeader
                      className="cursor-pointer"
                      onClick={() =>
                        setExpandedWeek(isExpanded ? null : globalWeekNum)
                      }
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {isExpanded ? (
                            <ChevronDown className="h-5 w-5 text-muted-foreground" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-muted-foreground" />
                          )}
                          <div>
                            <CardTitle className="text-base font-semibold">
                              Week {globalWeekNum}: {week.theme}
                            </CardTitle>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {progress.completed}/{progress.total} tasks completed
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {isCurrent && (
                            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                              Current
                            </span>
                          )}
                          {progress.percentage === 100 && (
                            <CheckCircle2 className="h-5 w-5 text-chart-2" />
                          )}
                        </div>
                      </div>
                      {/* Progress bar */}
                      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-500"
                          style={{ width: `${progress.percentage}%` }}
                        />
                      </div>
                    </CardHeader>

                    {isExpanded && (
                      <CardContent className="space-y-3 pt-0">
                        {week.dailyTasks.map((task, taskIndex) => (
                          <TaskCard
                            key={task.progression}
                            task={task}
                            onToggle={() =>
                              toggleTaskCompletion(levelIndex, weekIndex, taskIndex)
                            }
                            onOpenResource={openResource}
                          />
                        ))}
                      </CardContent>
                    )}
                  </Card>
                );
              })}
            </div>
          ))}
        </section>
      </main>

      {/* Chatbot */}
      <HobbyChat roadmap={roadmap} onUpdateRoadmap={(newRoadmap) => {
        setRoadmap(newRoadmap);
        saveHobbyRoadmap(newRoadmap);
      }} />
    </div>
  );
}

interface TaskCardProps {
  task: DailyTask;
  onToggle: () => void;
  onOpenResource: (resource: Resource) => void;
}

function TaskCard({ task, onToggle, onOpenResource }: TaskCardProps) {
  return (
    <div
      className={`rounded-lg border p-4 transition-smooth ${task.completed
        ? "border-border/40 bg-muted/30"
        : "border-border/60 bg-background/50 hover:bg-background/80"
        }`}
    >
      <div className="flex items-start gap-3">
        <Checkbox
          id={`task-${task.progression}`}
          checked={task.completed}
          onCheckedChange={onToggle}
          className="mt-1"
        />
        <div className="flex-1 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Label
                htmlFor={`task-${task.progression}`}
                className={`cursor-pointer text-sm font-medium ${task.completed ? "text-muted-foreground line-through" : ""
                  }`}
              >
                Progression {task.progression}: {task.title}
              </Label>
              <p
                className={`mt-1 text-sm ${task.completed ? "text-muted-foreground/60" : "text-muted-foreground"
                  }`}
              >
                {task.description}
              </p>
            </div>
          </div>

          {/* Resources */}
          {task.resources.length > 0 && (
            <div className="space-y-2 pt-2">
              <p className="text-xs font-medium text-muted-foreground">Resources:</p>
              <div className="space-y-2">
                {task.resources.map((resource, idx) => {
                  const canOpen = (resource.url || resource.query) && resource.type !== "practice";
                  const resourceTitle = resource.title ||
                    (resource.type === "youtube" ? "Watch Tutorial" :
                      resource.type === "article" ? "Read Article" :
                        resource.type === "website" ? "Visit Website" :
                          resource.type === "course" ? "View Course" :
                            "Practice");

                  return (
                    <button
                      key={idx}
                      onClick={() => canOpen && onOpenResource(resource)}
                      disabled={!canOpen}
                      className={`w-full flex items-start gap-3 rounded-lg border px-3 py-2.5 text-xs transition-smooth text-left ${canOpen ? "cursor-pointer" : "cursor-default"
                        } ${resource.type === "youtube"
                          ? "border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:border-red-500/30"
                          : resource.type === "article"
                            ? "border border-blue-500/20 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 hover:border-blue-500/30"
                            : resource.type === "website"
                              ? "border border-purple-500/20 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 hover:border-purple-500/30"
                              : resource.type === "course"
                                ? "border border-green-500/20 bg-green-500/10 text-green-400 hover:bg-green-500/20 hover:border-green-500/30"
                                : "border border-chart-2/20 bg-chart-2/10 text-chart-2"
                        }`}
                    >
                      {resource.type === "youtube" ? (
                        <Play className="h-4 w-4 shrink-0 mt-0.5" />
                      ) : resource.type === "article" || resource.type === "website" ? (
                        <ExternalLink className="h-4 w-4 shrink-0 mt-0.5" />
                      ) : resource.type === "course" ? (
                        <BookOpen className="h-4 w-4 shrink-0 mt-0.5" />
                      ) : (
                        <Sparkles className="h-4 w-4 shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="font-medium">{resourceTitle}</div>
                        {resource.description && (
                          <div className="text-xs opacity-75 mt-1 leading-relaxed">
                            {resource.description}
                          </div>
                        )}
                      </div>
                      <span className="opacity-60 shrink-0 text-xs mt-0.5">{resource.estimatedTime}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
