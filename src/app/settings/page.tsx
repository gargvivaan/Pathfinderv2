"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Check,
    Eye,
    EyeOff,
    Key,
    Moon,
    Palette,
    Settings,
    Sun,
    Monitor,
    Loader2,
    AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTheme } from "@/components/ThemeProvider";
import { getApiKey, saveApiKey, clearApiKey } from "@/lib/storage/settings";

const accentColors = [
    { id: "purple", label: "Purple", color: "oklch(0.7 0.2 290)" },
    { id: "blue", label: "Blue", color: "oklch(0.6 0.2 240)" },
    { id: "green", label: "Green", color: "oklch(0.65 0.2 145)" },
    { id: "orange", label: "Orange", color: "oklch(0.7 0.18 50)" },
] as const;

const themeOptions = [
    { id: "light", label: "Light", icon: Sun },
    { id: "dark", label: "Dark", icon: Moon },
    { id: "system", label: "System", icon: Monitor },
] as const;

export default function SettingsPage() {
    const { theme, accentColor, setTheme, setAccentColor } = useTheme();
    const [apiKey, setApiKeyState] = useState("");
    const [showApiKey, setShowApiKey] = useState(false);
    const [saved, setSaved] = useState(false);
    const [validating, setValidating] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);

    useEffect(() => {
        const storedKey = getApiKey();
        if (storedKey) {
            setApiKeyState(storedKey);
        }
    }, []);

    const handleSaveApiKey = async () => {
        if (!apiKey.trim()) return;

        setValidating(true);
        setValidationError(null);
        setSaved(false);

        try {
            const response = await fetch("/api/validate-key", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ apiKey: apiKey.trim() }),
            });

            const data = await response.json();

            if (data.valid) {
                saveApiKey(apiKey);
                setSaved(true);
                setTimeout(() => setSaved(false), 2000);
            } else {
                setValidationError(data.error || "Invalid API key");
            }
        } catch (error) {
            setValidationError("Failed to validate key");
        } finally {
            setValidating(false);
        }
    };

    const handleClearApiKey = () => {
        clearApiKey();
        setApiKeyState("");
        setValidationError(null);
    };

    return (
        <div className="min-h-screen">
            {/* Navigation */}
            <nav className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
                <div className="mx-auto flex h-16 max-w-4xl items-center gap-4 px-6">
                    <Button asChild variant="ghost" size="sm" className="gap-2" aria-label="Back to home">
                        <Link href="/">
                            <ArrowLeft className="h-4 w-4" />
                            Back
                        </Link>
                    </Button>
                    <div className="h-6 w-px bg-border" />
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                            <Settings className="h-4 w-4 text-primary" />
                        </div>
                        <span className="font-medium">Settings</span>
                    </div>
                </div>
            </nav>

            <main className="mx-auto flex max-w-4xl flex-col gap-6 px-6 py-10">
                {/* Theme Settings */}
                <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                                <Palette className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <CardTitle>Appearance</CardTitle>
                                <CardDescription>Customize the look and feel of Pathfinder</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Theme Mode */}
                        <div className="space-y-3">
                            <Label className="text-sm font-medium">Theme</Label>
                            <div className="flex gap-2">
                                {themeOptions.map((option) => {
                                    const Icon = option.icon;
                                    return (
                                        <button
                                            key={option.id}
                                            onClick={() => setTheme(option.id)}
                                            className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-all ${theme === option.id
                                                ? "border-primary bg-primary/10 text-primary"
                                                : "border-border/60 bg-background/50 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                                                }`}
                                        >
                                            <Icon className="h-4 w-4" />
                                            {option.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Accent Color */}
                        <div className="space-y-3">
                            <Label className="text-sm font-medium">Accent Color</Label>
                            <div className="flex gap-3">
                                {accentColors.map((color) => (
                                    <button
                                        key={color.id}
                                        onClick={() => setAccentColor(color.id)}
                                        className={`relative flex h-12 w-12 items-center justify-center rounded-full transition-all ${accentColor === color.id
                                            ? "ring-2 ring-offset-2 ring-offset-background"
                                            : "hover:scale-110"
                                            }`}
                                        style={{ backgroundColor: color.color, boxShadow: accentColor === color.id ? `0 0 20px ${color.color}` : undefined }}
                                        title={color.label}
                                    >
                                        {accentColor === color.id && (
                                            <Check className="h-5 w-5 text-white drop-shadow-md" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* API Key Settings */}
                <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                                <Key className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <CardTitle>AI Integration</CardTitle>
                                <CardDescription>
                                    Add your Google Gemini API key to enable the AI chatbot and roadmap generation
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="api-key" className="text-sm font-medium">
                                    Google Gemini API Key
                                </Label>
                                <div className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary border border-primary/20">
                                    Supported: Google Gemini
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <Input
                                        id="api-key"
                                        type={showApiKey ? "text" : "password"}
                                        value={apiKey}
                                        onChange={(e) => {
                                            setApiKeyState(e.target.value);
                                            setValidationError(null);
                                        }}
                                        placeholder="Enter your API key..."
                                        className={`pr-10 bg-background/50 ${validationError ? "border-destructive focus-visible:ring-destructive" : ""}`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowApiKey(!showApiKey)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                                <Button
                                    onClick={handleSaveApiKey}
                                    disabled={!apiKey.trim() || validating}
                                    className="gap-2 min-w-[80px]"
                                >
                                    {validating ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : saved ? (
                                        <>
                                            <Check className="h-4 w-4" />
                                            Saved
                                        </>
                                    ) : (
                                        "Save"
                                    )}
                                </Button>
                            </div>
                            {validationError && (
                                <div className="flex items-center gap-2 text-xs text-destructive animate-in slide-in-from-top-1">
                                    <AlertCircle className="h-3 w-3" />
                                    {validationError}
                                </div>
                            )}
                            <p className="text-xs text-muted-foreground">
                                Get your API key from{" "}
                                <a
                                    href="https://aistudio.google.com/app/apikey"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary hover:underline"
                                >
                                    Google AI Studio
                                </a>
                                . Your key is stored locally in your browser and never sent to our servers.
                            </p>
                        </div>

                        {apiKey && !validationError && !validating && saved && (
                            <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-4 py-3 animate-in fade-in slide-in-from-bottom-2">
                                <div className="flex items-center gap-2 text-sm">
                                    <div className="h-2 w-2 rounded-full bg-chart-2" />
                                    <span className="text-muted-foreground">API key valid & configured</span>
                                </div>
                                <Button variant="ghost" size="sm" onClick={handleClearApiKey} className="text-destructive hover:text-destructive">
                                    Remove
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
