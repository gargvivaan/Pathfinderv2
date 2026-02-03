"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, KeyRound } from "lucide-react";
import { getApiKey } from "@/lib/storage/settings";
import Link from "next/link";

export function ApiKeyStatus() {
  const [hasKey, setHasKey] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkApiKey();
    
    // Listen for API key changes
    const handleKeyChange = () => checkApiKey();
    window.addEventListener("api-key-changed", handleKeyChange);
    
    return () => window.removeEventListener("api-key-changed", handleKeyChange);
  }, []);

  const checkApiKey = () => {
    try {
      const key = getApiKey();
      setHasKey(!!key);
    } catch {
      // localStorage not available
      setHasKey(false);
    }
    setIsLoading(false);
  };

  if (isLoading) return null;

  return (
    <Link 
      href="/settings" 
      className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-all hover:bg-accent"
      title={hasKey ? "API key configured" : "Add API key to enable AI features"}
    >
      {hasKey ? (
        <>
          <div className="h-2 w-2 rounded-full bg-chart-2 animate-pulse" />
          <CheckCircle2 className="h-3.5 w-3.5 text-chart-2" />
          <span className="text-muted-foreground hidden sm:inline">API Ready</span>
        </>
      ) : (
        <>
          <AlertCircle className="h-3.5 w-3.5 text-chart-5" />
          <KeyRound className="h-3.5 w-3.5 text-chart-5" />
          <span className="text-muted-foreground hidden sm:inline">Add Key</span>
        </>
      )}
    </Link>
  );
}
