"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { postJson } from "./api";

export default function PostForm({ board }: { board: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const { ok, data } = await postJson("/api/posts", { board, title: f.get("title"), body: f.get("body") });
    setBusy(false);
    if (!ok) return setError(data.error ?? "发布失败");
    if (data.notice) window.alert(data.notice);
    router.push(`/p/${data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block">
        <span className="field-label">标题 (1–100)</span>
        <input name="title" required maxLength={100} autoFocus />
      </label>
      <label className="block">
        <span className="field-label">正文 (1–5000)</span>
        <textarea name="body" required maxLength={5000} rows={10} />
      </label>
      {error && (
        <p role="alert" className="amber text-sm">
          ! ERROR: {error}
        </p>
      )}
      <button className="btn" disabled={busy}>
        {busy ? "SENDING..." : "[ 发布 POST ]"}
      </button>
    </form>
  );
}
