import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { CTASection } from "../components/CTASection";
import { ProjectCard } from "../components/ProjectCard";
import { parseHero, parseValues } from "../utils/parseMarkdown";
import { allProjects } from "../utils/projectsData";
import { formatSquareFeet } from "../utils/format";
import { heroContent } from "../content/data/hero";
import { valuesContent } from "../content/data/values";

export function HomePage() {
  const hero = parseHero(heroContent);
  const values = parseValues(valuesContent);

  // Most recent project; ties keep their authored order.
  const featured = allProjects[0];
  const featuredSpec = featured?.frontmatterProject;

  return (
    <>
      <section className="hero">
        <div className="container hero__grid">
          <div>
            <span className="eyebrow">Purdue University · NAHB Student Competition</span>
            <h1>{hero.title}</h1>
            <p className="lead">{hero.description}</p>
            <div className="button-row">
              <Link to="/projects" className="btn">
                Explore Our Homes
              </Link>
              <Link to="/contact" className="btn btn--secondary">
                Get in Touch
              </Link>
            </div>
          </div>
          <div className="hero__media">
            <img
              src="/images/projects/custom/slayter-ridge-boiler-line-design.jpg"
              alt="Great room with stone fireplace and lake views in the Slayter Ridge design"
            />
          </div>
        </div>
      </section>

      {featured && (
        <section className="section" aria-labelledby="featured-title">
          <div className="container feature">
            <div className="feature__media">
              <img
                src={featured.gallery?.[0] ?? featured.imageUrl}
                alt={`${featured.title} rendering`}
                loading="lazy"
              />
            </div>
            <div>
              <span className="eyebrow">Featured home</span>
              <h2 id="featured-title">{featured.title}</h2>
              <p className="feature__location">{featured.specifications["Location"]}</p>
              <p>{featured.description}</p>
              {featuredSpec && (
                <dl className="spec-inline">
                  {featuredSpec.square_feet ? (
                    <div>
                      <dt>Living area</dt>
                      <dd>{formatSquareFeet(featuredSpec.square_feet)}</dd>
                    </div>
                  ) : null}
                  {featuredSpec.bedrooms ? (
                    <div>
                      <dt>Bedrooms</dt>
                      <dd>{featuredSpec.bedrooms}</dd>
                    </div>
                  ) : null}
                  {featuredSpec.bathrooms ? (
                    <div>
                      <dt>Bathrooms</dt>
                      <dd>{featuredSpec.bathrooms}</dd>
                    </div>
                  ) : null}
                </dl>
              )}
              <Link to={`/projects/${featured.id}`} className="btn">
                View this home
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="section section--tint" aria-labelledby="principles-title">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Why our designs stand out</span>
            <h2 id="principles-title">What goes into every home</h2>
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

      <section className="section" aria-labelledby="homes-title">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Our homes</span>
            <h2 id="homes-title">Explore homes and communities</h2>
            <p>
              Explore our complete portfolio of housing projects, from custom builds to award-winning production
              designs.
            </p>
          </div>
          <div className="card-grid card-grid--two">
            {allProjects.slice(0, 4).map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
          <p style={{ marginTop: "2.5rem" }}>
            <Link to="/projects" className="text-link">
              View all homes <ArrowRight aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>

      <CTASection />
    </>
  );
}
