import Link from "next/link";
import { Scene } from "../rewards/scene";
import { randomUUID } from "node:crypto";
import { requireRole, client } from "../../lib/supabase/server";
import { Shell } from "./shell";
import { WindowLight } from "./window";
import { items } from "../../lib/rules";
import { purchase, submit } from "../economy/actions";
import { Ledger } from "../economy/history";
export const dynamic = "force-dynamic";
const states: Record<string, string> = {
  submitted: "待审核",
  approved: "已通过",
  rejected: "已驳回",
};
export default async function Room({
  searchParams,
}: {
  searchParams: Promise<{
    message?: string;
    tab?: string;
    task?: string;
    category?: string;
  }>;
}) {
  const p = await requireRole("player"),
    db = await client();
  const [wallet, inventory, catalog, history, outfits] = await Promise.all([
    db
      .from("wallets")
      .select("available,frozen")
      .eq("player_id", p.id)
      .single(),
    db.from("inventory").select("item_id"),
    db.from("items").select("id,name,price,requires_item"),
    db
      .from("checkins")
      .select(
        "id,activity_date,status,reward_snapshot,review_note,task_rule_versions!inner(tasks!inner(name))",
      )
      .order("submitted_at", { ascending: false })
      .limit(30),
    db.from("outfits").select("item_id"),
  ]);
  if (
    wallet.error ||
    inventory.error ||
    catalog.error ||
    outfits.error ||
    history.error
  )
    throw new Error("暂时无法读取游戏记录");
  const owned = new Set(inventory.data.map((x) => x.item_id)),
    today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Toronto",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  const { message, tab = "home", task, category = "all" } = await searchParams;
  const worn = new Set(outfits.data.map((x) => String(x.item_id)));
  return (
    <Shell tab={tab} balance={wallet.data.available}>
      {message && (
        <p className="room-message" role="status">
          {message}
        </p>
      )}
      {tab !== "tasks" && tab !== "shop" && (
        <>
          <div className="room-stage">
            <WindowLight />
            {worn.size ? (
              <div className="dressed">
                <Scene owned={owned} worn={worn} />
              </div>
            ) : (
              <img className="eric-boy" src="/art/eric.webp" alt="小张" />
            )}
          </div>
          <footer className="task-strip">
            <strong>任务</strong>
            {[
              ["gym", "健身打卡", "健身房运动"],
              ["dinner", "健康饮食", "健康晚餐"],
              ["steps", "步行打卡", "每日八千步"],
            ].map(([key, label, name]) => {
              const done = history.data.some(
                (c) =>
                  c.activity_date === today &&
                  c.status !== "rejected" &&
                  (
                    c.task_rule_versions as unknown as {
                      tasks: { name: string };
                    }
                  ).tasks.name === name,
              );
              return (
                <Link key={key} href={"/room?tab=tasks&task=" + key}>
                  {done ? "☑" : "□"}　{label}
                </Link>
              );
            })}
          </footer>
        </>
      )}
      {tab === "tasks" && (
        <section className="game-sheet journal">
          <h1>任务</h1>
          <div className="journal-list">
            {[
              ["gym", "健身打卡", "运动满 30 分钟"],
              ["dinner", "健康饮食", "记录今天的健康晚餐"],
              ["steps", "步行打卡", "今天走满 8,000 步"],
            ].map(([key, name, goal]) => (
              <article className="journal-row" key={key}>
                <img src={"/art/interiors/" + key + ".webp"} alt="" />
                <div>
                  <h2>{name}</h2>
                  <p>{goal}</p>
                </div>
                <details open={task === key}>
                  <summary>上传打卡</summary>
                  <form action={submit}>
                    <input type="hidden" name="attempt" value={randomUUID()} />
                    <input type="hidden" name="task" value={key} />
                    <label>
                      活动日期（多伦多）
                      <input
                        required
                        type="date"
                        name="date"
                        defaultValue={today}
                        max={today}
                      />
                    </label>
                    <label>
                      照片 · JPG / PNG / WebP · ≤3 MiB
                      <input
                        required
                        type="file"
                        name="photo"
                        accept="image/jpeg,image/png,image/webp"
                      />
                    </label>
                    <label>
                      备注
                      <input name="note" maxLength={600} />
                    </label>
                    <button>提交给女友审核</button>
                  </form>
                </details>
              </article>
            ))}
          </div>
        </section>
      )}
      {tab === "shop" && (
        <section className="game-sheet boutique">
          <h1>商店</h1>
          <nav className="filter-pills">
            {[
              ["all", "全部"],
              ["wear", "衣饰"],
              ["gear", "装备"],
            ].map(([id, label]) => (
              <Link
                key={id}
                aria-current={category === id ? "page" : undefined}
                href={"/room?tab=shop&category=" + id}
              >
                {label}
              </Link>
            ))}
          </nav>
          <p>每件限购一次，永久保留。装备购买后不可退款。</p>
          <div className="boutique-grid">
            {items
              .filter((i) =>
                category === "wear"
                  ? !!i.layer
                  : category === "gear"
                    ? !i.layer
                    : true,
              )
              .map((info) => {
                const item = catalog.data.find((it) => it.id === info.id);
                if (!item) return null;
                const missing =
                  item.requires_item && !owned.has(item.requires_item);
                return (
                  <article key={item.id}>
                    <img
                      className="wares-art"
                      src={"/art/interiors/" + item.id + ".webp"}
                      alt=""
                    />
                    <div>
                      <strong>{item.name}</strong>
                      <small>{info.effect}</small>
                    </div>
                    <b className="price">
                      <i aria-label="金币">★</i> {item.price}
                    </b>
                    <form action={purchase}>
                      <input type="hidden" name="item" value={item.id} />
                      <button
                        disabled={
                          owned.has(item.id) ||
                          missing ||
                          wallet.data.available < item.price
                        }
                      >
                        {owned.has(item.id)
                          ? "已拥有"
                          : missing
                            ? "需基础哑铃"
                            : wallet.data.available < item.price
                              ? "余额不足"
                              : "购买"}
                      </button>
                    </form>
                  </article>
                );
              })}
          </div>
        </section>
      )}
      {tab === "tasks" && (
        <section className="panel">
          <h2>最近打卡</h2>
          {history.data.length ? (
            history.data.map((c) => (
              <p key={c.id}>
                {c.activity_date}　
                {
                  (
                    c.task_rule_versions as unknown as {
                      tasks: { name: string };
                    }
                  ).tasks.name
                }
                　{states[c.status]} · {c.reward_snapshot.coins} 金币
                {c.review_note && " · " + c.review_note}
              </p>
            ))
          ) : (
            <p>还没有打卡记录。</p>
          )}
        </section>
      )}
      {tab === "shop" && <Ledger />}
    </Shell>
  );
}
