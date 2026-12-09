import React from "react";
import { Link } from "react-router-dom";
import { PageHead } from "../components/PageHead";
import { CTASection } from "../components/CTASection";
import { useContent } from "../content/ContentContext";

export function AboutPage() {
  const { about, home } = useContent().content;
  const values = home.values;

  return (
    <>
      <PageHead eyebrow="About us" title={about.title} intro={about.subtitle} />

      <section className="section">
        <div className="container split">
          <div className="prose">
            <h2>Our story</h2>
            {about.story.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
            <p style={{ marginTop: "1.75rem" }}>
              <Link to="/projects" className="text-link">
                See the homes we've designed
              </Link>
            </p>
          </div>
          <figure className="figure">
            <img
              src={about.image}
              alt=""
              loading="lazy"
            />
            {about.caption && <figcaption>{about.caption}</figcaption>}
          </figure>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="values-title">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Our values</span>
            <h2 id="values-title">The principles that guide everything we do</h2>
          </div>
          <div className="principles">
            {values.map((value, index) => (
              <div className="principle" key={value.title}>
                <span className="principle__num">{String(index + 1).padStart(2, "0")}</span>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CTASection />
    </>
  );
}
