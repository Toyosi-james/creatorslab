"use client";

import Link from "next/link";
import { useId } from "react";

import { APP_NAME } from "@/constants/brand";
import { cn } from "@/lib/cn";

export function LogoMark({ size = 36, className }) {
  const id = useId().replace(/:/g, "");
  const gradId = `cl-logo-grad-${id}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="8" y1="4" x2="32" y2="36">
          <stop stopColor="#10B981" />
          <stop offset="0.5" stopColor="#34D399" />
          <stop offset="1" stopColor="#A3E635" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="10"
        fill="#102A24"
        stroke={`url(#${gradId})`}
        strokeWidth="1.25"
      />
      <path
        d="M16 10h8M20 10v4"
        stroke={`url(#${gradId})`}
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M14 14h12l-2 16a4 4 0 0 1-3.95 3.6h-.1A4 4 0 0 1 16 30l-2-16z"
        stroke={`url(#${gradId})`}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <circle cx="22" cy="22" r="2" fill="#A3E635" />
    </svg>
  );
}

export function Logo({ variant = "full", href = "/", className, markSize = 36 }) {
  const content = (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark size={markSize} />
      {variant !== "mark" ? (
        <span className="text-[15px] font-semibold tracking-tight">
          Creators{" "}
          <span className="text-gradient">Lab</span>
        </span>
      ) : null}
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex transition-opacity hover:opacity-90"
        aria-label={`${APP_NAME} home`}
      >
        {content}
      </Link>
    );
  }

  return content;
}
