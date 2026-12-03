import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import Panel from "@/components/Panel";
import { safeNext } from "@/lib/format";

export default function RegisterPage({ searchParams }: { searchParams: { next?: string } }) {
  const next = safeNext(searchParams.next);
  return (
    <div className="mx-auto w-full max-w-xl">
      <Panel title="REGISTER 注册" level={1} id="register">
        <p className="t-hint mb-4">用户名 3–20 位（字母、数字、下划线），密码至少 8 位。</p>
        <AuthForm mode="register" next={next} />
        <p className="t-hint mt-4">
          已有账号？<Link href={`/login?next=${encodeURIComponent(next)}`}>[登录]</Link>
        </p>
      </Panel>
    </div>
  );
}
