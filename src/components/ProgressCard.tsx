import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProgressCardProps {
  title: string;
  subtitle: string;
  level: string;
  week: number;
  progressLabel: string;
  progressValue: number;
  accentColor?: "primary" | "chart-3" | "chart-2";
  href?: string;
}

const colorMap = {
  primary: {
    bg: "bg-primary/10",
    ring: "ring-primary/20",
    text: "text-primary",
    bar: "bg-primary",
    glow: "bg-primary/10",
  },
  "chart-3": {
    bg: "bg-chart-3/10",
    ring: "ring-chart-3/20",
    text: "text-chart-3",
    bar: "bg-chart-3",
    glow: "bg-chart-3/10",
  },
  "chart-2": {
    bg: "bg-chart-2/10",
    ring: "ring-chart-2/20",
    text: "text-chart-2",
    bar: "bg-chart-2",
    glow: "bg-chart-2/10",
  },
};

export function ProgressCard({
  title,
  subtitle,
  level,
  week,
  progressLabel,
  progressValue,
  accentColor = "primary",
  href,
}: ProgressCardProps) {
  const colors = colorMap[accentColor];

  // Get milestone message based on progress
  const getMilestone = (progress: number) => {
    if (progress >= 100) return { emoji: "🎉", text: "Complete!", color: "text-chart-2" };
    if (progress >= 75) return { emoji: "🔥", text: "Almost there!", color: "text-chart-5" };
    if (progress >= 50) return { emoji: "🎯", text: "Halfway!", color: "text-chart-3" };
    if (progress >= 25) return { emoji: "💪", text: "Great start!", color: colors.text };
    if (progress > 0) return { emoji: "🚀", text: "Let's go!", color: colors.text };
    return null;
  };

  const milestone = getMilestone(progressValue);

  const content = (
    <Card className="group relative overflow-hidden border-border/60 bg-card/80 backdrop-blur-sm transition-smooth hover:border-border">
      {/* Decorative glow */}
      <div className={`absolute -right-16 -top-16 h-32 w-32 rounded-full ${colors.glow} blur-3xl transition-all duration-500 group-hover:scale-150`} />
      
      <CardHeader className="relative pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold">{title}</CardTitle>
          {href && (
            <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-lg font-medium">{subtitle}</span>
          <span className={`rounded-full ${colors.bg} ${colors.ring} ring-1 px-2 py-0.5 text-xs font-medium ${colors.text}`}>
            {level}
          </span>
        </div>
      </CardHeader>
      
      <CardContent className="relative space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Week {week}</span>
          <span className="text-muted-foreground/50">•</span>
          <span className="text-sm text-muted-foreground">{progressLabel}</span>
        </div>
        
        {/* Progress bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Progress</span>
            <div className="flex items-center gap-1.5">
              {milestone && (
                <span className={`text-xs font-medium ${milestone.color} flex items-center gap-1`}>
                  <span>{milestone.emoji}</span>
                  <span>{milestone.text}</span>
                </span>
              )}
              <span className={`font-medium ${colors.text}`}>{progressValue}%</span>
            </div>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full ${colors.bar} transition-all duration-500 ${
                progressValue >= 100 ? "animate-pulse" : ""
              }`}
              style={{ width: `${progressValue}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        {content}
      </Link>
    );
  }

  return content;
}
