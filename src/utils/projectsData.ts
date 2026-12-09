import { parseProjectDetail, Project } from "./parseMarkdown";

/**
 * Projects are authored as markdown files in src/content/projects and loaded
 * at build time. Files whose names contain TEMPLATE or README are skipped.
 */
const files = import.meta.glob("../content/projects/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function byYearDescending(a: Project, b: Project) {
  const year = (p: Project) => parseInt(p.year.split("-")[0], 10) || 0;
  return year(b) - year(a);
}

export const allProjects: Project[] = Object.entries(files)
  .filter(([path]) => !/TEMPLATE|README/i.test(path))
  .flatMap(([path, source]) => {
    try {
      const filename = path.split("/").pop()?.replace(/\.md$/, "") ?? "unknown";
      return [parseProjectDetail(source, filename)];
    } catch (error) {
      console.error(`Could not load project from ${path}`, error);
      return [];
    }
  })
  .filter((project) => project.visible)
  .sort(byYearDescending);

export const projectsById: Record<string, Project> = Object.fromEntries(
  allProjects.map((project) => [project.id, project]),
);

export const getCustomProjects = () => allProjects.filter((p) => p.buildType === "custom");
export const getProductionProjects = () => allProjects.filter((p) => p.buildType === "production");
