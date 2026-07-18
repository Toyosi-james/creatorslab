import { AuthShell } from "@/features/auth/components/auth-shell";
import { SignupForm } from "@/features/auth/components/signup-form";
import { APP_NAME } from "@/constants/brand";
import { GuestGuard } from "@/providers/auth-provider";

export const metadata = { title: "Create account" };

export default function SignupPage() {
  return (
    <GuestGuard>
      <AuthShell title="Create your account" subtitle={`Start creating with ${APP_NAME}`}>
        <SignupForm />
      </AuthShell>
    </GuestGuard>
  );
}
