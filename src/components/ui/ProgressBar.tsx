import { cn } from "../../lib/cn";

interface ProgressBarProps {
  value: number;
  tone?: "warm" | "steady" | "danger";
  large?: boolean;
}

const tones = {
  warm: "from-ember to-amber-500",
  steady: "from-moss to-emerald-500",
  danger: "from-red-500 to-red-400"
};

export function ProgressBar({
  value,
  tone = "warm",
  large = false
}: ProgressBarProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-full bg-ink/8",
        large ? "h-3.5" : "h-2.5"
      )}
      aria-hidden="true"
    >
      <span
        className={cn(
          "block h-full rounded-full bg-gradient-to-r transition-all duration-300",
          tones[tone]
        )}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}
