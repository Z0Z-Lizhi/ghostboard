import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import { safeNext } from "@/lib/format";

export default function RegisterPage({ searchParams }: { searchParams: { next?: string } }) {
  const next = safeNext(searchParams.next);
  return (
    <div className="space-y-4">
      <h1 className="amber">== REGISTER ==</h1>
      <p className="dim text-sm">用户名 3–20 位（字母、数字、下划线），密码至少 8 位。</p>
      <AuthForm mode="register" next={next} />
      <p className="text-sm">已有账号？<Link href={`/login?next=${encodeURIComponent(next)}`}>[登录]</Link></p>
    </div>
  );
}
