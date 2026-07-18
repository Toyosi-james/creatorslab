"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Camera, Save } from "lucide-react";

import { PageHeader } from "@/components/layout/app-shell";
import { MotionPage } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WRITING_TONES } from "@/constants/content";
import { CONNECTED_PLATFORMS } from "@/constants/platforms";
import { cn } from "@/lib/cn";
import { authService } from "@/services/auth";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/providers/toast-provider";

export function ProfileView() {
  const { user, refresh } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [defaultTone, setDefaultTone] = useState(user?.defaultTone ?? "professional");
  const [preferredPlatforms, setPreferredPlatforms] = useState(
    user?.preferredPlatforms ?? ["instagram"],
  );
  const [isSaving, setIsSaving] = useState(false);

  function togglePlatform(id) {
    setPreferredPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  }

  async function handleSave() {
    setIsSaving(true);
    try {
      await authService.updateProfile({
        name,
        email,
        defaultTone,
        preferredPlatforms,
      });
      await refresh();
      toast({ title: "Profile updated", variant: "success" });
    } catch (err) {
      toast({ title: "Update failed", description: err.message, variant: "error" });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        variant="featured"
        eyebrow="Profile"
        title="Your creator"
        titleHighlight="profile"
        description="Name, platforms, and default writing tone."
      />
      <MotionPage className="space-y-4 sm:space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-4 sm:p-6"
        >
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-5">
            <div className="relative">
              <div className="flex h-20 w-20 items-center justify-center rounded-full icon-surface text-2xl font-semibold">
                {user?.name?.[0]?.toUpperCase() ?? "C"}
              </div>
              <button
                type="button"
                className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border border-border/60 bg-card shadow-sm transition-colors hover:bg-muted"
                aria-label="Change photo"
              >
                <Camera className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-lg font-semibold">{user?.name ?? "Creator"}</h2>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
              <p className="mt-1 text-xs text-accent-hover">
                {preferredPlatforms.length} platform{preferredPlatforms.length !== 1 ? "s" : ""} selected
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass-card space-y-5 rounded-2xl p-4 sm:space-y-6 sm:p-6"
        >
          <div>
            <p className="field-label mb-4">Account details</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="name" className="field-label block">
                  Name
                </label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="field-label block">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-border/40 pt-5 sm:pt-6">
            <p className="field-label mb-3">Preferred platforms</p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2">
              {CONNECTED_PLATFORMS.map((p) => {
                const selected = preferredPlatforms.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePlatform(p.id)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-all",
                      selected
                        ? "border-accent/40 bg-accent-subtle text-accent-hover"
                        : "border-border/60 text-muted-foreground hover:border-accent/20 hover:text-foreground",
                    )}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full ring-1 ring-white/10"
                      style={{ backgroundColor: p.color }}
                    />
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-border/40 pt-5 sm:pt-6">
            <p className="field-label mb-3">Default writing tone</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {WRITING_TONES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDefaultTone(t.id)}
                  className={cn(
                    "rounded-lg border px-3 py-2.5 text-left text-xs transition-all",
                    defaultTone === t.id
                      ? "border-accent/40 bg-accent-subtle font-medium text-accent-hover"
                      : "border-border/60 text-muted-foreground hover:border-accent/20 hover:text-foreground",
                  )}
                >
                  {t.emoji} {t.label}
                  <span className="mt-0.5 block text-[11px] font-normal text-muted-foreground">
                    {t.description}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-border/40 pt-5 sm:pt-6">
            <Button className="w-full sm:w-auto" isLoading={isSaving} onClick={handleSave}>
              <Save className="h-4 w-4" />
              Save profile
            </Button>
          </div>
        </motion.div>
      </MotionPage>
    </>
  );
}
