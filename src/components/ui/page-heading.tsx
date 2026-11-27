import type { ReactNode } from "react";

export function PageHeading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="section-heading mb-10 max-w-3xl">
      <h1 className="font-serif text-4xl leading-tight font-semibold sm:text-6xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-700">{children}</p>
    </header>
  );
}
