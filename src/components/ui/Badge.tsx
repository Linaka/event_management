import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

type BadgeTone = "neutral" | "success" | "warning" | "danger" | "accent";

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const tones: Record<BadgeTone, string> = {
  neutral: "bg-ink/8 text-stone dark:bg-white/10 dark:text-slate-300",
  success: "bg-mossSoft text-moss dark:bg-emerald-500/15 dark:text-emerald-200",
  warning: "bg-amberSoft text-amber-700 dark:bg-amber-400/15 dark:text-amber-200",
  danger: "bg-blushSoft text-red-700 dark:bg-red-400/15 dark:text-red-200",
  accent: "bg-ember/10 text-emberDeep dark:bg-amber-300/12 dark:text-amber-100"
};

export function Badge({ tone = "neutral", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
