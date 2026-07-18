"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import { PageHeader } from "@/components/layout/app-shell";
import { MotionPage } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/ui/form-select";
import { settingsService } from "@/services/settings";
import { useToast } from "@/providers/toast-provider";

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border/50 bg-card/30 px-3 py-3 transition-colors hover:border-accent/20 sm:gap-4 sm:px-4 sm:py-3.5">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {description ? (
          <p className="text-xs text-muted-foreground">{description}</p>
        ) : null}
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded accent-foreground"
      />
    </label>
  );
}

export function SettingsView() {
  const { toast } = useToast();
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    settingsService.get().then(setSettings);
  }, []);

  async function update(key, value) {
    const next = await settingsService.update({ [key]: value });
    setSettings(next);
    toast({ title: "Settings saved", variant: "success" });
  }

  if (!settings) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-foreground/30 border-t-foreground" />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        variant="featured"
        eyebrow="Settings"
        title="Your"
        titleHighlight="preferences"
        description="Notifications, AI defaults, and account management."
      />
      <MotionPage className="space-y-4 sm:space-y-6">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card space-y-2.5 rounded-2xl p-4 sm:space-y-3 sm:p-5"
        >
          <h3 className="field-label">Notifications</h3>
          <ToggleRow
            label="Email notifications"
            description="Product updates and tips"
            checked={settings.emailNotifications}
            onChange={(v) => update("emailNotifications", v)}
          />
          <ToggleRow
            label="Push notifications"
            description="Reminders and alerts"
            checked={settings.pushNotifications}
            onChange={(v) => update("pushNotifications", v)}
          />
          <ToggleRow
            label="Weekly digest"
            description="Summary of your content activity"
            checked={settings.weeklyDigest}
            onChange={(v) => update("weeklyDigest", v)}
          />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass-card space-y-2.5 rounded-2xl p-4 sm:space-y-3 sm:p-5"
        >
          <h3 className="field-label">AI preferences</h3>
          <ToggleRow
            label="Auto-run content review"
            description="Show writing feedback after generation"
            checked={settings.aiAutoReview}
            onChange={(v) => update("aiAutoReview", v)}
          />
          <ToggleRow
            label="Include emojis by default"
            description="Add emojis to generated content"
            checked={settings.aiDefaultEmojis}
            onChange={(v) => update("aiDefaultEmojis", v)}
          />
          <ToggleRow
            label="Include hashtags by default"
            description="For Instagram and TikTok content"
            checked={settings.aiDefaultHashtags}
            onChange={(v) => update("aiDefaultHashtags", v)}
          />
          <div className="space-y-1.5 pt-2">
            <label htmlFor="creativity" className="text-xs text-muted-foreground">
              AI creativity
            </label>
            <FormSelect
              id="creativity"
              value={settings.aiCreativity}
              onChange={(value) => update("aiCreativity", value)}
              options={[
                { value: "conservative", label: "Conservative" },
                { value: "balanced", label: "Balanced" },
                { value: "creative", label: "Creative" },
              ]}
            />
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card rounded-2xl p-4 sm:p-5"
        >
          <h3 className="field-label">Account</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outline" size="sm">
              Change password
            </Button>
            <Button variant="destructive" size="sm">
              Delete account
            </Button>
          </div>
        </motion.section>
      </MotionPage>
    </>
  );
}
