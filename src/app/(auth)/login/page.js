import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginForm } from "@/features/auth/components/login-form";
import { APP_NAME } from "@/constants/brand";
import { GuestGuard } from "@/providers/auth-provider";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <GuestGuard>
      <AuthShell title="Welcome back" subtitle={`Sign in to ${APP_NAME}`}>
        <LoginForm />
      </AuthShell>
    </GuestGuard>
  );
}
