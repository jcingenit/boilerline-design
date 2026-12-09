import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Content } from "../content/types";
import { DRAFT_KEY, fetchContent } from "../content/ContentContext";
import { AdminUser, api, ApiError } from "./api";

interface EditorState {
  user: AdminUser;
  content: Content;
  dirty: boolean;
  saving: boolean;
  notice: { kind: "success" | "error"; text: string } | null;
  /** Change the draft. Pass a function that mutates a copy of the content. */
  update: (change: (draft: Content) => void) => void;
  save: () => Promise<void>;
  discard: () => Promise<void>;
  replaceFromServer: (content: Content, version: string) => void;
  say: (kind: "success" | "error", text: string) => void;
  /** The site page the preview pane should show for the current editor. */
  previewPath: string | null;
  setPreviewPath: (path: string | null) => void;
}

const EditorContext = createContext<EditorState | null>(null);

export function EditorProvider({ user, children }: { user: AdminUser; children: React.ReactNode }) {
  const [content, setContent] = useState<Content | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<EditorState["notice"]>(null);
  const [previewPath, setPreviewPath] = useState<string | null>(null);
  const version = useRef("");
  const timer = useRef<number>();

  const say = useCallback((kind: "success" | "error", text: string) => {
    setNotice({ kind, text });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(null), kind === "error" ? 9000 : 4000);
  }, []);

  const load = useCallback(async () => {
    const loaded = await fetchContent();
    version.current = loaded.version;
    setContent(loaded.content);
    setDirty(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Share the working draft with the preview pane (same browser, same site).
  useEffect(() => {
    if (!content) return;
    const id = window.setTimeout(() => localStorage.setItem(DRAFT_KEY, JSON.stringify(content)), 250);
    return () => window.clearTimeout(id);
  }, [content]);

  // Warn before leaving with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const value = useMemo<EditorState | null>(() => {
    if (!content) return null;
    return {
      user,
      content,
      dirty,
      saving,
      notice,
      say,
      previewPath,
      setPreviewPath,
      update: (change) => {
        setContent((current) => {
          const draft = structuredClone(current!);
          change(draft);
          return draft;
        });
        setDirty(true);
      },
      save: async () => {
        setSaving(true);
        try {
          const result = await api.save(content, version.current);
          version.current = result.version;
          setDirty(false);
          say("success", "Saved. Your changes are now live on the website.");
        } catch (error) {
          say("error", error instanceof ApiError ? error.message : "The changes could not be saved.");
        } finally {
          setSaving(false);
        }
      },
      discard: load,
      replaceFromServer: (next, v) => {
        version.current = v;
        setContent(next);
        setDirty(false);
      },
    };
  }, [content, dirty, saving, notice, user, load, say, previewPath]);

  if (!value) return <p className="adm-loading">Loading content…</p>;
  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
}

export function useEditor(): EditorState {
  const value = useContext(EditorContext);
  if (!value) throw new Error("useEditor must be used inside <EditorProvider>");
  return value;
}
