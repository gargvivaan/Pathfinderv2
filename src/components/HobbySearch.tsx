"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, Loader2, Search, Sparkles, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { saveHobbyRoadmap } from "@/lib/storage/localStorage";
import type { HobbyRoadmap } from "@/types/hobby";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const levels = ["Beginner", "Intermediate", "Pro"] as const;

const popularHobbies = [
  "Oil Painting",
  "Guitar",
  "Photography",
  "Chess",
  "Cooking",
  "Drawing",
];

export function HobbySearch() {
  const router = useRouter();
  const [hobby, setHobby] = useState("");
  const [level, setLevel] = useState<(typeof levels)[number] | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!hobby.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      let storedApiKey: string | null = null;
      try {
        storedApiKey = typeof window !== "undefined" ? localStorage.getItem("pathfinder-api-key") : null;
      } catch {
        // localStorage not available
      }
      const response = await fetch("/api/hobby/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hobby: hobby.trim(), level: level || undefined, apiKey: storedApiKey }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || errorData.error || "Generation failed");
      }

      const data = (await response.json()) as HobbyRoadmap;
      saveHobbyRoadmap(data);
      setIsLoading(false);
      router.push(`/hobby/${data.id}`);
    } catch (error) {
      console.error("Failed to generate roadmap:", error);
      setError(error instanceof Error ? error.message : "Failed to generate roadmap. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <Card className="group relative overflow-hidden border-border/60 bg-card/80 backdrop-blur-sm transition-smooth hover:border-primary/30">
      {/* Decorative gradient */}
      <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-primary/10 blur-3xl transition-all duration-500 group-hover:bg-primary/20" />

      <CardHeader className="relative">
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
          <BookOpen className="h-5 w-5 text-primary" />
        </div>
        <CardTitle className="text-xl font-semibold">Hobby Learner</CardTitle>
        <CardDescription className="text-muted-foreground">
          Generate a structured roadmap with daily practice tasks and curated resources.
        </CardDescription>
      </CardHeader>

      <CardContent className="relative">
        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              What do you want to learn?
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={hobby}
                onChange={(e) => setHobby(e.target.value)}
                placeholder="e.g., Oil Painting, Guitar, Chess..."
                className="pl-10 bg-background/50 border-border/60 focus:border-primary/50 focus:ring-primary/20"
                aria-label="Hobby search"
              />
            </div>
          </div>

          {/* Quick suggestions */}
          <div className="flex flex-wrap gap-2">
            {popularHobbies.slice(0, 4).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setHobby(item)}
                className="rounded-full border border-border/60 bg-background/50 px-3 py-1 text-xs text-muted-foreground transition-smooth hover:border-primary/40 hover:bg-primary/5 hover:text-foreground"
              >
                {item}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Starting level
            </label>
            <Select
              value={level || undefined}
              onValueChange={(value) =>
                setLevel(value as (typeof levels)[number])
              }
            >
              <SelectTrigger className="bg-background/50 border-border/60 focus:border-primary/50 focus:ring-primary/20">
                <SelectValue placeholder="Choose a level (optional)" />
              </SelectTrigger>
              <SelectContent>
                {levels.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 animate-in slide-in-from-top-1">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                <div className="flex-1 space-y-3">
                  <div>
                    <p className="text-sm text-destructive font-semibold">😕 Couldn't create your roadmap</p>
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
            disabled={!hobby.trim() || isLoading}
            className="w-full gap-2 bg-primary hover:bg-primary/90 glow-primary transition-all duration-300"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating roadmap...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Roadmap
              </>
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            AI will create a 12-week curriculum with daily tasks and free resources.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
