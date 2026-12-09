import React, { useEffect, useState } from "react";
import { AdminUser, api, ApiError, setCsrf } from "./api";
import { EditorProvider, useEditor } from "./store";
import { AboutScreen, CompetitionScreen, ContactScreen, FaqScreen, HomeScreen } from "./screens/PagesScreen";
import { ProjectsScreen } from "./screens/ProjectsScreen";
import { AccountScreen, HistoryScreen, MediaScreen, UsersScreen } from "./screens/ManageScreens";
import { TextField } from "./fields";
import "./admin.css";

/** Public page that shows the work on each screen (null = nothing to preview). */
const PAGE_FOR_SCREEN: Record<string, string | null> = {
  projects: "/projects",
  home: "/",
  about: "/about",
  competition: "/competition",
  faqs: "/contact",
  contact: "/contact",
};

const SCREENS: Array<{ id: string; label: string; group: string; node: () => React.ReactNode }> = [
  { id: "projects", label: "Homes & projects", group: "Content", node: () => <ProjectsScreen /> },
  { id: "home", label: "Home page", group: "Content", node: () => <HomeScreen /> },
  { id: "about", label: "About page", group: "Content", node: () => <AboutScreen /> },
  { id: "competition", label: "Competition page", group: "Content", node: () => <CompetitionScreen /> },
  { id: "faqs", label: "Contact page questions", group: "Content", node: () => <FaqScreen /> },
  { id: "contact", label: "Contact info & footer", group: "Content", node: () => <ContactScreen /> },
  { id: "media", label: "Images & files", group: "Library", node: () => <MediaScreen /> },
  { id: "history", label: "Saved versions", group: "Library", node: () => <HistoryScreen /> },
  { id: "users", label: "Team members", group: "Settings", node: () => <UsersScreen /> },
  { id: "account", label: "My account", group: "Settings", node: () => <AccountScreen /> },
];

