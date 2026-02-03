import Link from "next/link";
import { HobbySearch } from "@/components/HobbySearch";
import { WorkoutForm } from "@/components/WorkoutForm";
import { ApiKeyStatus } from "@/components/ApiKeyStatus";
import { OnboardingBanner } from "@/components/OnboardingBanner";
import { Compass, LayoutDashboard, Settings, Sparkles, Target, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Onboarding Banner */}
      <OnboardingBanner />
      
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
              <Compass className="h-5 w-5 text-primary" />
            </div>
            <span className="text-lg font-semibold tracking-tight">Pathfinder</span>
          </div>
          <div className="flex items-center gap-2">
            <ApiKeyStatus />
            <Button asChild variant="ghost" size="sm" aria-label="Open settings">
              <Link href="/settings">
                <Settings className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="sm" className="gap-2">
              <Link href="/dashboard">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
            </Button>
          </div>
        </div>
      </nav>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-6 py-16">
        {/* Hero Section */}
        <section className="flex flex-col items-center gap-8 text-center animate-fade-in">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary">
            <Sparkles className="h-4 w-4" />
            AI-powered learning & training
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight md:text-6xl lg:text-7xl">
              Master any hobby.
              <br />
              <span className="gradient-text">Train smarter.</span>
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground md:text-xl">
              Pathfinder uses AI to design structured learning roadmaps and
              equipment-aware workout plans tailored to your goals.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <div className="flex items-center gap-2 rounded-full border border-border/60 bg-card/50 px-4 py-2 transition-smooth hover:border-primary/40 hover:bg-primary/5">
              <Target className="h-4 w-4 text-primary" />
              <span>12-week roadmaps</span>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-border/60 bg-card/50 px-4 py-2 transition-smooth hover:border-primary/40 hover:bg-primary/5">
              <Zap className="h-4 w-4 text-chart-3" />
              <span>Goal-based workouts</span>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-border/60 bg-card/50 px-4 py-2 transition-smooth hover:border-primary/40 hover:bg-primary/5">
              <Sparkles className="h-4 w-4 text-chart-5" />
              <span>Daily progress tracking</span>
            </div>
          </div>
        </section>

        {/* Cards Section */}
        <section className="grid gap-8 lg:grid-cols-2">
          <div className="animate-slide-up delay-100">
            <HobbySearch />
          </div>
          <div className="animate-slide-up delay-200">
            <WorkoutForm />
          </div>
        </section>

        {/* Features Grid */}
        <section className="animate-fade-in delay-300">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
              Why Pathfinder?
            </h2>
            <p className="mt-2 text-muted-foreground">
              Built for people who want to learn faster and train better.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Smart Roadmaps",
                description: "AI breaks down any hobby into daily actionable tasks with curated free resources.",
                icon: "🗺️",
              },
              {
                title: "Equipment Aware",
                description: "Workouts adapt to what you have—dumbbells, bands, or just your bodyweight.",
                icon: "🏋️",
              },
              {
                title: "Progressive Overload",
                description: "Each week builds on the last with automatic difficulty scaling.",
                icon: "📈",
              },
              {
                title: "Daily Checklists",
                description: "Simple task lists keep you accountable and track your streak.",
                icon: "✅",
              },
              {
                title: "YouTube Integration",
                description: "Get curated video suggestions for each learning task.",
                icon: "🎬",
              },
              {
                title: "Goal-Based Training",
                description: "Hypertrophy, endurance, or mobility—rep ranges adjust automatically.",
                icon: "🎯",
              },
            ].map((feature, index) => (
              <div
                key={feature.title}
                className="group relative rounded-xl border border-border/60 bg-card/50 p-6 transition-smooth hover:border-primary/40 hover:bg-card/80"
                style={{ animationDelay: `${(index + 4) * 100}ms` }}
              >
                <div className="mb-3 text-2xl">{feature.icon}</div>
                <h3 className="mb-1 font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-card/30">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4" />
            <span>Pathfinder</span>
          </div>
          <span>Learn hobbies. Train smarter.</span>
        </div>
      </footer>
    </div>
  );
}
