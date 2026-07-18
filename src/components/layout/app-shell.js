"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { NAV_ITEMS } from "@/constants/navigation";
import { cn } from "@/lib/cn";
import { useAuth } from "@/providers/auth-provider";

export function PageHeader({
  eyebrow,
  title,
  titleHighlight,
  description,
  actions,
  variant = "default",
}) {
  const featured = variant === "featured";

  return (
    <header className="mb-6 flex flex-col gap-3 border-b border-border/40 pb-5 sm:mb-8 sm:gap-4 sm:pb-7 md:mb-10 md:flex-row md:items-end md:justify-between md:pb-8">
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className={cn("eyebrow", featured ? "mb-3" : "mb-2")}>{eyebrow}</p>
        ) : null}
        <h1
          className={cn(
            "font-semibold tracking-tight",
            featured ? "text-lg sm:text-xl lg:text-[1.75rem]" : "text-lg sm:text-xl md:text-2xl",
          )}
        >
          {title}
          {titleHighlight ? (
            <>
              {" "}
              <span className="text-gradient">{titleHighlight}</span>
            </>
          ) : null}
        </h1>
        {description ? (
          <p
            className={cn(
              "leading-relaxed text-muted-foreground",
              featured ? "mt-2 max-w-xl text-xs sm:text-sm" : "mt-1.5 text-xs",
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  );
}

function TopNav() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const initial = user?.name?.[0]?.toUpperCase() ?? "C";

  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[3.25rem] max-w-7xl items-center justify-between gap-3 px-4 pt-2 sm:gap-4 sm:px-5 sm:pt-0 md:px-8">
        <Logo href="/create" markSize={30} />

        <nav className="hidden items-center gap-0.5 md:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-all",
                  active
                    ? "bg-accent-subtle font-medium text-accent"
                    : "text-muted-foreground hover:bg-accent-subtle/40 hover:text-foreground",
                )}
              >
                <Icon className={cn("h-3.5 w-3.5", active ? "text-accent" : "opacity-70")} />
                {item.label}
                {active ? (
                  <span className="absolute inset-x-3 -bottom-[13px] h-px rounded-full bg-accent/70" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/profile"
            className="hidden items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-accent-subtle/40 lg:flex"
            title="View profile"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full icon-surface text-[11px] font-semibold">
              {initial}
            </span>
            <span className="max-w-[120px] truncate text-xs text-muted-foreground">
              {user?.name}
            </span>
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="hidden items-center gap-1.5 rounded-lg border border-border/60 px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-border hover:bg-muted/30 hover:text-foreground sm:inline-flex"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-border/50 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-2.5 text-[10px] font-medium transition-colors",
                active ? "text-accent" : "text-muted-foreground",
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
        <Link
          href="/profile"
          className={cn(
            "flex flex-col items-center gap-1 px-3 py-2.5 text-[10px] font-medium transition-colors",
            pathname === "/profile" ? "text-accent" : "text-muted-foreground",
          )}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-subtle text-[9px] font-bold text-accent">
            {initial}
          </span>
          Profile
        </Link>
      </nav>
    </header>
  );
}

export function WorkspaceShell({ children, wide }) {
  return (
    <div className="min-h-screen bg-background bg-mesh">
      <TopNav />
      <main
        className={cn(
          "relative mx-auto w-full px-4 py-6 pb-20 sm:px-6 sm:py-8 md:px-8 md:pb-10 md:py-10",
          wide ? "max-w-7xl" : "max-w-4xl",
        )}
      >
        {children}
      </main>
    </div>
  );
}

/** @deprecated Use WorkspaceShell via layout + PageHeader */
export function AppShell({ title, description, actions, children, wide }) {
  return (
    <WorkspaceShell wide={wide}>
      {title ? <PageHeader title={title} description={description} actions={actions} /> : null}
      {children}
    </WorkspaceShell>
  );
}
