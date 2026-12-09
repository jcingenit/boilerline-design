import React from "react";
import { Link } from "react-router-dom";
import { parseCTA } from "../utils/parseMarkdown";
import { ctaContent } from "../content/data/cta";

export function CTASection() {
  const { title, description } = parseCTA(ctaContent);

  return (
    <section className="cta" aria-labelledby="cta-title">
      <div className="container cta__inner">
        <div>
          <h2 id="cta-title">{title}</h2>
          <p>{description}</p>
        </div>
        <Link to="/contact" className="btn">
          Get in Touch
        </Link>
      </div>
    </section>
  );
}
