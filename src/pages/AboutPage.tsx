import React from "react";
import { Link } from "react-router-dom";
import { PageHead } from "../components/PageHead";
import { CTASection } from "../components/CTASection";
import { parseAbout, parseValues } from "../utils/parseMarkdown";
import { aboutContent } from "../content/data/about";
import { valuesContent } from "../content/data/values";

export function AboutPage() {
  const about = parseAbout(aboutContent);
  const values = parseValues(valuesContent);

  return (
    <>
      <PageHead eyebrow="About us" title={about.title} intro={about.subtitle} />

      <section className="section">
        <div className="container split">
          <div className="prose">
            <h2>Our story</h2>
            <p>
              Founded at Purdue University, Boiler Line Design represents the culmination of innovative thinking and
              practical engineering excellence. Our team brings together students from diverse engineering disciplines,
              united by a common goal: to revolutionize affordable housing through sustainable design.
            </p>
            <p>
              Since our inception, we've competed in the prestigious NAHB Student Competition, earning recognition for
              our innovative approaches to modern housing challenges. Our projects blend cutting-edge technology with
              practical solutions that address real-world needs.
            </p>
            <p>
              We believe that exceptional housing should be accessible to everyone. Through modular design, sustainable
              materials, and smart technology integration, we're creating homes that are not just shelter, but platforms
              for improved quality of life.
            </p>
            <p style={{ marginTop: "1.75rem" }}>
              <Link to="/projects" className="text-link">
                See the homes we've designed
              </Link>
            </p>
          </div>
          <figure className="figure">
            <img
              src="/images/projects/custom/slayter-ridge-3.png"
              alt="Exterior rendering of a home designed by Boiler Line Design"
              loading="lazy"
            />
            <figcaption>Building tomorrow's homes with today's innovation.</figcaption>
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
