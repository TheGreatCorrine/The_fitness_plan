import { redirect } from "next/navigation";
import { client } from "../../lib/supabase/server";
import "../login/login.css";

async function setPassword(form: FormData) {
  "use server";
  const email = String(form.get("email") ?? "").trim();
  const token = String(form.get("token") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const type = form.get("kind") === "invite" ? "invite" : "recovery";
  if (password.length < 8 || password !== form.get("confirm")) redirect("/set-password?error=password");
  const db = await client();
  const verified = await db.auth.verifyOtp({ email, token, type });
  if (verified.error || !verified.data.user || verified.data.user.email?.toLowerCase() !== email.toLowerCase()) redirect("/set-password?error=code");
  const result = await db.auth.updateUser({ password });
  if (result.error) redirect("/set-password?error=update");
  redirect("/");
}

export default async function SetPassword({searchParams}:{searchParams:Promise<{error?:string}>}) {
  const {error}=await searchParams;
  return <main className="welcome-room"><div className="welcome-scene" aria-hidden="true"><img src="/art/eric.webp" alt=""/></div>
  <section className="welcome-letter"><div className="welcome-sign">eric ♡</div><h1>设置小屋密码</h1>
  <form action={setPassword}><label>邮件类型<select name="kind"><option value="recovery">重置密码邮件</option><option value="invite">首次邀请邮件</option></select></label>
  <label>游戏账号邮箱<input required type="email" name="email" autoComplete="email"/></label>
  <label>邮件中的验证码<input required name="token" inputMode="numeric" autoComplete="one-time-code"/></label>
  <label>新密码（至少 8 位）<input required minLength={8} name="password" type="password" autoComplete="new-password"/></label>
  <label>再输一次新密码<input required name="confirm" type="password" autoComplete="new-password"/></label>
  {error && <p role="alert">{error==="password"?"请确认两次输入一致，且至少 8 位。":error==="update"?"密码未保存，请获取新验证码并检查密码要求。":"验证码无效或已过期，请核对邮箱、邮件类型和最新验证码。"}</p>}
  <button>保存密码并进入小屋</button></form></section></main>;
}
