import React from "react";
import { useEditor } from "../store";
import { AreaField, FileField, ListEditor, ParagraphsField, SelectField, TextField } from "../fields";
import { buildProjects } from "../../content/ContentContext";

export function ContactScreen() {
  const { content, update } = useEditor();
  const s = content.site;
  const set = (key: keyof typeof s) => (value: string) => update((d) => ((d.site as any)[key] = value));
  return (
    <>
      <h2>Contact info &amp; footer</h2>
      <p className="adm-lead">Shown in the header, footer and on the Contact page.</p>
      <section className="adm-section">
        <h3>Organization</h3>
        <TextField label="Name" value={s.name} onChange={set("name")} />
        <TextField label="Line under the name" value={s.tagline} onChange={set("tagline")} />
        <TextField label="Footer blurb" value={s.footerBlurb} onChange={set("footerBlurb")} />
        <TextField label="Footer small print" value={s.legalLine} onChange={set("legalLine")} />
      </section>
      <section className="adm-section">
        <h3>Contact details</h3>
        <TextField label="Main email" type="email" value={s.email} onChange={set("email")} hint="The contact form sends here." />
        <TextField label="Team email" type="email" value={s.teamEmail} onChange={set("teamEmail")} hint="Optional." />
        <TextField label="Home inquiry email" type="email" value={s.inquiryEmail} onChange={set("inquiryEmail")} hint="Used by the “Inquire about this home” button on project pages." />
        <TextField label="Phone" value={s.phone} onChange={set("phone")} />
        <AreaField
          label="Address"
          rows={3}
          value={s.addressLines.join("\n")}
          onChange={(v) => update((d) => (d.site.addressLines = v.split("\n").filter((l) => l.trim())))}
          hint="One line per row."
        />
      </section>
      <section className="adm-section">
        <h3>NAHB links</h3>
        <TextField label="NAHB website link" value={s.nahbInfoUrl} onChange={set("nahbInfoUrl")} />
        <TextField label="Competition guidelines link" value={s.nahbGuidelinesUrl} onChange={set("nahbGuidelinesUrl")} />
      </section>
    </>
  );
}

export function HomeScreen() {
  const { content, update } = useEditor();
  const { home, cta } = content;
  const projects = buildProjects(content.projects);
  return (
    <>
      <h2>Home page</h2>
      <section className="adm-section">
        <h3>Top banner</h3>
        <TextField label="Small heading above the title" value={home.eyebrow} onChange={(v) => update((d) => (d.home.eyebrow = v))} />
        <TextField label="Title" value={home.heroTitle} onChange={(v) => update((d) => (d.home.heroTitle = v))} />
        <AreaField label="Description" value={home.heroDescription} onChange={(v) => update((d) => (d.home.heroDescription = v))} />
        <FileField label="Banner image" value={home.heroImage} onChange={(v) => update((d) => (d.home.heroImage = v))} />
        <SelectField
          label="Featured home"
          value={home.featuredProjectId}
          onChange={(v) => update((d) => (d.home.featuredProjectId = v))}
          options={[["", "Newest home (automatic)"], ...projects.map((p): [string, string] => [p.id, p.title])]}
        />
      </section>
      <section className="adm-section">
        <h3>Values (also shown on About)</h3>
        <ListEditor
          items={home.values}
          onChange={(v) => update((d) => (d.home.values = v))}
          blank={() => ({ title: "", description: "" })}
          addLabel="Add a value"
          itemLabel={(v, i) => v.title || `Value ${i + 1}`}
          render={(v, set) => (
            <>
              <TextField label="Title" value={v.title} onChange={(t) => set({ ...v, title: t })} />
              <AreaField label="Description" rows={2} value={v.description} onChange={(t) => set({ ...v, description: t })} />
            </>
          )}
        />
      </section>
      <section className="adm-section">
        <h3>Call-to-action banner (bottom of most pages)</h3>
        <TextField label="Title" value={cta.title} onChange={(v) => update((d) => (d.cta.title = v))} />
        <AreaField label="Description" rows={2} value={cta.description} onChange={(v) => update((d) => (d.cta.description = v))} />
      </section>
    </>
  );
}

