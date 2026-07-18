"use client";

import { motion } from "framer-motion";

import { fadeIn, scaleIn, slideInRight, staggerContainer } from "@/lib/motion";
import { cn } from "@/lib/cn";

export function MotionPage({ children, className }) {
  return (
    <motion.div
      className={cn(className)}
      initial="initial"
      animate="animate"
      exit="exit"
      variants={fadeIn}
    >
      {children}
    </motion.div>
  );
}

export function MotionStagger({ children, className }) {
  return (
    <motion.div
      className={cn(className)}
      initial="initial"
      animate="animate"
      variants={staggerContainer}
    >
      {children}
    </motion.div>
  );
}

export function MotionItem({ children, className }) {
  return (
    <motion.div className={cn(className)} variants={fadeIn}>
      {children}
    </motion.div>
  );
}

export function MotionCard({ children, className, onClick }) {
  return (
    <motion.div
      className={cn(className)}
      variants={scaleIn}
      initial="initial"
      animate="animate"
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}

export function MotionPanel({ children, className }) {
  return (
    <motion.aside
      className={cn(className)}
      initial="initial"
      animate="animate"
      exit="exit"
      variants={slideInRight}
    >
      {children}
    </motion.aside>
  );
}

export function MotionSpinner({ className }) {
  return (
    <motion.div
      className={cn("h-8 w-8 rounded-full border-2 border-accent border-t-transparent", className)}
      animate={{ rotate: 360 }}
      transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
    />
  );
}
