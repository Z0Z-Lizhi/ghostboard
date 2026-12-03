import PasswordForm from "@/components/PasswordForm";
import { safeNext } from "@/lib/format";
import { requireUserPage } from "@/lib/session";

export const dynamic = "force-dynamic";

export default function PasswordPage({ searchParams }: { searchParams: { next?: string } }) {
  requireUserPage("/account/password");
  return (
    <div className="space-y-4">
      <h1 className="amber">== 修改密码 ==</h1>
      <PasswordForm next={safeNext(searchParams.next)} />
    </div>
  );
}