export function AboutScreen() {
  const { content, update } = useEditor();
  const a = content.about;
  return (
    <>
      <h2>About page</h2>
      <TextField label="Title" value={a.title} onChange={(v) => update((d) => (d.about.title = v))} />
      <AreaField label="Subtitle" rows={2} value={a.subtitle} onChange={(v) => update((d) => (d.about.subtitle = v))} />
      <ParagraphsField label="Our story" value={a.story} onChange={(v) => update((d) => (d.about.story = v))} />
      <FileField label="Image" value={a.image} onChange={(v) => update((d) => (d.about.image = v))} />
      <TextField label="Image caption" value={a.caption} onChange={(v) => update((d) => (d.about.caption = v))} />
    </>
  );
}

export function CompetitionScreen() {
  const { content, update } = useEditor();
  const c = content.competition;
  const titled = (key: "criteria" | "timeline", noun: string) => (
    <ListEditor
      items={c[key]}
      onChange={(v) => update((d) => (d.competition[key] = v))}
      blank={() => ({ title: "", text: "" })}
      addLabel={`Add ${noun}`}
      itemLabel={(v, i) => v.title || `${noun} ${i + 1}`}
      render={(v, set) => (
        <>
          <TextField label="Title" value={v.title} onChange={(t) => set({ ...v, title: t })} />
          <AreaField label="Text" rows={2} value={v.text} onChange={(t) => set({ ...v, text: t })} />
        </>
      )}
    />
  );
  return (
    <>
      <h2>Competition page</h2>
      <TextField label="Title" value={c.title} onChange={(v) => update((d) => (d.competition.title = v))} />
      <AreaField label="Intro" rows={2} value={c.intro} onChange={(v) => update((d) => (d.competition.intro = v))} />
      <ParagraphsField label="About the competition" value={c.about} onChange={(v) => update((d) => (d.competition.about = v))} />
      <FileField label="Image" value={c.image} onChange={(v) => update((d) => (d.competition.image = v))} />
      <TextField label="Image caption" value={c.caption} onChange={(v) => update((d) => (d.competition.caption = v))} />
      <section className="adm-section">
        <h3>Judging criteria</h3>
        {titled("criteria", "criterion")}
      </section>
      <section className="adm-section">
        <h3>Timeline</h3>
        {titled("timeline", "step")}
      </section>
      <section className="adm-section">
        <h3>Resource links</h3>
        <ListEditor
          items={c.resources}
          onChange={(v) => update((d) => (d.competition.resources = v))}
          blank={() => ({ label: "", url: "https://" })}
          addLabel="Add a link"
          itemLabel={(v, i) => v.label || `Link ${i + 1}`}
          render={(v, set) => (
            <>
              <TextField label="Label" value={v.label} onChange={(t) => set({ ...v, label: t })} />
              <TextField label="Address" value={v.url} onChange={(t) => set({ ...v, url: t })} hint="Use https://… for other sites or /contact for pages on this site." />
            </>
          )}
        />
      </section>
    </>
  );
}

export function FaqScreen() {
  const { content, update } = useEditor();
  return (
    <>
      <h2>Contact page questions</h2>
      <ListEditor
        items={content.faqs}
        onChange={(v) => update((d) => (d.faqs = v))}
        blank={() => ({ q: "", a: "" })}
        addLabel="Add a question"
        itemLabel={(v, i) => v.q || `Question ${i + 1}`}
        render={(v, set) => (
          <>
            <TextField label="Question" value={v.q} onChange={(t) => set({ ...v, q: t })} />
            <AreaField label="Answer" rows={3} value={v.a} onChange={(t) => set({ ...v, a: t })} />
          </>
        )}
      />
    </>
  );
}
