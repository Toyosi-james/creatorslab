"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  Hash,
  ImageIcon,
  PenLine,
  Sparkles,
  Wand2,
} from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { APP_DESCRIPTION, APP_NAME } from "@/constants/brand";
import { CONTENT_TYPES } from "@/constants/content";

const WORKFLOW = [
  {
    step: "01",
    title: "Add your source",
    description: "Drop a photo, video, or type a topic you want to write about.",
    icon: ImageIcon,
  },
  {
    step: "02",
    title: "Choose your format",
    description: "Captions, hooks, threads, carousels — pick what you need.",
    icon: Wand2,
  },
  {
    step: "03",
    title: "Publish with confidence",
    description: "Edit, copy, save to your library, and post when you're ready.",
    icon: Bookmark,
  },
];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] },
});

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 bg-mesh" />
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-accent/10 blur-[160px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-accent/6 blur-[160px]" />

      <header className="relative z-10 mx-auto flex w-full max-w-[1400px] items-center justify-between px-4 py-4 sm:px-10 sm:py-5 lg:px-14">
        <Logo href="/" markSize={30} className="sm:[&_svg]:h-[34px] sm:[&_svg]:w-[34px]" />
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/login"
            className="btn-secondary hidden h-10 items-center rounded-lg px-5 text-sm sm:inline-flex"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="btn-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs sm:h-10 sm:gap-2 sm:px-5 sm:text-sm"
          >
            Get started
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        <section className="mx-auto grid w-full max-w-[1400px] gap-10 px-4 pb-16 pt-2 sm:gap-12 sm:px-10 sm:pb-24 sm:pt-4 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16 lg:px-14 lg:pt-12 xl:gap-20">
          <div className="min-w-0">
            <motion.p {...fadeUp()} className="eyebrow mb-3 sm:mb-5">
              Content studio for creators
            </motion.p>

            <motion.h1
              {...fadeUp(0.05)}
              className="max-w-3xl text-[2rem] font-semibold leading-[1.08] tracking-tight sm:text-[2.75rem] lg:text-[3.75rem] xl:text-[4rem]"
            >
              Turn ideas into{" "}
              <span className="text-gradient">scroll-stopping</span> content.
            </motion.h1>

            <motion.p
              {...fadeUp(0.1)}
              className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:mt-6 sm:text-base lg:text-lg"
            >
              {APP_DESCRIPTION}
            </motion.p>

            <motion.div {...fadeUp(0.15)} className="mt-8 flex flex-wrap gap-3 sm:mt-10 sm:gap-4">
              <Link
                href="/signup"
                className="btn-primary inline-flex h-11 items-center gap-2 rounded-lg px-7 text-sm sm:h-12 sm:px-8 sm:text-base"
              >
                Start creating for free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="btn-secondary inline-flex h-11 items-center gap-2 rounded-lg px-7 text-sm sm:h-12 sm:px-8 sm:text-base"
              >
                Sign in
              </Link>
            </motion.div>

            <motion.div
              {...fadeUp(0.2)}
              className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-border/50 pt-8 sm:mt-14 sm:gap-6 sm:pt-10"
            >
              {[
                { value: "7+", label: "Content formats" },
                { value: "5", label: "Platforms" },
                { value: "∞", label: "Saved drafts" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-gradient text-2xl font-semibold tracking-tight sm:text-3xl">{stat.value}</p>
                  <p className="mt-1 text-xs text-muted-foreground sm:mt-1.5 sm:text-sm">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.25, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full lg:max-w-none"
          >
            <div className="absolute -inset-4 rounded-3xl bg-accent/5 blur-2xl" />
            <div className="glass-card relative overflow-hidden rounded-2xl">
              <div className="flex items-center justify-between border-b border-border/60 px-4 py-3 sm:px-5 sm:py-3.5">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg icon-surface">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="text-xs font-medium">Create · Caption</p>
                    <p className="text-[10px] text-muted-foreground">Instagram · Storytelling</p>
                  </div>
                </div>
                <span className="rounded-full bg-success-muted px-2 py-0.5 text-[10px] font-medium text-success">
                  Ready
                </span>
              </div>

              <div className="space-y-3 p-4 sm:space-y-4 sm:p-5">
                <div className="flex gap-2">
                  <span className="rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1 text-[10px] text-muted-foreground">
                    <ImageIcon className="mr-1 inline h-3 w-3" />
                    Media
                  </span>
                  <span className="rounded-lg border border-accent/20 bg-accent-subtle px-2.5 py-1 text-[10px] font-medium text-accent">
                    <PenLine className="mr-1 inline h-3 w-3" />
                    Caption
                  </span>
                </div>

                <div className="rounded-xl border border-border/60 bg-muted/20 p-3 sm:p-4">
                  <p className="text-sm leading-relaxed text-foreground/90">
                    Golden hour on the rooftop — sometimes the best content isn&apos;t planned, it&apos;s
                    captured. Here&apos;s how I turn spontaneous moments into posts that actually connect. ✨
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                    Save this for your next shoot day.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {["creators", "contenttips", "behindthescenes", "reels"].map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full border border-accent/15 bg-accent-subtle px-2 py-0.5 text-[10px] text-accent/90"
                    >
                      <Hash className="h-2.5 w-2.5" />
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex gap-2 pt-1">
                  <span className="btn-secondary flex-1 rounded-md py-2 text-center text-xs">
                    Copy
                  </span>
                  <span className="btn-primary flex-1 rounded-md py-2 text-center text-xs">
                    Save to library
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="border-y border-border/50 bg-muted/25">
          <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-10 sm:py-16 lg:px-14">
            <div className="mb-8 max-w-2xl sm:mb-10">
              <p className="eyebrow mb-2 sm:mb-3">How it works</p>
              <h2 className="text-xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
                From blank page to published post in minutes
              </h2>
            </div>
            <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
              {WORKFLOW.map(({ step, title, description, icon: Icon }, i) => (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ delay: i * 0.08, duration: 0.45 }}
                  className="surface-panel rounded-2xl p-5 sm:p-6"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl icon-surface">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">{step}</span>
                  </div>
                  <h3 className="text-base font-medium">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] px-4 py-12 sm:px-10 sm:py-16 lg:px-14">
          <div className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow mb-2 sm:mb-3">Content types</p>
              <h2 className="text-xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
                Everything you need to create
              </h2>
            </div>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-hover transition-colors hover:text-highlight"
            >
              Explore the studio
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {CONTENT_TYPES.map((type, i) => (
              <motion.div
                key={type.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04, duration: 0.4 }}
                className="group rounded-xl border border-border/60 bg-card/50 p-4 transition-all hover:border-accent/20 hover:bg-card/80"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent-subtle text-base transition-transform group-hover:scale-105">
                  {type.emoji}
                </span>
                <p className="mt-3 text-sm font-medium">{type.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{type.description}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] px-4 pb-16 sm:px-10 sm:pb-24 lg:px-14">
          <div className="surface-panel relative overflow-hidden rounded-2xl px-5 py-10 text-center sm:px-16 sm:py-14">
            <div className="relative">
              <h2 className="text-xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
                Ready to create your next post?
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground sm:mt-4 sm:text-base">
                Join Creators Lab and start generating content tailored to your voice and platform.
              </p>
              <Link
                href="/signup"
                className="btn-primary mt-8 inline-flex h-11 items-center gap-2 rounded-lg px-7 text-sm sm:h-12 sm:px-8 sm:text-base"
              >
                Create your account
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-border/50 px-4 py-5 text-center text-xs text-muted-foreground sm:px-6 sm:py-6 lg:px-14">
        {APP_NAME} · Built for social creators
      </footer>
    </div>
  );
}
