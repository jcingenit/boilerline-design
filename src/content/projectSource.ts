import { HomeDesign, parseFrontmatter, parseHomeDesigns } from "../utils/parseMarkdown";
import { slugify } from "../utils/format";
import type { ProjectRecord } from "./types";

/** Order in which frontmatter fields are written. Unknown fields are kept after these. */
const META_ORDER = [
  "title",
  "slug",
  "location",
  "property_type",
  "square_feet",
  "bedrooms",
  "bathrooms",
  "builder",
  "status",
  "year",
  "image",
  "hero_image",
  "packet",
  "certification",
  "project",
];

const clean = (value: string) => String(value).replace(/"/g, "”").replace(/[\r\n]+/g, " ").trim();

/** Rebuilds the markdown file (frontmatter + body) that the page renderer understands. */
export function projectToSource(record: ProjectRecord): string {
  const meta = { ...record.meta, slug: record.id };
  const keys = [
    ...META_ORDER.filter((k) => k in meta),
    ...Object.keys(meta).filter((k) => !META_ORDER.includes(k)),
  ];
  const lines = keys.filter((k) => clean(meta[k] ?? "") !== "").map((k) => `${k}: "${clean(meta[k])}"`);
  return `---\n${lines.join("\n")}\n---\n\n${record.body.trim()}\n`;
}

/** Splits a markdown project file into an editable record. */
export function recordFromSource(source: string, filename = ""): ProjectRecord {
  const { frontmatter, content } = parseFrontmatter(source);
  const meta: Record<string, string> = {};
  for (const [key, value] of Object.entries(frontmatter)) meta[key] = String(value);
  const id = slugify(meta.slug || meta.title || filename) || "project";
  meta.slug = id;
  return { id, visible: true, meta, body: content };
}

/* --- Body sections (used by the structured editors) ---------------------- */

export interface BodySection {
  heading: string;
  content: string;
}

export interface SplitBody {
  before: string;
  sections: BodySection[];
}

export function splitBody(body: string): SplitBody {
  const before: string[] = [];
  const sections: BodySection[] = [];
  let current: { heading: string; lines: string[] } | null = null;

  for (const line of body.split("\n")) {
    if (line.startsWith("## ")) {
      if (current) sections.push({ heading: current.heading, content: current.lines.join("\n").trim() });
      current = { heading: line.slice(3).trim(), lines: [] };
    } else if (current) {
      current.lines.push(line);
    } else {
      before.push(line);
    }
  }
  if (current) sections.push({ heading: current.heading, content: current.lines.join("\n").trim() });

  return { before: before.join("\n").trim(), sections };
}

export function joinBody({ before, sections }: SplitBody): string {
  const parts = before ? [before] : [];
  for (const s of sections) parts.push(`## ${s.heading}\n\n${s.content}`.trimEnd());
  return parts.join("\n\n") + "\n";
}

export const DESIGN_HEADINGS = ["Home Designs", "Thoughtfully Designed Homes", "Available Home Designs"];

export function parseGallery(content: string): string[] {
  return content
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("-"))
    .map((l) => l.replace(/^-+\s*/, ""))
    .filter(Boolean);
}

export const serializeGallery = (paths: string[]) => paths.map((p) => `- ${p}`).join("\n");

export function parseDesignsSection(content: string): { intro: string; designs: HomeDesign[] } {
  const firstDesign = content.search(/^### /m);
  const intro = firstDesign === -1 ? content.trim() : content.slice(0, firstDesign).trim();
  return { intro, designs: parseHomeDesigns(content) };
}

export function serializeDesigns(intro: string, designs: HomeDesign[]): string {
  const blocks = designs.map((d) => {
    const summary = [
      d.type,
      d.bedrooms ? `${d.bedrooms} Bed` : "",
      d.bathrooms ? `${d.bathrooms} Bath` : "",
      d.sqft,
    ]
      .filter(Boolean)
      .join(" | ");
    const lines = [`### ${d.name}`, summary];
    if (d.imageUrl) lines.push(`Image: \`${d.imageUrl}\``);
    for (const s of d.stats ?? []) if (s.label || s.value) lines.push(`- ${s.label}: ${s.value}`);
    if (d.description) lines.push(d.description);
    return lines.filter((l, i) => i === 0 || l !== "").join("\n");
  });
  return [intro, ...blocks].filter(Boolean).join("\n\n");
}
