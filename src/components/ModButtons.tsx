"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { postJson } from "./api";

type Action = "hide" | "unhide" | "pin" | "unpin" | "feature" | "unfeature";
const LABEL: Record<Action, string> = {
  hide: "隐藏",
  unhide: "取消隐藏",
  pin: "置顶",
  unpin: "取消置顶",
  feature: "加精",
  unfeature: "取消加精",
};

export default function ModButtons({
  postId,
  state,
  only,
}: {
  postId: number;
  state: { hidden: boolean; pinned: boolean; featured: boolean };
  only?: Action[];
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const actions: Action[] = [
    state.hidden ? "unhide" : "hide",
    state.pinned ? "unpin" : "pin",
    state.featured ? "unfeature" : "feature",
  ];
  return (
    <span className="inline-flex flex-wrap gap-2 items-center">
      {actions
        .filter((a) => !only || only.includes(a))
        .map((a) => (
          <button
            key={a}
            className="btn btn-amber text-xs"
            onClick={async () => {
              setError("");
              const { ok, data } = await postJson(`/api/mod/posts/${postId}`, { action: a });
              if (!ok) return setError(data.error ?? "失败");
              router.refresh();
            }}
          >
            [{LABEL[a]}]
          </button>
        ))}
      {error && (
        <span className="amber" role="alert">
          {error}
        </span>
      )}
    </span>
  );
}
