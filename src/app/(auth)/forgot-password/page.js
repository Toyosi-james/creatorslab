import { AuthShell } from "@/features/auth/components/auth-shell";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";
import { GuestGuard } from "@/providers/auth-provider";

export const metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <GuestGuard>
      <AuthShell title="Reset password" subtitle="We'll send you a link to reset your password">
        <ForgotPasswordForm />
      </AuthShell>
    </GuestGuard>
  );
}
