import type { ReactNode } from "react";
import { usePanelMotion } from "../hooks/useMotion";
import { cn } from "../lib/cn";

interface SectionCardProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function SectionCard({
  title,
  subtitle,
  actions,
  className,
  children
}: SectionCardProps) {
  const ref = usePanelMotion<HTMLElement>();

  return (
    <section
      ref={ref}
      className={cn(
        "panel-shell grid gap-6 p-6 md:gap-7 md:p-7 lg:gap-8 lg:p-8",
        className
      )}
      aria-label={title}
    >
      <header className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="eyebrow">Focus Area</p>
          <h2 className="text-[1.55rem] leading-tight md:text-[1.7rem]">{title}</h2>
          {subtitle ? (
            <p className="mt-2 max-w-3xl text-sm text-stone md:text-[0.95rem]">
              {subtitle}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </header>
      {children}
    </section>
  );
}
