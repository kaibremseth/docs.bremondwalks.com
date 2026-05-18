import { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8 animate-fade-up">
      <div>
        {eyebrow && (
          <div className="text-[10px] uppercase tracking-[0.3em] text-primary/80 mb-2">
            {eyebrow}
          </div>
        )}
        <h1 className="text-4xl md:text-5xl font-display text-cream leading-[1.05]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3 text-sm text-muted-foreground max-w-xl">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}
