import React, { useEffect, useMemo, useState } from "react";
import { useEditor } from "../store";
import { AreaField, FileField, ListEditor, SelectField, TextField } from "../fields";
import type { ProjectRecord } from "../../content/types";
import {
  DESIGN_HEADINGS,
  joinBody,
  parseDesignsSection,
  parseGallery,
  serializeDesigns,
  serializeGallery,
  splitBody,
} from "../../content/projectSource";
import type { HomeDesign } from "../../utils/parseMarkdown";

const STATUS = ["Available", "Completed", "Proposed", "In Progress", "Sold"];

function ProjectEditor({ index, onBack }: { index: number; onBack: () => void }) {
  const { content, update, setPreviewPath } = useEditor();
  const project = content.projects[index];
  useEffect(() => {
    setPreviewPath(`/projects/${project.id}`);
    return () => setPreviewPath(null);
  }, [project.id]);
  const edit = (change: (p: ProjectRecord) => void) => update((d) => change(d.projects[index]));
  const meta = (key: string) => project.meta[key] ?? "";
  const setMeta = (key: string) => (value: string) => edit((p) => (p.meta[key] = value));

  const parts = useMemo(() => splitBody(project.body), [project.body]);
  const isDesigns = (h: string) => DESIGN_HEADINGS.includes(h);
  const designIdx = parts.sections.findIndex((s) => isDesigns(s.heading));
  const galleryIdx = parts.sections.findIndex((s) => s.heading === "Gallery");
  const designs = designIdx >= 0 ? parseDesignsSection(parts.sections[designIdx].content) : null;
  const gallery = galleryIdx >= 0 ? parseGallery(parts.sections[galleryIdx].content) : [];

  const writeBody = (change: (b: ReturnType<typeof splitBody>) => void) => {
    const next = structuredClone(parts);
    change(next);
    edit((p) => (p.body = joinBody(next)));
  };
  const setSection = (i: number, patch: Partial<{ heading: string; content: string }>) =>
    writeBody((b) => Object.assign(b.sections[i], patch));
  const setDesigns = (intro: string, list: HomeDesign[]) => {
    if (designIdx >= 0) setSection(designIdx, { content: serializeDesigns(intro, list) });
  };
  const setGallery = (paths: string[]) => {
    if (galleryIdx >= 0) setSection(galleryIdx, { content: serializeGallery(paths) });
    else writeBody((b) => b.sections.push({ heading: "Gallery", content: serializeGallery(paths) }));
  };

  return (
    <>
      <button type="button" className="adm-btn" onClick={onBack}>
        ← All homes
      </button>
      <h2>{meta("title") || "Untitled home"}</h2>

      <section className="adm-section">
        <h3>Basics</h3>
        <label className="adm-check">
          <input type="checkbox" checked={project.visible} onChange={(e) => edit((p) => (p.visible = e.target.checked))} />
          Show this home on the website
        </label>
        <TextField label="Title" value={meta("title")} onChange={setMeta("title")} />
        <TextField label="Location" value={meta("location")} onChange={setMeta("location")} />
        <SelectField
          label="Type"
          value={(meta("project") || "custom").toLowerCase()}
          onChange={setMeta("project")}
          options={[
            ["custom", "Custom home"],
            ["production", "Production community"],
          ]}
        />
        <SelectField
          label="Status"
          value={meta("status")}
          onChange={setMeta("status")}
          options={[...new Set([...STATUS, meta("status")].filter(Boolean))].map((s): [string, string] => [s, s])}
        />
        <TextField label="Year" value={meta("year")} onChange={setMeta("year")} hint="For example 2026 or 2025-2026." />
        <TextField label="Property type" value={meta("property_type")} onChange={setMeta("property_type")} />
        <TextField label="Square feet" value={meta("square_feet")} onChange={setMeta("square_feet")} />
        <TextField label="Bedrooms" value={meta("bedrooms")} onChange={setMeta("bedrooms")} />
        <TextField label="Bathrooms" value={meta("bathrooms")} onChange={setMeta("bathrooms")} />
        <TextField label="Builder" value={meta("builder")} onChange={setMeta("builder")} />
        <TextField label="Certification" value={meta("certification")} onChange={setMeta("certification")} />
        <FileField label="Main image" value={meta("image") || meta("hero_image")} onChange={(v) => edit((p) => { p.meta.image = v; delete p.meta.hero_image; })} />
        <FileField label="Project packet (PDF)" kind="pdf" value={meta("packet")} onChange={setMeta("packet")} />
      </section>

      {designs && (
        <section className="adm-section">
          <h3>Home plans</h3>
          <AreaField
            label="Introduction"
            rows={3}
            value={designs.intro}
            onChange={(v) => setDesigns(v, designs.designs)}
          />
          <ListEditor
            items={designs.designs}
            onChange={(list) => setDesigns(designs.intro, list)}
            blank={() => ({ name: "New plan", type: "", bedrooms: "", bathrooms: "", sqft: "", description: "" })}
            addLabel="Add a plan"
            itemLabel={(d, i) => d.name || `Plan ${i + 1}`}
            render={(d, set) => (
              <>
                <TextField label="Plan name" value={d.name} onChange={(v) => set({ ...d, name: v })} />
                <TextField label="Style" value={d.type} onChange={(v) => set({ ...d, type: v })} hint="For example Two Story." />
                <TextField label="Bedrooms" value={d.bedrooms} onChange={(v) => set({ ...d, bedrooms: v })} />
                <TextField label="Bathrooms" value={d.bathrooms} onChange={(v) => set({ ...d, bathrooms: v })} />
                <TextField label="Square feet" value={d.sqft} onChange={(v) => set({ ...d, sqft: v })} />
                <FileField label="Plan image" value={d.imageUrl ?? ""} onChange={(v) => set({ ...d, imageUrl: v })} />
                <AreaField label="Description" rows={3} value={d.description} onChange={(v) => set({ ...d, description: v })} />
              </>
            )}
          />
        </section>
      )}

      <section className="adm-section">
        <h3>Gallery</h3>
        <ListEditor
          items={gallery}
          onChange={setGallery}
          blank={() => ""}
          addLabel="Add a photo"
          itemLabel={(_, i) => `Photo ${i + 1}`}
          render={(path, set) => <FileField label="Image" value={path} onChange={set} />}
        />
      </section>

      <section className="adm-section">
        <h3>Page text</h3>
        <p className="adm-lead">
          The sections below make up the project page. Gallery and home plans are edited above. Write plain text; start a bullet with “- ”.
        </p>
        <AreaField label="Introduction (above the first heading)" rows={3} value={parts.before} onChange={(v) => writeBody((b) => (b.before = v))} />
        {parts.sections.map((s, i) =>
          isDesigns(s.heading) || s.heading === "Gallery" ? null : (
            <fieldset className="adm-card" key={i}>
              <legend>{s.heading}</legend>
              <TextField label="Heading" value={s.heading} onChange={(v) => setSection(i, { heading: v })} />
              <AreaField label="Text" rows={5} value={s.content} onChange={(v) => setSection(i, { content: v })} />
              <div className="adm-card__actions">
                <button
                  type="button"
                  className="adm-btn adm-btn--danger"
                  onClick={() => window.confirm(`Remove the “${s.heading}” section?`) && writeBody((b) => b.sections.splice(i, 1))}
                >
                  Remove section
                </button>
              </div>
            </fieldset>
          ),
        )}
        <button
          type="button"
          className="adm-btn"
          onClick={() => writeBody((b) => b.sections.push({ heading: "New section", content: "" }))}
        >
          + Add a section
        </button>
      </section>

      <section className="adm-section adm-danger-zone">
        <h3>Delete this home</h3>
        <p>Prefer unticking “Show this home on the website” above. Deleting removes it entirely (you can still restore an earlier saved version).</p>
        <button
          type="button"
          className="adm-btn adm-btn--danger"
          onClick={() => {
            if (window.confirm(`Delete “${meta("title")}”?`)) {
              update((d) => d.projects.splice(index, 1));
              onBack();
            }
          }}
        >
          Delete home
        </button>
      </section>
    </>
  );
}

