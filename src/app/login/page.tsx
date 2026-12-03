import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import Panel from "@/components/Panel";
import { safeNext } from "@/lib/format";

export default function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  const next = safeNext(searchParams.next);
  return (
    <div className="mx-auto w-full max-w-xl">
      <Panel title="LOGIN 登录" level={1} id="login">
        <p className="t-hint mb-4">
          演示账号：<span className="text-term-fg">admin / alice / bob</span>，密码{" "}
          <span className="text-term-fg">demo1234</span>
        </p>
        <AuthForm mode="login" next={next} />
        <p className="t-hint mt-4">
          没有账号？<Link href={`/register?next=${encodeURIComponent(next)}`}>[注册]</Link>
        </p>
      </Panel>
    </div>
  );
}
