import type * as React from 'react';

export interface InfoPageProps {
  title: string;
  intro?: string;
  children?: React.ReactNode;
}

/** Narrow text page layout (About, policies, Contact). */
export default function InfoPage({ title, intro, children }: InfoPageProps) {
  return (
    <div className="container max-w-[760px] py-14 px-6 max-md:px-4">
      <h1 className="font-display text-[2rem] text-foreground mb-3">{title}</h1>
      {intro && <p className="text-[0.95rem] text-muted-foreground leading-[1.7] mb-8">{intro}</p>}
      {children}
    </div>
  );
}
