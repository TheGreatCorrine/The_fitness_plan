import { configured } from "../../lib/supabase/server";
import { signIn } from "./actions";
import "./login.css";
export const dynamic = "force-dynamic";
const messages: Record<string, string> = {
  credentials: "邮箱或密码不匹配，请检查后再试。",
  confirmation: "邮箱还未验证，请先完成邮箱验证。",
  access: "登录后未能读取游戏角色，请联系管理员检查账号绑定。",
  rate: "尝试次数较多，请稍后再试。",
  login: "暂时无法登录，请稍后重试。",
};
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <main className="welcome-room">
      <div className="welcome-scene" aria-hidden="true">
        <img src="/art/eric.webp" alt="" />
      </div>
      <section className="welcome-letter">
        <div className="welcome-sign">
          eric <span>♡</span>
        </div>
        <p className="welcome-season">S1 · 白手起家</p>
        <h1>小张养成计划</h1>
        {configured() ? (
          <form action={signIn}>
            <label>
              邮箱
              <input
                name="email"
                type="email"
                autoComplete="username"
                required
              />
            </label>
            <label>
              密码
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            {error && <p role="alert">{messages[error] ?? messages.login}</p>}
            <button>
              进入小屋 <span aria-hidden="true">→</span>
            </button>
          </form>
        ) : (
          <p role="alert">登录服务尚未配置，请联系管理员。</p>
        )}
      </section>
    </main>
  );
}
