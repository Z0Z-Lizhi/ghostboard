"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { postJson } from "./api";

export default function AuthForm({ mode, next }: { mode: "login" | "register"; next: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const { ok, data } = await postJson(`/api/auth/${mode}`, {
      username: f.get("username"),
      password: f.get("password"),
    });
    setBusy(false);
    if (!ok) return setError(data.error ?? "失败");
    router.push(data.mustChangePassword ? `/account/password?next=${encodeURIComponent(next)}` : next);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4">
      <label className="block">
        <span className="field-label">用户名 / USERNAME</span>
        <input name="username" autoComplete="username" required maxLength={40} autoFocus />
      </label>
      <label className="block">
        <span className="field-label">密码 / PASSWORD</span>
        <input
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          required
          maxLength={200}
        />
      </label>
      {error && (
        <p role="alert" className="amber text-sm">
          ! ERROR: {error}
        </p>
      )}
      <button className="btn" disabled={busy}>
        {busy ? "CONNECTING..." : mode === "login" ? "[ 登录 LOGIN ]" : "[ 注册 REGISTER ]"}
      </button>
    </form>
  );
}
