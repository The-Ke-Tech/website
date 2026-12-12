"use client";
import { useEffect, useState, useRef, useCallback } from "react";
import { FileText, Download, X, Play, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import Navbar from "@/components/Navbar";

type Item = {
  _id: string;
  title: string;
  description: string;
  category: string;
  kind: "image" | "video" | "audio" | "document" | "other";
  filename: string;
  mimeType: string;
  size: number;
  url: string;
  resourceType: string;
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

/** Cloudinary thumbnail helper – falls back to original if not Cloudinary */
function thumb(url: string, w = 600) {
  if (!url.includes("res.cloudinary.com")) return url;
  return url.replace("/upload/", `/upload/c_fill,w_${w},q_auto,f_auto/`);
}

function fullImage(url: string) {
  if (!url.includes("res.cloudinary.com")) return url;
  return url.replace("/upload/", "/upload/q_auto,f_auto/");
}

export default function MediaPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [tab, setTab] = useState("all");
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<Item | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // For image auto-scroll inside cards that have multiple images (grouped by category)
  const [carouselIndexes, setCarouselIndexes] = useState<Record<string, number>>({});

  useEffect(() => {
    fetch("/api/files")
      .then((r) => r.json())
      .then((d) => setItems((d.files ?? []).filter((f: Item) => f.url)))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const shown = tab === "all" ? items : items.filter((i) => i.kind === tab);

  // Only images for lightbox navigation
  const imageItems = shown.filter((i) => i.kind === "image");

  const openLightbox = (item: Item) => {
    if (item.kind === "image") {
      const idx = imageItems.findIndex((i) => i._id === item._id);
      setLightboxIndex(idx >= 0 ? idx : 0);
    }
    setLightbox(item);
  };

  const closeLightbox = () => setLightbox(null);

  const nextImage = useCallback(() => {
    if (imageItems.length === 0) return;
    setLightboxIndex((i) => (i + 1) % imageItems.length);
    setLightbox(imageItems[(lightboxIndex + 1) % imageItems.length]);
  }, [imageItems, lightboxIndex]);

  const prevImage = useCallback(() => {
    if (imageItems.length === 0) return;
    setLightboxIndex((i) => (i - 1 + imageItems.length) % imageItems.length);
    setLightbox(imageItems[(lightboxIndex - 1 + imageItems.length) % imageItems.length]);
  }, [imageItems, lightboxIndex]);

  // Keyboard navigation
  useEffect(() => {
    if (!lightbox) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (lightbox.kind === "image") {
        if (e.key === "ArrowRight") nextImage();
        if (e.key === "ArrowLeft") prevImage();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightbox, nextImage, prevImage]);

  // Auto-cycle images inside cards that share the same category (nice modern touch)
  useEffect(() => {
    const imageGroups: Record<string, Item[]> = {};
    items
      .filter((i) => i.kind === "image")
      .forEach((img) => {
        const key = img.category || "default";
        if (!imageGroups[key]) imageGroups[key] = [];
        imageGroups[key].push(img);
      });

    const intervals: NodeJS.Timeout[] = [];

    Object.entries(imageGroups).forEach(([cat, imgs]) => {
      if (imgs.length < 2) return;
      const id = setInterval(() => {
        setCarouselIndexes((prev) => ({
          ...prev,
          [cat]: ((prev[cat] ?? 0) + 1) % imgs.length,
        }));
      }, 3500);
      intervals.push(id);
    });

    return () => intervals.forEach(clearInterval);
  }, [items]);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 pb-24 pt-32">
        <h1 className="text-4xl font-extrabold md:text-5xl">
          My <span className="grad-text">Media</span>
        </h1>
        <p className="mt-3 text-slate-400">Pictures, videos, sounds and documents.</p>

        {/* Tabs */}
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

        {loading && (
          <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="glass h-80 animate-pulse rounded-2xl" />
            ))}
          </div>
        )}

        {!loading && shown.length === 0 && (
          <p className="mt-16 text-center text-slate-400">Nothing here yet.</p>
        )}

        {/* Grid */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((f) => {
            // For image cards that belong to a category with multiple images → show rotating thumbnail
            const isImage = f.kind === "image";
            const categoryImages = isImage
              ? items.filter((i) => i.kind === "image" && i.category === f.category)
              : [];
            const carouselIdx = carouselIndexes[f.category] ?? 0;
            const displayImage =
              isImage && categoryImages.length > 1
                ? categoryImages[carouselIdx % categoryImages.length]
                : f;

            return (
              <div
                key={f._id}
                className="group glass relative overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-indigo-500/10"
              >
                {/* Media area */}
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-900/50">
                  {f.kind === "image" && (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumb(displayImage.url, 700)}
                        alt={displayImage.title}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        loading="lazy"
                      />
                      {/* Overlay on hover */}
                      <div
                        onClick={() => openLightbox(f)}
                        className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/0 transition group-hover:bg-black/40"
                      >
                        <Maximize2
                          size={32}
                          className="scale-75 text-white opacity-0 transition group-hover:scale-100 group-hover:opacity-100"
                        />
                      </div>
                    </>
                  )}

                  {f.kind === "video" && (
                    <VideoCard item={f} onOpen={() => openLightbox(f)} />
                  )}

                  {f.kind === "audio" && (
                    <div className="flex h-full items-center justify-center p-6">
                      <audio controls preload="metadata" src={f.url} className="w-full" />
                    </div>
                  )}

                  {(f.kind === "document" || f.kind === "other") && (
                    <a
                      href={f.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-full flex-col items-center justify-center gap-3 text-indigo-300 transition hover:text-sky-300"
                    >
                      <FileText size={52} />
                      <span className="text-sm font-medium">Open document</span>
                    </a>
                  )}
                </div>

                {/* Info */}
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-purple-300">
                      {f.category} · {fmt(f.size)}
                    </span>
                    {f.kind === "image" && categoryImages.length > 1 && (
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                        {carouselIdx + 1}/{categoryImages.length}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 line-clamp-1 text-lg font-semibold">{f.title}</h3>
                  {f.description && (
                    <p className="mt-1.5 line-clamp-2 text-sm text-slate-400">{f.description}</p>
                  )}
                  <a
                    href={downloadUrl(f)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sky-300 transition hover:text-sky-200"
                  >
                    <Download size={15} />
                    {f.kind === "document" ? "Open / Download" : "Download"}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* ========== LIGHTBOX ========== */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md"
          onClick={closeLightbox}
        >
          <button
            onClick={closeLightbox}
            className="absolute right-5 top-5 z-10 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
          >
            <X size={24} />
          </button>

          {lightbox.kind === "image" && (
            <>
              {imageItems.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      prevImage();
                    }}
                    className="absolute left-4 z-10 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
                  >
                    <ChevronLeft size={28} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      nextImage();
                    }}
                    className="absolute right-4 z-10 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
                  >
                    <ChevronRight size={28} />
                  </button>
                </>
              )}

              <div
                className="relative max-h-[90vh] max-w-[90vw]"
                onClick={(e) => e.stopPropagation()}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={fullImage(lightbox.url)}
                  alt={lightbox.title}
                  className="max-h-[85vh] max-w-full rounded-lg object-contain shadow-2xl"
                />
                <div className="mt-4 text-center text-white">
                  <h3 className="text-xl font-semibold">{lightbox.title}</h3>
                  {lightbox.description && (
                    <p className="mt-1 text-sm text-slate-300">{lightbox.description}</p>
                  )}
                  <p className="mt-2 font-mono text-xs text-slate-400">
                    {lightboxIndex + 1} / {imageItems.length}
                  </p>
                </div>
              </div>
            </>
          )}

          {lightbox.kind === "video" && (
            <div
              className="relative w-full max-w-5xl px-4"
              onClick={(e) => e.stopPropagation()}
            >
              <video
                src={lightbox.url}
                controls
                autoPlay
                className="w-full rounded-xl shadow-2xl"
              />
              <div className="mt-4 text-center text-white">
                <h3 className="text-xl font-semibold">{lightbox.title}</h3>
                {lightbox.description && (
                  <p className="mt-1 text-sm text-slate-300">{lightbox.description}</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}

/** Separate component so each video can manage its own hover play state */
function VideoCard({ item, onOpen }: { item: Item; onOpen: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  const handleMouseEnter = () => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
      setPlaying(true);
    }
  };

  const handleMouseLeave = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      setPlaying(false);
    }
  };

  return (
    <div
      className="relative h-full w-full cursor-pointer"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onOpen}
    >
      <video
        ref={videoRef}
        src={item.url}
        muted
        loop
        playsInline
        preload="metadata"
        className="h-full w-full object-cover"
      />
      {/* Play icon overlay when not playing */}
      <div
        className={`absolute inset-0 flex items-center justify-center bg-black/30 transition ${
          playing ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="rounded-full bg-white/20 p-4 backdrop-blur-sm">
          <Play size={32} className="fill-white text-white" />
        </div>
      </div>
    </div>
  );
}