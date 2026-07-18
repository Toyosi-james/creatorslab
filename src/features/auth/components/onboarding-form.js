"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { WRITING_TONES } from "@/constants/content";
import { CONNECTED_PLATFORMS } from "@/constants/platforms";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/cn";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/providers/toast-provider";

export function OnboardingForm() {
  const router = useRouter();
  const { completeOnboarding } = useAuth();
  const { toast } = useToast();
  const [platforms, setPlatforms] = useState(["instagram"]);
  const [defaultTone, setDefaultTone] = useState("professional");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function togglePlatform(id) {
    setPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  }

  async function handleFinish() {
    setError("");
    if (platforms.length === 0) {
      setError("Select at least one platform.");
      return;
    }
    setIsLoading(true);
    try {
      await completeOnboarding({ preferredPlatforms: platforms, defaultTone });
      toast({ title: "You're all set! ✨", variant: "success" });
      router.push(ROUTES.create);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {error ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive-muted px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="space-y-4">
        <div>
          <p className="text-sm font-medium">Where do you create?</p>
          <p className="text-xs text-muted-foreground">AI will tailor content to each platform</p>
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
          {CONNECTED_PLATFORMS.map((p) => {
            const selected = platforms.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => togglePlatform(p.id)}
                className={cn(
                  "rounded-lg border px-2.5 py-2 text-left text-xs transition-all sm:px-3 sm:py-2.5 sm:text-sm",
                  selected
                    ? "border-accent bg-accent-subtle text-foreground"
                    : "border-border bg-muted text-muted-foreground hover:border-accent/40",
                )}
              >
                <span
                  className="mr-2 inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: p.color }}
                />
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <p className="text-sm font-medium">Default writing tone</p>
          <p className="text-xs text-muted-foreground">You can change this anytime</p>
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
          {WRITING_TONES.map((tone) => (
            <button
              key={tone.id}
              type="button"
              onClick={() => setDefaultTone(tone.id)}
              className={cn(
                "rounded-lg border px-2.5 py-2 text-left text-xs transition-all sm:px-3 sm:py-2.5 sm:text-sm",
                defaultTone === tone.id
                  ? "border-accent bg-accent-subtle"
                  : "border-border bg-muted text-muted-foreground hover:border-accent/40",
              )}
            >
              <span className="mr-1.5">{tone.emoji}</span>
              {tone.label}
            </button>
          ))}
        </div>
      </div>

      <Button className="w-full" isLoading={isLoading} onClick={handleFinish}>
        Start creating
      </Button>
    </div>
  );
}
