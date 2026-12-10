import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
}

export function EmptyState({ title, description, icon }: EmptyStateProps) {
  return (
    <section className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
      {icon && (
        <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
          {icon}
        </div>
      )}
      <h2 className="font-bold">{title}</h2>
      <p className="mt-2 max-w-sm text-sm leading-7 text-muted-foreground">
        {description}
      </p>
    </section>
  );
}
