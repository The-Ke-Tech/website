"use client";
import { useEffect, useState } from "react";
import { FileText, Download } from "lucide-react";
import Navbar from "@/components/Navbar";

type Item = {
  _id: string; title: string; description: string; category: string;
  kind: "image" | "video" | "audio" | "document" | "other";
  filename: string; mimeType: string; size: number; url: string; resourceType: string;
};

const tabs = [
  { key: "all", label: "All" },
  { key: "image", label: "Images" },
  { key: "video", label: "Videos" },
  { key: "audio", label: "Audio" },
  { key: "document", label: "Documents" },
];

function fmt(n: number) {
  if (n > 1024 * 1024) return (n / 1024 / 1024).toFixed(1) + " MB";
  return Math.max(1, Math.round(n / 1024)) + " KB";
}

function downloadUrl(f: Item) {
  return f.resourceType === "raw" ? f.url : f.url.replace("/upload/", "/upload/fl_attachment/");
}

export default function MediaPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [tab, setTab] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/files")
      .then((r) => r.json())
      .then((d) => setItems((d.files ?? []).filter((f: Item) => f.url)))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const shown = tab === "all" ? items : items.filter((i) => i.kind === tab);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 pb-24 pt-32">
        <h1 className="text-4xl font-extrabold md:text-5xl">
          My <span className="grad-text">Media</span>
        </h1>
        <p className="mt-3 text-slate-400">Pictures, videos, sounds and documents.</p>

        <div className="mt-8 flex flex-wrap gap-3">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                tab === t.key ? "grad-bg text-white" : "glass glow text-slate-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading && <p className="mt-10 text-slate-400">Loading...</p>}
        {!loading && shown.length === 0 && <p className="mt-10 text-slate-400">Nothing here yet.</p>}

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((f) => (
            <div key={f._id} className="glass glow overflow-hidden rounded-2xl transition hover:-translate-y-1">
              {f.kind === "image" && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.url} alt={f.title} className="h-56 w-full object-cover" />
              )}
              {f.kind === "video" && (
                <video controls preload="metadata" src={f.url} className="h-56 w-full bg-black" />
              )}
              {f.kind === "audio" && (
                <div className="p-5 pb-0">
                  <audio controls preload="metadata" src={f.url} className="w-full" />
                </div>
              )}
              {(f.kind === "document" || f.kind === "other") && (
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="flex h-32 items-center justify-center text-indigo-300 hover:text-sky-300">
                  <FileText size={48} />
                </a>
              )}
              <div className="p-5">
                <span className="font-mono text-xs text-purple-300">{f.category} · {fmt(f.size)}</span>
                <h3 className="mt-1 text-lg font-semibold">{f.title}</h3>
                {f.description && <p className="mt-2 text-sm text-slate-400">{f.description}</p>}
                <a
                  href={downloadUrl(f)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sky-300 hover:text-sky-200"
                >
                  <Download size={16} /> {f.kind === "document" ? "Open / Download" : "Download"}
                </a>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}