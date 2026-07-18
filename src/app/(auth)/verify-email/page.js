import { AuthShell } from "@/features/auth/components/auth-shell";
import { VerifyEmailForm } from "@/features/auth/components/verify-email-form";

export const metadata = { title: "Verify email" };

export default function VerifyEmailPage() {
  return (
    <AuthShell title="Verify your email" subtitle="Enter the 6-digit code we sent you">
      <VerifyEmailForm />
    </AuthShell>
  );
}