export function ProjectsScreen() {
  const { content, update } = useEditor();
  const [selected, setSelected] = useState<number | null>(null);

  if (selected !== null && content.projects[selected]) {
    return <ProjectEditor index={selected} onBack={() => setSelected(null)} />;
  }

  const add = () => {
    let id = "new-home";
    for (let n = 2; content.projects.some((p) => p.id === id); n++) id = `new-home-${n}`;
    update((d) =>
      d.projects.unshift({
        id,
        visible: false,
        meta: { title: "New home", slug: id, status: "Proposed", year: String(new Date().getFullYear()), project: "custom" },
        body: "## Overview\n\nDescribe this home here.\n",
      }),
    );
    setSelected(0);
  };

  return (
    <>
      <h2>Homes &amp; projects</h2>
      <p className="adm-lead">New homes start hidden. Tick “Show this home on the website” when it is ready.</p>
      <button type="button" className="adm-btn adm-btn--primary" onClick={add}>
        + Add a home
      </button>
      <ul className="adm-rows">
        {content.projects.map((p, i) => (
          <li key={p.id}>
            <button type="button" onClick={() => setSelected(i)}>
              <strong>{p.meta.title || p.id}</strong>
              <span>
                {p.meta.year} · {p.meta.status} · {p.visible ? "Visible" : "Hidden"}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
