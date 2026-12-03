"use client";
import { useRouter } from "next/navigation";
import { postJson } from "./api";

export default function LogoutButton() {
  const router = useRouter();
  return (
    <button
      className="btn"
      onClick={async () => {
        await postJson("/api/auth/logout", {});
        router.push("/");
        router.refresh();
      }}
    >
      [登出]
    </button>
  );
}
