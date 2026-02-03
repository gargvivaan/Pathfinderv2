"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Command, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function KeyboardShortcuts() {
  const router = useRouter();
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      // Show help modal with ?
      if (e.key === "?" && !showHelp) {
        e.preventDefault();
        setShowHelp(true);
        return;
      }

      // Close modals with Escape
      if (e.key === "Escape") {
        setShowHelp(false);
        return;
      }

      // Navigation shortcuts
      if (e.key === "d") {
        e.preventDefault();
        router.push("/dashboard");
      } else if (e.key === "h") {
        e.preventDefault();
        router.push("/");
      } else if (e.key === "s") {
        e.preventDefault();
        router.push("/settings");
      } else if (e.key === "n") {
        e.preventDefault();
        router.push("/");
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [router, showHelp]);

  if (!showHelp) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-in fade-in"
      onClick={() => setShowHelp(false)}
    >
      <div 
        className="mx-4 w-full max-w-md rounded-xl border border-border/60 bg-card p-6 shadow-2xl animate-in zoom-in slide-in-from-bottom-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <Command className="h-4 w-4 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">Keyboard Shortcuts</h3>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHelp(false)}
            aria-label="Close shortcuts help"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-border/40">
            <span className="text-sm text-muted-foreground">Show this help</span>
            <kbd className="px-2 py-1 text-xs font-semibold bg-muted border border-border rounded">?</kbd>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border/40">
            <span className="text-sm text-muted-foreground">Go to Dashboard</span>
            <kbd className="px-2 py-1 text-xs font-semibold bg-muted border border-border rounded">D</kbd>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border/40">
            <span className="text-sm text-muted-foreground">Go to Home</span>
            <kbd className="px-2 py-1 text-xs font-semibold bg-muted border border-border rounded">H</kbd>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border/40">
            <span className="text-sm text-muted-foreground">Go to Settings</span>
            <kbd className="px-2 py-1 text-xs font-semibold bg-muted border border-border rounded">S</kbd>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border/40">
            <span className="text-sm text-muted-foreground">Create New</span>
            <kbd className="px-2 py-1 text-xs font-semibold bg-muted border border-border rounded">N</kbd>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-muted-foreground">Close dialogs</span>
            <kbd className="px-2 py-1 text-xs font-semibold bg-muted border border-border rounded">Esc</kbd>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-border/40">
          <p className="text-xs text-muted-foreground text-center">
            Press <kbd className="px-1.5 py-0.5 text-xs bg-muted border border-border rounded">?</kbd> anytime to show shortcuts
          </p>
        </div>
      </div>
    </div>
  );
}
