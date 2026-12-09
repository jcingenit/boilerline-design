import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Project } from "../utils/parseMarkdown";
import { parseProjectDetail } from "../utils/parseMarkdown";
import { defaultContent } from "./defaults";
import { projectToSource } from "./projectSource";
import type { Content, ProjectRecord } from "./types";

/** Saved content wins; anything missing falls back to the built-in defaults. */
export function mergeContent(saved: Partial<Content> | null): Content {
  if (!saved) return structuredClone(defaultContent);
  const base = structuredClone(defaultContent);
  return {
    site: { ...base.site, ...saved.site },
    home: { ...base.home, ...saved.home },
    about: { ...base.about, ...saved.about },
    competition: { ...base.competition, ...saved.competition },
    cta: { ...base.cta, ...saved.cta },
    faqs: saved.faqs ?? base.faqs,
    projects: saved.projects ?? base.projects,
  };
}

export async function fetchContent(signal?: AbortSignal): Promise<{ content: Content; version: string }> {
  try {
    const response = await fetch("/api/content.php", { cache: "no-store", signal });
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    return { content: mergeContent(data.content ?? null), version: data.version ?? "" };
  } catch {
    // No backend (local development) or nothing saved yet: use the built-in content.
    return { content: mergeContent(null), version: "" };
  }
}

/** Turns editable project records into the shape the page components render. */
export function buildProjects(records: ProjectRecord[], includeHidden = false): Project[] {
  const year = (p: Project) => parseInt(p.year.split("-")[0], 10) || 0;
  return records
    .filter((record) => includeHidden || record.visible)
    .flatMap((record) => {
      try {
        return [parseProjectDetail(projectToSource(record), record.id)];
      } catch (error) {
        console.error(`Project "${record.id}" could not be displayed`, error);
        return [];
      }
    })
    .sort((a, b) => year(b) - year(a));
}

interface ContentState {
  content: Content;
  projects: Project[];
  projectsById: Record<string, Project>;
}

const ContentContext = createContext<ContentState | null>(null);

/** The dashboard stores the unsaved draft here so the preview pane can show it. */
export const DRAFT_KEY = "bld-draft";

function readDraft(raw: string | null): Content | null {
  try {
    return raw ? mergeContent(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<Content | null>(null);
  // Only the dashboard's preview pane opens the site with ?preview=draft.
  const [preview] = useState(() => new URLSearchParams(window.location.search).get("preview") === "draft");

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    fetchContent(controller.signal).then(({ content }) => {
      window.clearTimeout(timeout);
      setContent((preview && readDraft(localStorage.getItem(DRAFT_KEY))) || content);
    });

    // Preview mode follows the draft live as it is edited.
    const onStorage = (event: StorageEvent) => {
      if (!preview || event.key !== DRAFT_KEY) return;
      const draft = readDraft(event.newValue);
      if (draft) setContent(draft);
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
      window.removeEventListener("storage", onStorage);
    };
  }, [preview]);

  const value = useMemo<ContentState | null>(() => {
    if (!content) return null;
    const projects = buildProjects(content.projects, preview);
    return {
      content,
      projects,
      projectsById: Object.fromEntries(projects.map((p) => [p.id, p])),
    };
  }, [content, preview]);

  if (!value) return null;
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): ContentState {
  const value = useContext(ContentContext);
  if (!value) throw new Error("useContent must be used inside <ContentProvider>");
  return value;
}
