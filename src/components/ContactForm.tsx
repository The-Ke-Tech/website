"use client";
import { useState } from "react";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setStatus("sent");
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  const field =
    "w-full rounded-xl bg-slate-900/60 border border-slate-700 px-4 py-3 text-slate-100 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30";

  return (
    <form onSubmit={onSubmit} className="glass mx-auto max-w-xl space-y-4 rounded-2xl p-8">
      <input name="name" placeholder="Your name" required className={field} />
      <input name="email" type="email" placeholder="Your email" required className={field} />
      <textarea name="message" rows={5} placeholder="Your message" required className={field} />
      <button disabled={status === "sending"} className="grad-bg glow w-full rounded-xl py-3 font-semibold text-white transition disabled:opacity-60">
        {status === "sending" ? "Sending..." : "Send message"}
      </button>
      {status === "sent" && <p className="text-center text-emerald-400">Thanks! Your message was sent.</p>}
      {status === "error" && <p className="text-center text-rose-400">{error}</p>}
    </form>
  );
}