function SignIn({ needsSetup, hint, onDone }: { needsSetup: boolean; hint: string | null; onDone: (u: AdminUser) => void }) {
  const [f, setF] = useState({ code: "", name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = needsSetup ? await api.setup(f) : await api.login(f.email, f.password);
      setCsrf(r.csrf);
      onDone(r.user);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-login">
      <form onSubmit={submit} className="adm-login__box">
        <h1>{needsSetup ? "Set up the dashboard" : "Boiler Line Design admin"}</h1>
        <p className="adm-lead">
          {needsSetup
            ? `Create the first administrator account. ${hint ?? ""}`
            : "Sign in to edit the website."}
        </p>
        {needsSetup && <TextField label="Setup code" value={f.code} onChange={set("code")} />}
        {needsSetup && <TextField label="Your name" value={f.name} onChange={set("name")} />}
        <TextField label={needsSetup ? "Email" : "Username or email"} type={needsSetup ? "email" : "text"} value={f.email} onChange={set("email")} placeholder={needsSetup ? undefined : "admin"} />
        <TextField label="Password" type="password" value={f.password} onChange={set("password")} hint={needsSetup ? "At least 10 characters." : undefined} />
        {error && <p role="alert" className="adm-error">{error}</p>}
        <button className="adm-btn adm-btn--primary" disabled={busy}>{busy ? "Please wait…" : needsSetup ? "Create account" : "Sign in"}</button>
      </form>
    </div>
  );
}

function Shell({ onSignOut }: { onSignOut: () => void }) {
  const { user, dirty, saving, save, discard, notice, previewPath } = useEditor();
  const [showPreview, setShowPreview] = useState(false);
  const [screen, setScreen] = useState(() => window.location.hash.slice(1) || "projects");
  useEffect(() => { window.location.hash = screen; }, [screen]);
  const current = SCREENS.find((s) => s.id === screen) ?? SCREENS[0];
  // Hosts redirect /about to /about/ (sometimes to plain http), which a secure preview frame
  // blocks, so always link to the trailing-slash form.
  const rawPage = previewPath ?? PAGE_FOR_SCREEN[current.id] ?? null;
  const page = rawPage === null ? null : rawPage.replace(/\/+$/, "") + "/";
  const previewing = showPreview && page !== null;
  const groups = [...new Set(SCREENS.map((s) => s.group))];

  return (
    <div className={`adm-shell${previewing ? " adm-shell--preview" : ""}`}>
      <aside className="adm-side">
        <strong className="adm-brand">Boiler Line Design<small>Admin</small></strong>
        {groups.map((g) => (
          <nav key={g} aria-label={g}>
            <h2>{g}</h2>
            {SCREENS.filter((s) => s.group === g).map((s) => (
              <button key={s.id} type="button" aria-current={s.id === current.id ? "page" : undefined}
                onClick={() => setScreen(s.id)}>
                {s.label}
              </button>
            ))}
          </nav>
        ))}
        <div className="adm-side__foot">
          <a href="/" target="_blank" rel="noopener noreferrer">View website ↗</a>
          <span>{user.name}</span>
          <button type="button" onClick={onSignOut}>Sign out</button>
        </div>
      </aside>
      <div className="adm-main">
        <div className="adm-bar" role="region" aria-label="Save changes">
          <span>{dirty ? "You have unsaved changes." : "All changes saved."}</span>
          {page && (
            <>
              <a className="adm-btn" href={page} target="_blank" rel="noopener noreferrer">
                View live page ↗
              </a>
              <button type="button" className="adm-btn" aria-pressed={previewing} onClick={() => setShowPreview(!showPreview)}>
                {previewing ? "Hide preview" : "Preview changes"}
              </button>
            </>
          )}
          {dirty && <button type="button" className="adm-btn" onClick={() => window.confirm("Throw away your unsaved changes?") && discard()}>Discard</button>}
          <button type="button" className="adm-btn adm-btn--primary" disabled={!dirty || saving} onClick={save}>
            {saving ? "Saving…" : "Save & publish"}
          </button>
        </div>
        {notice && <p role="status" className={`adm-notice adm-notice--${notice.kind}`}>{notice.text}</p>}
        <main className="adm-content">{current.node()}</main>
      </div>
      {previewing && (
        <aside className="adm-preview" aria-label="Preview of unsaved changes">
          <div className="adm-preview__head">
            <strong>Preview</strong>
            <span>Shows your edits before they are published.</span>
          </div>
          <iframe key={page} title="Site preview" src={`${page}?preview=draft`} />
        </aside>
      )}
    </div>
  );
}

export default function AdminApp() {
  const [state, setState] = useState<{ user: AdminUser | null; needsSetup: boolean; hint: string | null } | "loading" | "offline">("loading");

  useEffect(() => {
    document.title = "Admin | Boiler Line Design";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex,nofollow";
    document.head.appendChild(robots);
    api.status()
      .then((s) => { setCsrf(s.csrf); setState({ user: s.user, needsSetup: s.needsSetup, hint: s.setupHint }); })
      .catch(() => setState("offline"));
    return () => { robots.remove(); };
  }, []);

  if (state === "loading") return <p className="adm-loading">Loading…</p>;
  if (state === "offline")
    return (
      <div className="adm-login"><div className="adm-login__box">
        <h1>Admin server not available</h1>
        <p>The dashboard needs the website's PHP server. It works on the live website, but not on the local preview.</p>
      </div></div>
    );

  if (!state.user)
    return <SignIn needsSetup={state.needsSetup} hint={state.hint} onDone={(user) => setState({ user, needsSetup: false, hint: null })} />;

  return (
    <EditorProvider user={state.user}>
      <Shell onSignOut={async () => { await api.logout().catch(() => {}); setState({ user: null, needsSetup: false, hint: null }); }} />
    </EditorProvider>
  );
}
