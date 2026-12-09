import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { PageHead } from "../components/PageHead";
import { useContent } from "../content/ContentContext";
import { isInternal, safeUrl } from "../utils/format";

export function CompetitionPage() {
  const c = useContent().content.competition;
  return (
    <>
      <PageHead
        eyebrow="Competition"
        title={c.title}
        intro={c.intro}
      />

      <section className="section">
        <div className="container split">
          <div className="prose">
            <h2>About the competition</h2>
            {c.about.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
          <figure className="figure">
            <img
              src={c.image}
              alt=""
              loading="lazy"
            />
            {c.caption && <figcaption>{c.caption}</figcaption>}
          </figure>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="criteria-title">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">How designs are judged</span>
            <h2 id="criteria-title">Competition categories</h2>
          </div>
          <ul className="criteria">
            {c.criteria.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="container split" style={{ alignItems: "start" }}>
          <div>
            <h2 style={{ marginBottom: "2rem" }}>Competition timeline</h2>
            <ol className="timeline">
              {c.timeline.map((step) => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 style={{ marginBottom: "2rem" }}>Resources</h2>
            <ul className="resources">
              {c.resources.map((item) =>
                isInternal(item.url) ? (
                  <li key={item.label}>
                    <Link to={item.url}>
                      {item.label} <ArrowRight aria-hidden="true" />
                    </Link>
                  </li>
                ) : (
                  <li key={item.label}>
                    <a href={safeUrl(item.url)} target="_blank" rel="noopener noreferrer">
                      {item.label} <ArrowUpRight aria-hidden="true" />
                    </a>
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
