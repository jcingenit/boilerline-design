import React from "react";
import { Link } from "react-router-dom";
import { useContent } from "../content/ContentContext";

export function CTASection() {
  const { title, description } = useContent().content.cta;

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
