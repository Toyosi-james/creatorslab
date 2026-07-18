import { AuthShell } from "@/features/auth/components/auth-shell";
import { OnboardingForm } from "@/features/auth/components/onboarding-form";

export const metadata = { title: "Onboarding" };

export default function OnboardingPage() {
  return (
    <AuthShell title="Set up your lab" subtitle="Tell us where you create and how you write">
      <OnboardingForm />
    </AuthShell>
  );
}
