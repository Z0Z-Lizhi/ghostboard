"use client";
import { useRouter } from "next/navigation";
import { postJson } from "./api";

export default function ResolveButton({ reportId }: { reportId: number }) {
  const router = useRouter();
  return (
    <button
      className="btn text-xs"
      onClick={async () => {
        await postJson(`/api/mod/reports/${reportId}`, {});
        router.refresh();
      }}
    >
      [驳回/已处理]
    </button>
  );
}
