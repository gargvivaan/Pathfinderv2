"use client";

import { useEffect, useState } from "react";
import { X, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export function OnboardingBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    // Check if user has seen the banner before
    try {
      const hasSeenBanner = localStorage.getItem("pathfinder-onboarding-seen");
      if (!hasSeenBanner) {
        setIsVisible(true);
      }
    } catch {
      // localStorage not available (private browsing, etc.)
      // Show banner anyway as it's useful for new users
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsVisible(false);
      try {
        localStorage.setItem("pathfinder-onboarding-seen", "true");
      } catch {
        // Silently fail if localStorage is not available
      }
    }, 300);
  };

  if (!isVisible) return null;

  return (
    <div 
      className={`relative overflow-hidden border-b border-primary/20 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 animate-in slide-in-from-top ${
        isClosing ? "animate-out slide-out-to-top" : ""
      }`}
    >
      <div className="mx-auto max-w-6xl px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="hidden sm:flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">
                👋 Welcome to Pathfinder!
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Add your free Google Gemini API key in Settings to unlock AI-powered roadmaps and workout plans.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild size="sm" variant="default" className="gap-2 shrink-0">
              <Link href="/settings">
                Get Started
                <ArrowRight className="h-3 w-3" />
              </Link>
            </Button>
            <Button 
              size="sm" 
              variant="ghost" 
              onClick={handleDismiss}
              className="shrink-0"
              aria-label="Dismiss banner"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
