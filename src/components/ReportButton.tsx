"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { postJson } from "./api";

export default function ReportButton({ postId }: { postId: number }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  return (
    <span>
      <button
        className="btn btn-amber text-xs"
        onClick={async () => {
          const reason = window.prompt("举报原因（最多 200 字）");
          if (!reason?.trim()) return;
          const { ok, data } = await postJson("/api/reports", { postId, reason });
          setMsg(ok ? "已举报，等待版主处理" : (data.error ?? "举报失败"));
          if (ok) router.refresh();
        }}
      >
        [举报]
      </button>
      {msg && (
        <span className="amber ml-2" role="status">
          {msg}
        </span>
      )}
    </span>
  );
}
