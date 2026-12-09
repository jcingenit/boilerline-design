import React, { useEffect, useState } from "react";
import { api, ApiError, MediaItem } from "./api";
import { useEditor } from "./store";

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="adm-field">
      <span className="adm-field__label">{label}</span>
      {children}
      {hint && <span className="adm-field__hint">{hint}</span>}
    </label>
  );
}

interface TextProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  type?: string;
  placeholder?: string;
}

export function TextField({ label, value, onChange, hint, type = "text", placeholder }: TextProps) {
  return (
    <Field label={label} hint={hint}>
      <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function AreaField({
  label,
  value,
  onChange,
  hint,
  rows = 4,
}: Omit<TextProps, "type" | "placeholder"> & { rows?: number }) {
  return (
    <Field label={label} hint={hint}>
      <textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<[string, string]>;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </Field>
  );
}

/** One paragraph per line group; blank line between paragraphs. */
export function ParagraphsField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  hint?: string;
}) {
  return (
    <AreaField
      label={label}
      hint={hint ?? "Separate paragraphs with a blank line."}
      rows={Math.max(6, value.length * 4)}
      value={value.join("\n\n")}
      onChange={(text) => onChange(text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean))}
    />
  );
}

/* --- Media picker --------------------------------------------------------- */

export function MediaPicker({
  kind,
  onPick,
  onClose,
}: {
  kind: "image" | "pdf";
  onPick: (path: string) => void;
  onClose: () => void;
}) {
  const { say } = useEditor();
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [busy, setBusy] = useState(false);

  const load = () =>
    api
      .media()
      .then((r) => setItems(r.items))
      .catch((e) => {
        setItems([]);
        say("error", e.message);
      });
  useEffect(() => {
    load();
  }, []);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const result = await api.upload(file);
      say("success", "File uploaded.");
      onPick(result.path);
    } catch (e) {
      say("error", e instanceof ApiError ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  const shown = (items ?? []).filter((i) => i.kind === kind);

  return (
    <div className="adm-modal" role="dialog" aria-modal="true" aria-label="Choose a file">
      <div className="adm-modal__panel">
        <div className="adm-modal__head">
          <h3>{kind === "image" ? "Choose an image" : "Choose a PDF"}</h3>
          <button type="button" className="adm-btn" onClick={onClose}>
            Cancel
          </button>
        </div>
        <label className="adm-upload">
          <input
            type="file"
            accept={kind === "image" ? "image/jpeg,image/png,image/webp,image/gif" : "application/pdf"}
            disabled={busy}
            onChange={(e) => upload(e.target.files?.[0])}
          />
          {busy ? "Uploading…" : `Upload a new ${kind === "image" ? "image" : "PDF"}`}
        </label>
        {items === null ? (
          <p>Loading…</p>
        ) : (
          <ul className="adm-media-grid">
            {shown.map((item) => (
              <li key={item.path}>
                <button type="button" onClick={() => onPick(item.path)}>
                  {kind === "image" ? <img src={item.path} alt="" loading="lazy" /> : <span className="adm-pdf">PDF</span>}
                  <span>{item.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function FileField({
  label,
  value,
  onChange,
  kind = "image",
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  kind?: "image" | "pdf";
  hint?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="adm-field">
      <span className="adm-field__label">{label}</span>
      <div className="adm-file">
        {kind === "image" && value ? <img src={value} alt="" /> : null}
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="No file chosen" aria-label={label} />
        <button type="button" className="adm-btn" onClick={() => setOpen(true)}>
          Choose…
        </button>
        {value && (
          <button type="button" className="adm-btn" onClick={() => onChange("")}>
            Clear
          </button>
        )}
      </div>
      {hint && <span className="adm-field__hint">{hint}</span>}
      {open && (
        <MediaPicker
          kind={kind}
          onClose={() => setOpen(false)}
          onPick={(path) => {
            onChange(path);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

/* --- Reorderable lists ---------------------------------------------------- */

export function ListEditor<T>({
  items,
  onChange,
  render,
  blank,
  addLabel,
  itemLabel,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  render: (item: T, set: (next: T) => void) => React.ReactNode;
  blank: () => T;
  addLabel: string;
  itemLabel: (item: T, index: number) => string;
}) {
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };
  return (
    <div className="adm-list">
      {items.map((item, index) => (
        <fieldset key={index} className="adm-card">
          <legend>{itemLabel(item, index)}</legend>
          {render(item, (next) => onChange(items.map((x, i) => (i === index ? next : x))))}
          <div className="adm-card__actions">
            <button type="button" className="adm-btn" onClick={() => move(index, index - 1)} disabled={index === 0}>
              Move up
            </button>
            <button
              type="button"
              className="adm-btn"
              onClick={() => move(index, index + 1)}
              disabled={index === items.length - 1}
            >
              Move down
            </button>
            <button
              type="button"
              className="adm-btn adm-btn--danger"
              onClick={() => window.confirm("Remove this item?") && onChange(items.filter((_, i) => i !== index))}
            >
              Remove
            </button>
          </div>
        </fieldset>
      ))}
      <button type="button" className="adm-btn" onClick={() => onChange([...items, blank()])}>
        + {addLabel}
      </button>
    </div>
  );
}
