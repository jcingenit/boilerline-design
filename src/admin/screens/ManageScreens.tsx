import React, { useEffect, useState } from "react";
import { AdminUser, api, ApiError, HistoryItem, MediaItem } from "../api";
import { useEditor } from "../store";
import { TextField } from "../fields";

const errorText = (e: unknown) => (e instanceof ApiError ? e.message : "Something went wrong.");
const size = (bytes: number) => (bytes > 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`);

export function MediaScreen() {
  const { say } = useEditor();
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [busy, setBusy] = useState(false);
  const load = () => api.media().then((r) => setItems(r.items)).catch((e) => { setItems([]); say("error", errorText(e)); });
  useEffect(() => { load(); }, []);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    for (const file of Array.from(files)) {
      try { await api.upload(file); } catch (e) { say("error", `${file.name}: ${errorText(e)}`); }
    }
    setBusy(false);
    say("success", "Upload finished.");
    load();
  };

  return (
    <>
      <h2>Images &amp; files</h2>
      <p className="adm-lead">Upload JPG, PNG, WebP or GIF images and PDFs (up to 15 MB). Choose them from any image or PDF field. Very large photos are shrunk automatically.</p>
      <label className="adm-upload">
        <input type="file" multiple accept="image/*,application/pdf" disabled={busy} onChange={(e) => upload(e.target.files)} />
        {busy ? "Uploading…" : "Upload files"}
      </label>
      {items === null ? <p>Loading…</p> : (
        <ul className="adm-media-grid">
          {items.map((item) => (
            <li key={item.path}>
              <div className="adm-media-tile">
                {item.kind === "image" ? <img src={item.path} alt="" loading="lazy" /> : <span className="adm-pdf">PDF</span>}
                <span title={item.path}>{item.name}</span>
                <small>{size(item.size)}{item.builtin ? " · built in" : ""}</small>
                {!item.builtin && (
                  <button
                    type="button"
                    className="adm-btn adm-btn--danger"
                    onClick={async () => {
                      if (!window.confirm(`Delete ${item.name}? Pages using it will show a broken image.`)) return;
                      try { await api.deleteMedia(item.path); load(); } catch (e) { say("error", errorText(e)); }
                    }}
                  >
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function HistoryScreen() {
  const { say, replaceFromServer, dirty } = useEditor();
  const [items, setItems] = useState<HistoryItem[] | null>(null);
  useEffect(() => { api.history().then((r) => setItems(r.items)).catch((e) => { setItems([]); say("error", errorText(e)); }); }, []);

  const when = (t: string) => {
    const m = t.match(/^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})$/);
    return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6])).toLocaleString() : t;
  };

  return (
    <>
      <h2>Saved versions</h2>
      <p className="adm-lead">Every save keeps a copy of what was there before. Restoring a version replaces the live site; the current version is backed up first, so you can undo a restore.</p>
      {items === null ? <p>Loading…</p> : items.length === 0 ? <p>No earlier versions yet.</p> : (
        <ul className="adm-rows">
          {items.map((item) => (
            <li key={item.id} className="adm-row">
              <span><strong>{when(item.time)}</strong><small>{item.by} · {item.note}</small></span>
              <button
                type="button"
                className="adm-btn"
                onClick={async () => {
                  if (dirty && !window.confirm("You have unsaved changes that will be lost. Continue?")) return;
                  if (!window.confirm("Restore this version to the live website?")) return;
                  try {
                    const r = await api.restore(item.id);
                    replaceFromServer(r.content, r.version);
                    say("success", "Version restored.");
                  } catch (e) { say("error", errorText(e)); }
                }}
              >
                Restore
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function AccountScreen() {
  const { user, say } = useEditor();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  return (
    <>
      <h2>My account</h2>
      <p className="adm-lead">Signed in as {user.name} ({user.email}), {user.role === "admin" ? "administrator" : "editor"}.</p>
      <form
        className="adm-form"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await api.changePassword(current, next);
            setCurrent(""); setNext("");
            say("success", "Password changed.");
          } catch (err) { say("error", errorText(err)); }
        }}
      >
        <h3>Change password</h3>
        <TextField label="Current password" type="password" value={current} onChange={setCurrent} />
        <TextField label="New password" type="password" value={next} onChange={setNext} hint="At least 10 characters." />
        <button className="adm-btn adm-btn--primary" disabled={!current || next.length < 10}>Change password</button>
      </form>
    </>
  );
}

export function UsersScreen() {
  const { say, user } = useEditor();
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [form, setForm] = useState({ name: "", email: "", role: "editor", password: "" });
  const [resetting, setResetting] = useState<{ id: string; password: string } | null>(null);
  const [log, setLog] = useState<Array<{ time: string; user: string; action: string }>>([]);
  const load = () => api.users().then((r) => setUsers(r.items)).catch((e) => say("error", errorText(e)));
  useEffect(() => { load(); api.audit().then((r) => setLog(r.items)).catch(() => {}); }, []);

  if (user.role !== "admin") return <p>Only administrators can manage users.</p>;

  return (
    <>
      <h2>Team members</h2>
      <p className="adm-lead">Editors can change content. Administrators can also manage team members. When a member graduates, delete their account here.</p>
      {users && (
        <ul className="adm-rows">
          {users.map((u) => (
            <li key={u.id} className="adm-row">
              <span><strong>{u.name}</strong><small>{u.email} · {u.role === "admin" ? "Administrator" : "Editor"}</small></span>
              <span className="adm-card__actions">
                {resetting?.id === u.id ? (
                  <form className="adm-inline" onSubmit={async (e) => {
                    e.preventDefault();
                    try { await api.resetPassword(u.id, resetting.password); say("success", "Password updated."); setResetting(null); } catch (err) { say("error", errorText(err)); }
                  }}>
                    <input type="password" autoFocus placeholder="New password (10+ characters)" aria-label={`New password for ${u.name}`} value={resetting.password} onChange={(e) => setResetting({ id: u.id, password: e.target.value })} />
                    <button className="adm-btn adm-btn--primary" disabled={resetting.password.length < 10}>Save</button>
                    <button type="button" className="adm-btn" onClick={() => setResetting(null)}>Cancel</button>
                  </form>
                ) : (
                  <button type="button" className="adm-btn" onClick={() => setResetting({ id: u.id, password: "" })}>Reset password</button>
                )}
                {u.id !== user.id && (
                  <button type="button" className="adm-btn adm-btn--danger" onClick={async () => {
                    if (!window.confirm(`Delete ${u.name}'s account?`)) return;
                    try { await api.deleteUser(u.id); load(); } catch (e) { say("error", errorText(e)); }
                  }}>Delete</button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
      <form
        className="adm-form"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await api.createUser(form);
            setForm({ name: "", email: "", role: "editor", password: "" });
            say("success", "Account created. Share the password with them privately.");
            load();
          } catch (err) { say("error", errorText(err)); }
        }}
      >
        <h3>Add a team member</h3>
        <TextField label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
        <TextField label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
        <label className="adm-field">
          <span className="adm-field__label">Role</span>
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="editor">Editor</option>
            <option value="admin">Administrator</option>
          </select>
        </label>
        <TextField label="Temporary password" type="password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} hint="At least 10 characters. They can change it under My account." />
        <button className="adm-btn adm-btn--primary" disabled={!form.name || !form.email || form.password.length < 10}>Create account</button>
      </form>
      <h3>Recent activity</h3>
      <ul className="adm-log">
        {log.map((l, i) => <li key={i}><time>{new Date(l.time).toLocaleString()}</time> {l.user} — {l.action}</li>)}
      </ul>
    </>
  );
}
