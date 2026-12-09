import React from "react";

interface PageHeadProps {
  eyebrow?: string;
  title: string;
  intro?: string;
}

export function PageHead({ eyebrow, title, intro }: PageHeadProps) {
  return (
    <header className="page-head">
      <div className="container">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
      </div>
    </header>
  );
}
