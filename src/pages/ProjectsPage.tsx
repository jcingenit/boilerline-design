import React from "react";
import { Link } from "react-router-dom";
import { PageHead } from "../components/PageHead";
import { ProjectCard } from "../components/ProjectCard";
import { CTASection } from "../components/CTASection";
import { useContent } from "../content/ContentContext";

type Filter = "all" | "custom" | "production";

const copy: Record<Filter, { title: string; intro: string }> = {
  all: {
    title: "Our Homes",
    intro:
      "Explore our complete portfolio of housing projects, from custom builds to award-winning production designs.",
  },
  custom: {
    title: "Custom Homes",
    intro:
      "Innovative, one-of-a-kind projects tailored to specific needs and challenges. These custom solutions showcase our team's creativity and technical expertise.",
  },
  production: {
    title: "Production Communities",
    intro:
      "Award-winning projects built for competition and production. These projects represent our highest standards of innovation, sustainability, and technical excellence.",
  },
};

const tabs: Array<{ filter: Filter; to: string; label: string }> = [
  { filter: "all", to: "/projects", label: "All" },
  { filter: "custom", to: "/projects/custom", label: "Custom Homes" },
  { filter: "production", to: "/projects/production", label: "Production Communities" },
];

export function ProjectsPage({ filter }: { filter: Filter }) {
  const all = useContent().projects;
  const projects = filter === "all" ? all : all.filter((p) => p.buildType === filter);

  return (
    <>
      <PageHead eyebrow="Portfolio" title={copy[filter].title} intro={copy[filter].intro} />

      <section className="section">
        <div className="container">
          <nav className="filter" aria-label="Filter homes">
            {tabs.map((tab) => (
              <Link key={tab.filter} to={tab.to} aria-current={tab.filter === filter ? "page" : undefined}>
                {tab.label}
              </Link>
            ))}
          </nav>

          {projects.length > 0 ? (
            <div className="card-grid">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <p className="empty">New projects are on the way. Please check back soon.</p>
          )}
        </div>
      </section>

      <CTASection />
    </>
  );
}
