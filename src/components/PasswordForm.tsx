"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { postJson } from "./api";

export default function PasswordForm({ next }: { next: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const { ok, data } = await postJson("/api/auth/password", { current: f.get("current"), next: f.get("next") });
    setBusy(false);
    if (!ok) return setError(data.error ?? "失败");
    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4">
      <label className="block">
        <span className="field-label">当前密码</span>
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label className="block">
        <span className="field-label">新密码（至少 8 位）</span>
        <input name="next" type="password" autoComplete="new-password" required minLength={8} />
      </label>
      {error && (
        <p role="alert" className="amber text-sm">
          ! ERROR: {error}
        </p>
      )}
      <button className="btn" disabled={busy}>
        [ 修改密码 ]
      </button>
    </form>
  );
}
