import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: ReactNode;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-br from-ember to-emberDeep text-white shadow-float hover:brightness-105 active:translate-y-px",
  secondary:
    "border border-ember/15 bg-ember/10 text-ink hover:bg-ember/15 active:translate-y-px dark:border-amber-300/20 dark:bg-amber-300/10 dark:text-slate-100",
  ghost:
    "border border-ink/10 bg-white/70 text-ink hover:bg-white active:translate-y-px dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-100 dark:hover:bg-white/[0.12]",
  danger:
    "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 active:translate-y-px dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-200 dark:hover:bg-red-400/15"
};

export function Button({
  variant = "ghost",
  className,
  icon,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ember/35 focus-visible:ring-offset-2 focus-visible:ring-offset-shell dark:focus-visible:ring-amber-300/25 dark:focus-visible:ring-offset-[#080808] disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        className
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
