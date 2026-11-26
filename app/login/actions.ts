"use server";
import { redirect } from "next/navigation";
import { configured, client, profile } from "../../lib/supabase/server";
export async function signIn(form: FormData) {
  if (!configured()) redirect("/login?error=config");
  const db = await client();
  const { error } = await db.auth.signInWithPassword({
    email: String(form.get("email") ?? "").trim(),
    password: String(form.get("password") ?? ""),
  });
  if (error) {
    const reasons: Record<string, string> = {
      invalid_credentials: "credentials",
      email_not_confirmed: "confirmation",
      over_request_rate_limit: "rate",
    };
    redirect("/login?error=" + (reasons[error.code ?? ""] ?? "login"));
  }
  const p = await profile();
  if (!p) {
    await db.auth.signOut({ scope: "local" });
    redirect("/login?error=access");
  }
  redirect(p.role === "admin" ? "/sponsor" : "/room");
}
export async function signOut() {
  const db = await client();
  const { error } = await db.auth.signOut({ scope: "local" });
  if (error) throw new Error("退出失败，请重试");
  redirect("/login");
}
