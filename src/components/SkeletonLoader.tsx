import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function HobbySkeletonLoader() {
  return (
    <div className="min-h-screen">
      {/* Navigation Skeleton */}
      <nav className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <div className="h-8 w-20 skeleton rounded-lg" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-32 skeleton rounded-lg" />
          </div>
        </div>
      </nav>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10">
        {/* Header Skeleton */}
        <header className="animate-fade-in">
          <div className="h-6 w-32 skeleton rounded mb-3" />
          <div className="h-9 w-64 skeleton rounded mb-2" />
          <div className="h-5 w-96 skeleton rounded" />
        </header>

        {/* Level Navigation Skeleton */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-10 w-32 skeleton rounded-lg shrink-0" />
          ))}
        </div>

        {/* Weeks Grid Skeleton */}
        <section className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="overflow-hidden border-border/60 bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="h-5 w-5 skeleton rounded" />
                    <div className="space-y-2 flex-1">
                      <div className="h-5 w-48 skeleton rounded" />
                      <div className="h-4 w-32 skeleton rounded" />
                    </div>
                  </div>
                </div>
                <div className="mt-3 h-1.5 w-full skeleton rounded-full" />
              </CardHeader>
            </Card>
          ))}
        </section>
      </main>
    </div>
  );
}

export function WorkoutSkeletonLoader() {
  return (
    <div className="min-h-screen">
      {/* Navigation Skeleton */}
      <nav className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <div className="h-8 w-20 skeleton rounded-lg" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-32 skeleton rounded-lg" />
          </div>
        </div>
      </nav>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10">
        {/* Header Skeleton */}
        <header className="animate-fade-in">
          <div className="h-6 w-32 skeleton rounded mb-3" />
          <div className="h-9 w-64 skeleton rounded mb-2" />
          <div className="h-5 w-96 skeleton rounded" />
        </header>

        {/* Stats Skeleton */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="h-6 w-32 skeleton rounded" />
            <div className="h-2 w-32 skeleton rounded-full" />
          </div>
          <div className="h-10 w-32 skeleton rounded-lg" />
        </div>

        {/* Day Pills Skeleton */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="h-16 w-24 skeleton rounded-lg shrink-0" />
          ))}
        </div>

        {/* Workout Card Skeleton */}
        <Card className="overflow-hidden border-border/60 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 skeleton rounded-lg" />
                <div className="space-y-2">
                  <div className="h-6 w-24 skeleton rounded" />
                  <div className="h-4 w-32 skeleton rounded" />
                </div>
              </div>
              <div className="h-10 w-32 skeleton rounded-lg" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-start gap-4 rounded-lg border border-border/60 bg-background/50 p-4">
                <div className="h-8 w-8 skeleton rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-48 skeleton rounded" />
                  <div className="h-4 w-64 skeleton rounded" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export function DashboardSkeletonLoader() {
  return (
    <div className="min-h-screen">
      {/* Navigation Skeleton */}
      <nav className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="h-8 w-32 skeleton rounded-lg" />
          <div className="flex items-center gap-2">
            <div className="h-8 w-20 skeleton rounded-lg" />
            <div className="h-8 w-24 skeleton rounded-lg" />
          </div>
        </div>
      </nav>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10">
        {/* Header Skeleton */}
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="h-4 w-32 skeleton rounded" />
            <div className="h-9 w-48 skeleton rounded" />
          </div>
          <div className="flex gap-3">
            <div className="h-9 w-28 skeleton rounded-lg" />
            <div className="h-9 w-32 skeleton rounded-lg" />
          </div>
        </header>

        {/* Progress Cards Skeleton */}
        <section className="grid gap-6 md:grid-cols-2">
          {[1, 2].map((i) => (
            <Card key={i} className="overflow-hidden border-border/60 bg-card/80 backdrop-blur-sm">
              <CardHeader className="pb-2">
                <div className="h-5 w-32 skeleton rounded mb-2" />
                <div className="flex items-center gap-2">
                  <div className="h-6 w-40 skeleton rounded" />
                  <div className="h-5 w-20 skeleton rounded-full" />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="h-4 w-full skeleton rounded" />
                <div className="space-y-1">
                  <div className="h-3 w-full skeleton rounded" />
                  <div className="h-2 w-full skeleton rounded-full" />
                </div>
              </CardContent>
            </Card>
          ))}
        </section>

        {/* Stats Skeleton */}
        <section className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-border/60 bg-card/50 p-4 text-center">
              <div className="h-6 w-8 skeleton rounded mx-auto mb-1" />
              <div className="h-8 w-16 skeleton rounded mx-auto mb-1" />
              <div className="h-3 w-24 skeleton rounded mx-auto" />
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
