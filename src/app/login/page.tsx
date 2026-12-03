import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import { safeNext } from "@/lib/format";

export default function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  const next = safeNext(searchParams.next);
  return (
    <div className="space-y-4">
      <h1 className="amber">== LOGIN ==</h1>
      <p className="dim text-sm">演示账号：admin / alice / bob，密码 demo1234</p>
      <AuthForm mode="login" next={next} />
      <p className="text-sm">没有账号？<Link href={`/register?next=${encodeURIComponent(next)}`}>[注册]</Link></p>
    </div>
  );
}
