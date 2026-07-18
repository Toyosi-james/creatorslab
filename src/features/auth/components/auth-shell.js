"use client";



import { Logo } from "@/components/brand/logo";

import { ROUTES } from "@/constants/routes";

import { cn } from "@/lib/cn";



export function AuthShell({ children, title, subtitle }) {

  return (

    <div className="relative flex min-h-screen flex-col bg-background">
      <div className="pointer-events-none absolute inset-0 bg-mesh opacity-50" />

      <header className="relative mx-auto flex w-full max-w-md items-center px-4 py-5 sm:px-6 sm:py-6">

        <Logo href={ROUTES.home} markSize={28} />

      </header>



      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 pb-10 sm:px-6 sm:pb-12">

        <div className="mb-6 sm:mb-8">

          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h1>

          {subtitle ? (

            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>

          ) : null}

        </div>

        <div className={cn("auth-form-panel")}>{children}</div>

      </div>

    </div>

  );

}

