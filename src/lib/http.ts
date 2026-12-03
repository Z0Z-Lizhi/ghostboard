import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "./auth";

/** CSRF defence: state-changing requests must come from the same origin. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

/** Wrap a write handler: origin check, JSON parsing and error mapping. */
export async function handle(req: Request, fn: (body: unknown) => Promise<Response> | Response): Promise<Response> {
  if (!sameOrigin(req)) return json({ error: "跨站请求被拒绝" }, 403);
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "请求体不是有效的 JSON" }, 400);
  }
  try {
    return await fn(body);
  } catch (e) {
    if (e instanceof ZodError) return json({ error: e.issues[0]?.message ?? "输入无效" }, 400);
    if (e instanceof AppError) return json({ error: e.message }, e.status);
    console.error(e);
    return json({ error: "服务器错误" }, 500);
  }
}
