import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { Project } from "../utils/parseMarkdown";
import { formatSquareFeet } from "../utils/format";

export function ProjectCard({ project }: { project: Project }) {
  const spec = project.frontmatterProject;
  const location = project.specifications["Location"];

  const summary = [
    spec?.square_feet ? formatSquareFeet(spec.square_feet) : "",
    spec?.bedrooms ? `${spec.bedrooms} bd` : "",
    spec?.bathrooms ? `${spec.bathrooms} ba` : "",
  ]
    .filter(Boolean)
    .join("  ·  ");

  return (
    <article className="card">
      <div className="card__media">
        {project.imageUrl && (
          <img src={project.imageUrl} alt={`${project.title} rendering`} loading="lazy" />
        )}
      </div>
      <div className="card__body">
        <div className="card__meta">
          <span>{project.buildType === "production" ? "Community" : "Custom Home"}</span>
          {project.status && <span>{project.status}</span>}
        </div>
        <h3>
          <Link to={`/projects/${project.id}`}>{project.title}</Link>
        </h3>
        {location && <p className="card__location">{location}</p>}
        {summary && <p className="card__specs">{summary}</p>}
        <p className="card__text">{project.description || project.overview}</p>
        <span className="text-link card__more">
          View home <ArrowRight aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}
