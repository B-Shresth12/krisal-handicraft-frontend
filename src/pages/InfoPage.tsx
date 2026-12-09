import type * as React from 'react';

export interface InfoSection {
  heading: string;
  /** Omit until the final text is supplied; the section then shows a marked placeholder. */
  body?: string;
}

export interface InfoPageProps {
  title: string;
  intro?: string;
  sections: InfoSection[];
  children?: React.ReactNode;
}

/** Static content page (About, Delivery, Returns, Privacy, Terms, Contact). */
export default function InfoPage({ title, intro, sections, children }: InfoPageProps) {
  return (
    <div className="container max-w-[760px] py-14 px-6 max-md:px-4">
      <h1 className="font-display text-[2rem] text-foreground mb-3">{title}</h1>
      {intro && <p className="text-[0.95rem] text-muted-foreground leading-[1.7] mb-8">{intro}</p>}
      {sections.map((section) => (
        <section key={section.heading} className="mb-7">
          <h2 className="font-sans text-[1.0625rem] font-semibold text-foreground mb-2">
            {section.heading}
          </h2>
          {section.body ? (
            <p className="text-[0.9rem] text-muted-foreground leading-[1.7] whitespace-pre-line">
              {section.body}
            </p>
          ) : (
            <p className="text-[0.84375rem] text-muted-subtle italic border border-dashed border-border rounded-sm px-3.5 py-3">
              Placeholder: final text to be supplied.
            </p>
          )}
        </section>
      ))}
      {children}
    </div>
  );
}
