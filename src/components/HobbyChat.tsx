"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, User, Bot, X, MessageSquare, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { HobbyRoadmap } from "@/types/hobby";

interface Message {
    role: "user" | "ai";
    content: string;
}

interface HobbyChatProps {
    roadmap: HobbyRoadmap;
    onUpdateRoadmap: (newRoadmap: HobbyRoadmap) => void;
}

export function HobbyChat({ roadmap, onUpdateRoadmap }: HobbyChatProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        {
            role: "ai",
            content: "Hi! I'm your hobby coach. Ask me anything about your plan, or tell me if you want to make it easier or harder!",
        },
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMsg = input.trim();
        setInput("");
        setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
        setIsLoading(true);

        try {
            const storedApiKey = typeof window !== "undefined" 
                ? (() => { try { return localStorage.getItem("pathfinder-api-key"); } catch { return null; } })()
                : null;
            const response = await fetch("/api/hobby/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: userMsg, roadmap, apiKey: storedApiKey }),
            });

            const data = await response.json();

            if (data.error) throw new Error(data.error);

            setMessages((prev) => [...prev, { role: "ai", content: data.answer }]);

            if (data.updatedRoadmap) {
                onUpdateRoadmap(data.updatedRoadmap);
                // Add a system message about the update
                setMessages((prev) => [
                    ...prev,
                    {
                        role: "ai",
                        content: "✅ I've updated your roadmap based on your request!",
                    },
                ]);
            }
        } catch (error) {
            console.error("Chat error:", error);
            setMessages((prev) => [
                ...prev,
                {
                    role: "ai",
                    content: "Sorry, I encountered an error. Please try again.",
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) {
        return (
            <Button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 animate-in fade-in zoom-in"
                size="icon"
                aria-label="Open hobby coach chat"
            >
                <MessageSquare className="h-6 w-6" />
            </Button>
        );
    }

    return (
        <Card className="fixed bottom-6 right-6 w-[350px] sm:w-[400px] shadow-2xl animate-in slide-in-from-bottom-5 z-50 border-border/60 backdrop-blur-xl bg-background/95">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 border-b border-border/40 p-4">
                <div className="flex items-center gap-2">
                    <div className="bg-primary/10 p-1.5 rounded-lg">
                        <Sparkles className="h-4 w-4 text-primary" />
                    </div>
                    <CardTitle className="text-base font-medium">Hobby Coach</CardTitle>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => setIsOpen(false)}
                    aria-label="Close chat"
                >
                    <X className="h-4 w-4" />
                </Button>
            </CardHeader>

            <CardContent className="p-0">
                <div className="h-[400px] flex flex-col">
                    <ScrollArea className="flex-1 p-4">
                        <div className="space-y-4">
                            {messages.map((msg, i) => (
                                <div
                                    key={i}
                                    className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""
                                        }`}
                                >
                                    <div
                                        className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center ${msg.role === "user"
                                            ? "bg-primary text-primary-foreground"
                                            : "bg-muted text-muted-foreground"
                                            }`}
                                    >
                                        {msg.role === "user" ? (
                                            <User className="h-4 w-4" />
                                        ) : (
                                            <Bot className="h-4 w-4" />
                                        )}
                                    </div>
                                    <div
                                        className={`rounded-lg px-3 py-2 text-sm max-w-[80%] ${msg.role === "user"
                                            ? "bg-primary text-primary-foreground"
                                            : "bg-muted"
                                            }`}
                                    >
                                        {msg.content}
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex gap-3">
                                    <div className="h-8 w-8 shrink-0 rounded-full bg-muted flex items-center justify-center">
                                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                    </div>
                                    <div className="bg-muted rounded-lg px-3 py-2 text-sm text-muted-foreground italic">
                                        Thinking...
                                    </div>
                                </div>
                            )}
                            <div ref={scrollRef} />
                        </div>
                    </ScrollArea>

                    <div className="p-4 border-t border-border/40 bg-muted/20">
                        <form onSubmit={handleSubmit} className="flex gap-2">
                            <Input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Ask specific questions..."
                                className="bg-background"
                            />
                            <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
                                <Send className="h-4 w-4" />
                            </Button>
                        </form>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
