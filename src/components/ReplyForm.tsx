"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { postJson } from "./api";

export default function ReplyForm({
  postId,
  parentReplyId = null,
  label = "回复",
  compact = false,
}: {
  postId: number;
  parentReplyId?: number | null;
  label?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(!compact);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!open) {
    return (
      <button className="btn text-xs" onClick={() => setOpen(true)}>
        [{label}]
      </button>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setBusy(true);
    setError("");
    const { ok, data } = await postJson("/api/replies", { postId, parentReplyId, body: f.get("body") });
    setBusy(false);
    if (!ok) return setError(data.error ?? "回复失败");
    form.reset();
    if (compact) setOpen(false);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2 mt-2">
      <textarea name="body" required maxLength={5000} rows={compact ? 3 : 4} aria-label={label} placeholder="> _" />
      {error && (
        <p role="alert" className="amber text-sm">
          ! ERROR: {error}
        </p>
      )}
      <div className="flex gap-2">
        <button className="btn" disabled={busy}>
          [发送]
        </button>
        {compact && (
          <button type="button" className="btn" onClick={() => setOpen(false)}>
            [取消]
          </button>
        )}
      </div>
    </form>
  );
}
