"use client";

import { motion } from "framer-motion";

function ScoreRing({ score, size = 52 }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 85 ? "#A3E635" : score >= 70 ? "#10B981" : "#D4A017";

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="text-muted"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-bold tabular-nums">
        {score}
      </span>
    </div>
  );
}

function ReviewMetric({ label, score, detail, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="rounded-lg border border-border/60 bg-muted/30 p-2.5 sm:p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-muted-foreground sm:text-xs">{label}</span>
        <span className="text-[11px] font-semibold tabular-nums text-highlight sm:text-xs">{score}</span>
      </div>
      <p className="mt-0.5 text-[10px] leading-relaxed text-muted-foreground sm:mt-1 sm:text-[11px]">{detail}</p>
    </motion.div>
  );
}

export function ContentReviewPanel({ review }) {
  if (!review) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-xl border border-border/60 bg-card/80 shadow-card"
    >
      <div className="border-b border-border/50 bg-accent-subtle/25 px-3 py-2.5 sm:px-4 sm:py-3">
        <h3 className="text-sm font-semibold">AI Review</h3>
        <p className="text-[11px] text-muted-foreground sm:text-xs">Writing quality feedback</p>
      </div>

      <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-4">
        <div className="flex items-center gap-3 sm:flex-col sm:gap-1.5">
          <ScoreRing score={review.overall.score} size={44} />
          <p className="text-[11px] text-muted-foreground sm:text-center">{review.overall.label}</p>
        </div>

        <div className="grid flex-1 gap-1.5 sm:gap-2 sm:grid-cols-2">
          <ReviewMetric label="Tone" score={review.tone.score} detail={review.tone.label} delay={0.05} />
          <ReviewMetric label="Readability" score={review.readability.score} detail={review.readability.label} delay={0.08} />
          <ReviewMetric label="Length" score={review.captionLength.score} detail={review.captionLength.label} delay={0.11} />
          <ReviewMetric label="CTA" score={review.cta.score} detail={review.cta.label} delay={0.14} />
          <ReviewMetric label="Emojis" score={review.emojiBalance.score} detail={review.emojiBalance.label} delay={0.17} />
        </div>
      </div>

      {review.overall.tips?.length > 0 ? (
        <div className="border-t border-border/60 bg-highlight-muted/30 px-3 py-2.5 sm:px-4 sm:py-3">
          <ul className="space-y-1">
            {review.overall.tips.map((tip) => (
              <li key={tip} className="text-xs text-muted-foreground">
                → {tip}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </motion.div>
  );
}
