import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-[26px] border border-dashed border-ink/15 bg-white/55 px-5 py-6 text-center">
      <p className="font-display text-xl text-ink">{title}</p>
      <p className="mt-2 text-sm leading-6 text-stone">{description}</p>
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}
