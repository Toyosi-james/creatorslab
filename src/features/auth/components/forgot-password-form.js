"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/constants/routes";
import { authService } from "@/services/auth";
import { useToast } from "@/providers/toast-provider";

export function ForgotPasswordForm() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      await authService.requestPasswordReset(email);
      setSent(true);
      toast({
        title: "Reset link sent",
        description: "Check your inbox for password reset instructions.",
        variant: "success",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="space-y-4 text-center">
        <div className="rounded-lg border border-success/30 bg-success-muted px-4 py-3 text-sm">
          If an account exists for <strong>{email}</strong>, you&apos;ll receive reset
          instructions shortly.
        </div>
        <Link href={ROUTES.login} className="text-sm text-accent hover:text-accent-hover">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive-muted px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label htmlFor="email" className="text-xs font-medium text-muted-foreground">
          Email
        </label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <Button type="submit" className="w-full" isLoading={isLoading}>
        Send reset link
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        <Link href={ROUTES.login} className="text-accent hover:text-accent-hover">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
