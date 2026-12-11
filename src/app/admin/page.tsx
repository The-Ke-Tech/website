"use client";
import { useCallback, useEffect, useState } from "react";
import { Upload, Trash2, LogOut } from "lucide-react";
import Navbar from "@/components/Navbar";

type Item = { _id: string; title: string; category: string; kind: string; filename: string; size: number };
type Msg = { _id: string; name: string; email: string; message: string; createdAt: string };
type CloudResult = { secure_url: string; public_id: string; resource_type: string; bytes?: number };

const field =
  "w-full rounded-xl bg-slate-900/60 border border-slate-700 px-4 py-3 text-slate-100 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30";

function fmt(n: number) {
  if (n > 1024 * 1024) return (n / 1024 / 1024).toFixed(1) + " MB";
  return Math.max(1, Math.round(n / 1024)) + " KB";
}

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [files, setFiles] = useState<Item[]>([]);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [progress, setProgress] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    const f = await fetch("/api/files").then((r) => r.json()).catch(() => ({ files: [] }));
    const mRes = await fetch("/api/messages");
    const m = mRes.ok ? await mRes.json() : { messages: [] };
    setFiles(f.files ?? []);
    setMessages(m.messages ?? []);
  }, []);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((r) => r.json())
      .then((d) => {
        setAuthed(!!d.admin);
        if (d.admin) refresh();
      })
      .catch(() => setAuthed(false));
  }, [refresh]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const r = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (r.ok) {
      setAuthed(true);
      setPassword("");
      refresh();
    } else {
      setError("Wrong password.");
    }
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthed(false);
  }

  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = e.currentTarget;
    const fd = new FormData(form);
    const file = fd.get("file");
    if (!(file instanceof File) || file.size === 0) return;

    setProgress(0);
    try {
      const sigRes = await fetch("/api/cloudinary/sign", { method: "POST" });
      if (!sigRes.ok) throw new Error((await sigRes.json()).error ?? "Could not get upload signature.");
      const sig = await sigRes.json();

      const cloud = new FormData();
      cloud.append("file", file);
      cloud.append("api_key", sig.apiKey);
      cloud.append("timestamp", String(sig.timestamp));
      cloud.append("signature", sig.signature);
      cloud.append("folder", sig.folder);
      cloud.append("use_filename", "true");
      cloud.append("unique_filename", "true");

      const result = await new Promise<CloudResult>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`);
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) setProgress(Math.round((ev.loaded / ev.total) * 100));
        };
        xhr.onload = () => {
          try {
            const json = JSON.parse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300) resolve(json);
            else reject(new Error(json.error?.message ?? "Cloudinary upload failed."));
          } catch {
            reject(new Error("Cloudinary upload failed."));
          }
        };
        xhr.onerror = () => reject(new Error("Network error during upload."));
        xhr.send(cloud);
      });

      const save = await fetch("/api/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: fd.get("title"),
          description: fd.get("description"),
          category: fd.get("category"),
          url: result.secure_url,
          publicId: result.public_id,
          resourceType: result.resource_type,
          filename: file.name,
          mimeType: file.type || "application/octet-stream",
          size: result.bytes ?? file.size,
        }),
      });
      if (!save.ok) throw new Error((await save.json()).error ?? "Could not save file record.");

      form.reset();
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setProgress(null);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this file permanently?")) return;
    const r = await fetch(`/api/files/${id}`, { method: "DELETE" });
    if (!r.ok) setError((await r.json()).error ?? "Delete failed.");
    refresh();
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 pb-24 pt-32">
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-extrabold">
            <span className="grad-text">Admin</span> Panel
          </h1>
          {authed && (
            <button onClick={logout} className="glass glow inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm text-slate-200">
              <LogOut size={16} /> Log out
            </button>
          )}
        </div>

        {authed === null && <p className="mt-10 text-slate-400">Checking session...</p>}

        {authed === false && (
          <form onSubmit={login} className="glass mx-auto mt-12 max-w-md space-y-4 rounded-2xl p-8">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin password"
              required
              className={field}
            />
            <button className="grad-bg glow w-full rounded-xl py-3 font-semibold text-white">Log in</button>
            {error && <p className="text-center text-rose-400">{error}</p>}
          </form>
        )}

        {authed && (
          <>
            <form onSubmit={upload} className="glass mt-10 space-y-4 rounded-2xl p-8">
              <h2 className="text-xl font-semibold">Upload a file</h2>
              <input name="file" type="file" required className={field} />
              <div className="grid gap-4 md:grid-cols-2">
                <input name="title" placeholder="Title" className={field} />
                <input name="category" placeholder="Category (e.g. projects, music, cv)" className={field} />
              </div>
              <textarea name="description" rows={2} placeholder="Short description (optional)" className={field} />
              <button disabled={progress !== null} className="grad-bg glow inline-flex items-center gap-2 rounded-xl px-6 py-3 font-semibold text-white disabled:opacity-60">
                <Upload size={18} /> {progress !== null ? `Uploading ${progress}%` : "Upload"}
              </button>
              {progress !== null && (
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div className="grad-bg h-full transition-all" style={{ width: `${progress}%` }} />
                </div>
              )}
              {error && <p className="text-rose-400">{error}</p>}
            </form>

            <h2 className="mb-4 mt-14 text-2xl font-bold">Files ({files.length})</h2>
            <div className="space-y-3">
              {files.map((f) => (
                <div key={f._id} className="glass flex items-center justify-between rounded-xl px-5 py-3">
                  <div>
                    <p className="font-semibold">{f.title}</p>
                    <p className="font-mono text-xs text-slate-400">{f.kind} · {f.category} · {fmt(f.size)} · {f.filename}</p>
                  </div>
                  <button onClick={() => remove(f._id)} aria-label="Delete" className="text-rose-400 hover:text-rose-300">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              {files.length === 0 && <p className="text-slate-400">No files yet.</p>}
            </div>

            <h2 className="mb-4 mt-14 text-2xl font-bold">Messages ({messages.length})</h2>
            <div className="space-y-3">
              {messages.map((m) => (
                <div key={m._id} className="glass rounded-xl px-5 py-4">
                  <p className="font-semibold">
                    {m.name} <span className="font-mono text-sm text-sky-300">&lt;{m.email}&gt;</span>
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-slate-300">{m.message}</p>
                  <p className="mt-2 font-mono text-xs text-slate-500">{new Date(m.createdAt).toLocaleString()}</p>
                </div>
              ))}
              {messages.length === 0 && <p className="text-slate-400">No messages yet.</p>}
            </div>
          </>
        )}
      </main>
    </>
  );
}