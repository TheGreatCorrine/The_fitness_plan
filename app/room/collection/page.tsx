import { Shell } from "../shell";
import { RewardsLoadError } from "../../rewards/load-error";
import Link from "next/link";
import { randomUUID } from "node:crypto";
import { requireRole, client } from "../../../lib/supabase/server";
import { items } from "../../../lib/rules";
import { Scene } from "../../rewards/scene";
import { dress, letter, redeem } from "../../rewards/actions";
export const dynamic = "force-dynamic";
export default async function Collection({
  searchParams,
}: {
  searchParams: Promise<{
    message?: string;
    folder?: string;
    tab?: string;
    id?: string;
  }>;
}) {
  await requireRole("player");
  const db = await client(),
    q = await searchParams;
  const [
    inventory,
    outfits,
    badges,
    unlocks,
    mail,
    attachments,
    claims,
    requests,
    budget,
    wallet,
  ] = await Promise.all([
    db.from("inventory").select("item_id"),
    db.from("outfits").select("item_id"),
    db.from("achievements").select("id,name"),
    db.from("achievement_unlocks").select("achievement_id"),
    db
      .from("mail_messages")
      .select("id,title,body,read_at,starred,trashed_at,sent_at")
      .order("sent_at", { ascending: false }),
    db.from("mail_attachments").select("id,message_id,coins"),
    db.from("mail_claims").select("attachment_id"),
    db
      .from("redemption_requests")
      .select("id,coins,status")
      .order("requested_at", { ascending: false })
      .limit(40),
    db.from("reward_budget").select("*").single(),
    db.from("wallets").select("available,frozen").single(),
  ]);
  if (
    inventory.error ||
    outfits.error ||
    badges.error ||
    unlocks.error ||
    mail.error ||
    attachments.error ||
    claims.error ||
    requests.error ||
    budget.error ||
    wallet.error
  )
    return (
      <RewardsLoadError
        admin={false}
        errors={{
          inventory: inventory.error,
          outfits: outfits.error,
          badges: badges.error,
          unlocks: unlocks.error,
          mail: mail.error,
          attachments: attachments.error,
          claims: claims.error,
          requests: requests.error,
          reward_budget: budget.error,
          wallet: wallet.error,
        }}
      />
    );
  const owned = new Set(inventory.data.map((x) => String(x.item_id))),
    worn = new Set(outfits.data.map((x) => String(x.item_id))),
    folder = q.folder ?? "inbox";
  const letters = mail.data.filter((m) =>
    folder === "trash"
      ? m.trashed_at
      : !m.trashed_at && (folder !== "star" || m.starred),
  );
  return (
    <Shell tab={q.tab ?? "dress"} balance={wallet.data.available}>
      {q.message && <p role="status">{q.message}</p>}
      {(q.tab ?? "dress") === "dress" && (
        <section className="game-sheet">
          <h1>换装</h1>
          <div className="fitting-room">
            <div className="mirror">
              {worn.size ? (
                <Scene owned={owned} worn={worn} />
              ) : (
                <img
                  className="mirror-boy"
                  src="/art/eric.webp"
                  alt="小张穿着初始短裤"
                />
              )}
            </div>
            <div className="closet">
              <h2>我的衣柜</h2>
              <div className="hangers">
                {items
                  .filter((i) => i.layer)
                  .map((i) => (
                    <form key={i.id} action={dress}>
                      <img src={"/art/interiors/" + i.id + ".webp"} alt="" />
                      <strong>{i.name}</strong>
                      <input type="hidden" name="item" value={i.id} />
                      {owned.has(i.id) ? (
                        <button name="on" value={worn.has(i.id) ? "no" : "yes"}>
                          {worn.has(i.id) ? "脱下" : "穿上"}
                        </button>
                      ) : (
                        <Link href="/room?tab=shop&category=wear">去商店</Link>
                      )}
                    </form>
                  ))}
              </div>
            </div>
          </div>
        </section>
      )}
      {(q.tab ?? "dress") === "badges" && (
        <section className="game-sheet">
          <h1>成就</h1>
          <div className="album-layout">
            <div className="album-cover">
              <img src="/art/interiors/album.webp" alt="" />
              <h2>我的成就相册</h2>
              <p>
                已点亮 {unlocks.data.length} / {badges.data.length}
              </p>
            </div>
            <div className="album-pages">
              {badges.data.map((b) => (
                <div
                  key={b.id}
                  className={
                    "stamp " +
                    (unlocks.data.some((u) => u.achievement_id === b.id)
                      ? ""
                      : "locked")
                  }
                >
                  <img
                    className="iconart"
                    alt=""
                    src={
                      b.id === "pride" ? "/art/heart.webp" : "/art/medal.webp"
                    }
                  />
                  {b.name}
                  <small>
                    {unlocks.data.some((u) => u.achievement_id === b.id)
                      ? "已点亮"
                      : "待解锁"}
                  </small>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      {(q.tab ?? "dress") === "mail" && (
        <section className="game-sheet">
          <h1>邮箱</h1>
          <nav className="filter-pills">
            {[
              ["inbox", "收件箱"],
              ["star", "珍藏夹"],
              ["trash", "回收站"],
            ].map(([k, s]) => (
              <Link
                key={k}
                aria-current={k === folder ? "page" : undefined}
                href={"?tab=mail&folder=" + k}
              >
                {s}
              </Link>
            ))}
          </nav>
          <div className="post-desk">
            <div className="post-list">
              <img src="/art/interiors/mail.webp" alt="" />
              {letters.map((m) => (
                <Link
                  key={m.id}
                  href={"?tab=mail&folder=" + folder + "&id=" + m.id}
                  aria-current={
                    m.id === (q.id ?? letters[0]?.id) ? "page" : undefined
                  }
                >
                  {m.read_at ? "✉" : "♡"}　{m.title}
                </Link>
              ))}
            </div>
            {letters.length === 0 && (
              <p className="stationery">这里暂时没有信件。</p>
            )}
            {letters
              .filter(
                (m) =>
                  m.id ===
                  (letters.find((l) => l.id === q.id)?.id ?? letters[0]?.id),
              )
              .map((m) => {
                const a = attachments.data.find((x) => x.message_id === m.id),
                  claimed =
                    a && claims.data.some((x) => x.attachment_id === a.id);
                return (
                  <article className="stationery" key={m.id}>
                    <h3>
                      {m.read_at ? "✉" : "💌"} {m.title}
                    </h3>
                    <small>
                      {new Date(m.sent_at).toLocaleDateString("zh-CN", {
                        timeZone: "America/Toronto",
                      })}{" "}
                      · {m.read_at ? "已读" : "未读"}
                    </small>
                    <form action={letter}>
                      <input type="hidden" name="id" value={m.id} />
                      {m.read_at ? (
                        <p className="letter-body">{m.body}</p>
                      ) : (
                        <button name="action" value="read">
                          拆开来信
                        </button>
                      )}
                      {m.trashed_at ? (
                        <>
                          <button name="action" value="restore">
                            恢复
                          </button>
                          <details>
                            <summary>永久删除…</summary>
                            <button name="action" value="delete">
                              确认永久删除这封信
                            </button>
                          </details>
                        </>
                      ) : (
                        <>
                          <button
                            name="action"
                            value={m.starred ? "unstar" : "star"}
                          >
                            {m.starred ? "取消珍藏" : "珍藏"}
                          </button>
                          <button name="action" value="trash">
                            移入回收站
                          </button>
                          {a && m.read_at && (
                            <button
                              disabled={claimed}
                              name="action"
                              value="claim"
                            >
                              {claimed ? "已领取" : "领取 " + a.coins + " 金币"}
                            </button>
                          )}
                        </>
                      )}
                    </form>
                  </article>
                );
              })}
          </div>
        </section>
      )}
      {(q.tab ?? "dress") === "cash" && (
        <section className="game-sheet">
          <h1>兑现</h1>
          <div className="cash-layout">
            <div className="cash-ticket">
              <img src="/art/interiors/cash.webp" alt="" />
              <h2>10 金币 = CA$1</h2>
              <small>每自然月上限 CA$200</small>
              <progress max={2000} value={budget.data.monthly_coins} />
              <p>
                可用 {wallet.data.available} 金币 · 已冻结 {wallet.data.frozen}{" "}
                金币 · 本月剩余 CA${200 - budget.data.monthly_coins / 10}
              </p>
              <form action={redeem}>
                <input type="hidden" name="key" value={randomUUID()} />
                <label>
                  每 10 金币兑换 CA$1
                  <input
                    name="coins"
                    type="number"
                    required
                    step="10"
                    min="10"
                    max={Math.min(2000, wallet.data.available)}
                  />
                </label>
                <button disabled={wallet.data.available < 10}>
                  冻结金币并申请
                </button>
              </form>
            </div>
            <div className="cash-history">
              <h2>申请记录</h2>
              {requests.data.length === 0 && <p>还没有兑现申请。</p>}
              {requests.data.map((r) => (
                <p key={r.id}>
                  CA${r.coins / 10} ·{" "}
                  {r.status === "paid"
                    ? "已兑现"
                    : r.status === "rejected"
                      ? "已退回"
                      : "等待审核"}
                </p>
              ))}
            </div>
          </div>
        </section>
      )}
    </Shell>
  );
}
