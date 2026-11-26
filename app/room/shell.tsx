import Link from "next/link";
import { signOut } from "../login/actions";
import "./room.css";
import "./interiors.css";
const paths: Record<string, string> = {
  home: "M2 11 12 3l10 8 M5 10v11h5v-7h4v7h5V10",
  tasks: "M5 4h14v17H5z M9 2v4m6-4v4 M8 13l3 3 5-6",
  shop: "M3 10l2-7h14l2 7q-2 4-5 1-4 3-7 0-4 3-6-1z M5 13v8h14v-8",
  dress: "M8 3l-6 4 3 5 3-2v11h8V10l3 2 3-5-6-4q-4 5-8 0z",
  badges:
    "M7 3h10v6a5 5 0 0 1-10 0z M7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 2v5m-5 2h10",
  mail: "M2 5h20v15H2z M3 6l9 7 9-7",
  cash: "M3 9h18v4H3z M5 13v8h14v-8 M12 9v12 M12 9C0 8 8-3 12 9c4-12 12-1 0 0z",
};
const links = [
  ["home", "首页", "⌂", "/room"],
  ["tasks", "任务", "☑", "/room?tab=tasks"],
  ["shop", "商店", "♧", "/room?tab=shop"],
  ["dress", "换装", "♧", "/room/collection?tab=dress"],
  ["badges", "成就", "☆", "/room/collection?tab=badges"],
  ["mail", "邮箱", "✉", "/room/collection?tab=mail"],
  ["cash", "兑现", "◇", "/room/collection?tab=cash"],
];
export function Shell({
  tab,
  balance,
  children,
}: {
  tab: string;
  balance: number;
  children: React.ReactNode;
}) {
  return (
    <main className="eric-shell">
      <aside className="eric-rail">
        <Link className="eric-logo" href="/room">
          eric<sup>♡</sup>
        </Link>
        <nav aria-label="游戏导航">
          {links.map(([id, name, , url]) => (
            <Link
              key={id}
              href={url}
              aria-current={tab === id ? "page" : undefined}
            >
              <svg
                aria-hidden="true"
                width="25"
                height="25"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                <path d={paths[id]} />
              </svg>
              {name}
            </Link>
          ))}
        </nav>
        <form action={signOut}>
          <button>退出登录</button>
        </form>
      </aside>
      <div
        className={
          "eric-content " + (tab === "home" ? "is-home" : "inner-page")
        }
      >
        <div className="eric-money" aria-label={"余额 " + balance + " 金币"}>
          <i aria-hidden>★</i>
          {balance.toLocaleString("en-CA")}
        </div>
        {children}
      </div>
    </main>
  );
}
