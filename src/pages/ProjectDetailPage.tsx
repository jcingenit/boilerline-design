import React from "react";
import { Link, useParams } from "react-router-dom";
import { Download, Mail, MapPin } from "lucide-react";
import { Gallery } from "../components/Gallery";
import { HomePlans } from "../components/HomePlans";
import { MarkdownBlocks } from "../components/MarkdownBlocks";
import { NotFoundPage } from "./NotFoundPage";
import { useContent } from "../content/ContentContext";
import { formatSquareFeet, safeUrl, slugify } from "../utils/format";

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { projectsById, content } = useContent();
  const project = id ? projectsById[id] : undefined;
  const spec = project?.frontmatterProject;

  if (!project || !spec) return <NotFoundPage />;

  const [intro, ...sections] = spec.sections;
  const introParagraphs = intro ? intro.content.split("\n").filter((l) => l.trim()) : [];
  const [lead, ...moreIntro] = introParagraphs;

  const heroImage = spec.image || spec.hero_image || project.gallery?.[0] || "";
  const listLabel = project.buildType === "production" ? "Production Communities" : "Custom Homes";
  const listPath = project.buildType === "production" ? "/projects/production" : "/projects/custom";

  const facts: Array<[string, string]> = [
    ["Living area", spec.square_feet ? formatSquareFeet(spec.square_feet) : ""],
    ["Bedrooms", spec.bedrooms ? String(spec.bedrooms) : ""],
    ["Bathrooms", spec.bathrooms ? String(spec.bathrooms) : ""],
    ["Builder", spec.builder],
    ["Year", project.year],
  ];

  const toc = [
    ...(moreIntro.length ? [{ id: "introduction", label: "Introduction" }] : []),
    ...sections.map((s) => ({ id: slugify(s.title), label: s.title })),
  ];

  return (
    <>
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/projects">Our Homes</Link>
            </li>
            <li>
              <Link to={listPath}>{listLabel}</Link>
            </li>
            <li aria-current="page">{project.title}</li>
          </ol>
        </nav>
      </div>

      <section className="detail-hero">
        <div className="container detail-hero__grid">
          <div>
            <div className="button-row" style={{ gap: "0.75rem", alignItems: "center", marginBottom: "1.1rem" }}>
              <span className="eyebrow" style={{ margin: 0 }}>
                {spec.property_type}
              </span>
              {spec.status && <span className="status">{spec.status}</span>}
            </div>
            <h1>{project.title}</h1>
            {intro && <p className="detail-hero__tagline">{intro.title}</p>}
            {lead && <p className="lead">{lead}</p>}
            {spec.location && (
              <p className="detail-hero__location">
                <MapPin aria-hidden="true" size={16} style={{ verticalAlign: "-2px", marginRight: 6 }} />
                {spec.location}
              </p>
            )}
          </div>
          {heroImage && (
            <div className="detail-hero__media">
              <img src={safeUrl(heroImage)} alt={`${project.title} rendering`} />
            </div>
          )}
        </div>
      </section>

      <div className="spec-bar">
        <div className="container">
          <dl>
            {facts
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
          </dl>
        </div>
      </div>

      {toc.length > 1 && (
        <nav className="toc" aria-label="On this page">
          <div className="container">
            <ul>
              {toc.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`}>{item.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}

      {spec.pdf_packet && (
        <section className="section section--tint" style={{ paddingBlock: "2.5rem" }}>
          <div className="container">
            <div className="packet">
              <div>
                <h2>Project Portfolio</h2>
                <p>
                  View our detailed project portfolio with design concepts, construction details, and project
                  timeline.
                </p>
              </div>
              <a className="btn" href={safeUrl(spec.pdf_packet)} target="_blank" rel="noopener noreferrer">
                <Download aria-hidden="true" /> Download Project Portfolio (PDF)
              </a>
            </div>
          </div>
        </section>
      )}

      {moreIntro.length > 0 && (
        <section className="doc-section" id="introduction">
          <div className="container doc-section__grid">
            <h2>Introduction</h2>
            <MarkdownBlocks content={moreIntro.join("\n")} />
          </div>
        </section>
      )}

      {sections.map((section) => {
        const id = slugify(section.title);

        if (section.title === "Gallery") {
          const images = project.gallery ?? [];
          if (!images.length) return null;
          return (
            <section className="doc-section doc-section--wide" id={id} key={id}>
              <div className="container">
                <div className="doc-section__head">
                  <h2>Gallery</h2>
                </div>
                <Gallery images={images} title={project.title} />
              </div>
            </section>
          );
        }

        if (section.title === "Home Designs" && project.homeDesigns?.length) {
          // Text before the first plan is an introduction; each plan is rendered as a card.
          const introText = section.content.split(/\n### /)[0];
          return (
            <section className="doc-section doc-section--wide" id={id} key={id}>
              <div className="container">
                <div className="doc-section__head">
                  <h2>Home Designs</h2>
                  {introText && !introText.startsWith("### ") && (
                    <div style={{ marginTop: "1rem" }}>
                      <MarkdownBlocks content={introText} />
                    </div>
                  )}
                </div>
                <HomePlans plans={project.homeDesigns} />
              </div>
            </section>
          );
        }

        return (
          <section className="doc-section" id={id} key={id}>
            <div className="container doc-section__grid">
              <h2>{section.title}</h2>
              <MarkdownBlocks content={section.content} />
            </div>
          </section>
        );
      })}

      <section className="section" aria-labelledby="inquiry-title">
        <div className="container">
          <div className="inquiry">
            <div>
              <h2 id="inquiry-title">Schedule a private showing</h2>
              <p>
                Interested in learning more about {project.title}? Contact {spec.builder || "us"} to schedule a private
                tour or request additional information.
              </p>
            </div>
            <div className="button-row">
              <a className="btn" href={`mailto:${content.site.inquiryEmail}?subject=${encodeURIComponent(`Inquiry: ${project.title}`)}`}>
                <Mail aria-hidden="true" /> Email Us
              </a>
              <Link className="btn btn--secondary" to="/contact">
                Contact Form
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
