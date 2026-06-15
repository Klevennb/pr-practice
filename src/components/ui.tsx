import type { ButtonHTMLAttributes, PropsWithChildren, ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5 border-b border-line px-6 py-8 xl:flex-row xl:items-end xl:justify-between xl:px-10">
      <div>
        {eyebrow ? (
          <div className="mb-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-success">
            {eyebrow}
          </div>
        ) : null}
        <h1 className="text-3xl font-bold tracking-tight xl:text-4xl">{title}</h1>
        {description ? <p className="mt-2 max-w-3xl text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </header>
  );
}

export function Card({
  children,
  className = ""
}: PropsWithChildren<{ className?: string }>) {
  return (
    <section className={`rounded-xl border border-line bg-panel shadow-glow ${className}`}>
      {children}
    </section>
  );
}

export function Button({
  className = "",
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
}) {
  const variants = {
    primary: "bg-primary text-canvas hover:bg-white",
    secondary: "border border-line bg-transparent text-ink hover:border-primary hover:text-primary",
    danger: "border border-danger/40 text-danger hover:bg-danger hover:text-canvas",
    ghost: "text-muted hover:bg-raised hover:text-ink"
  };
  return (
    <button
      className={`rounded-lg px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export function Badge({
  children,
  tone = "default"
}: PropsWithChildren<{ tone?: "default" | "success" | "warning" | "danger" | "primary" }>) {
  const tones = {
    default: "border-line bg-raised text-muted",
    success: "border-success/30 bg-success/10 text-success",
    warning: "border-warning/30 bg-warning/10 text-warning",
    danger: "border-danger/30 bg-danger/10 text-danger",
    primary: "border-primary/30 bg-primary/10 text-primary"
  };
  return (
    <span className={`inline-flex rounded border px-2 py-1 font-mono text-[11px] font-bold uppercase ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-dashed border-line p-10 text-center">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-2 text-sm text-muted">{body}</p>
    </div>
  );
}

export function Loading() {
  return <div className="p-10 text-muted">Loading...</div>;
}
