import PasswordForm from "@/components/PasswordForm";
import Panel from "@/components/Panel";
import { safeNext } from "@/lib/format";
import { requireUserPage } from "@/lib/session";

export const dynamic = "force-dynamic";

export default function PasswordPage({ searchParams }: { searchParams: { next?: string } }) {
  requireUserPage("/account/password");
  return (
    <div className="mx-auto w-full max-w-xl">
      <Panel title="修改密码 PASSWD" level={1} id="passwd">
        <PasswordForm next={safeNext(searchParams.next)} />
      </Panel>
    </div>
  );
}
