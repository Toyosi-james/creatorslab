import { WorkspaceShell } from "@/components/layout/app-shell";
import { AuthGuard } from "@/providers/auth-provider";

export default function WorkspaceLayout({ children }) {
  return (
    <AuthGuard>
      <WorkspaceShell wide>{children}</WorkspaceShell>
    </AuthGuard>
  );
}
