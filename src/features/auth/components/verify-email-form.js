"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEMO_VERIFY_CODE } from "@/constants/auth";
import { ROUTES } from "@/constants/routes";
import { authService } from "@/services/auth";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/providers/toast-provider";

export function VerifyEmailForm() {
  const router = useRouter();
  const { verifyEmail } = useAuth();
  const { toast } = useToast();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      await verifyEmail(code);
      toast({ title: "Email verified!", variant: "success" });
      router.push(ROUTES.onboarding);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResend() {
    setIsResending(true);
    try {
      await authService.resendVerification();
      toast({ title: "Code resent", description: "Check your inbox." });
    } finally {
      setIsResending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-lg border border-accent/20 bg-accent-subtle px-4 py-3 text-sm text-muted-foreground">
        Demo code: <code className="font-mono text-accent">{DEMO_VERIFY_CODE}</code>
      </div>

      {error ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive-muted px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label htmlFor="code" className="text-xs font-medium text-muted-foreground">
          Verification code
        </label>
        <Input
          id="code"
          placeholder="000000"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          maxLength={6}
          className="font-mono tracking-widest"
          required
        />
      </div>

      <Button type="submit" className="w-full" isLoading={isLoading}>
        Verify email
      </Button>

      <Button
        type="button"
        variant="ghost"
        className="w-full"
        isLoading={isResending}
        onClick={handleResend}
      >
        Resend code
      </Button>
    </form>
  );
}
