import Link from "next/link";
import { ScoreBar } from "@/components/charts";
import { currentWorkspace, listTargets } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function DeskPage() {
  const workspace = await currentWorkspace();
  const targets = await listTargets();
  const average = targets.length ? Math.round(targets.reduce((sum, item) => sum + item.score, 0) / targets.length) : 0;
  const sent = targets.filter((item) => item.status === "sent" || item.status === "replied").length;

  return (
    <main className="page">
      <p className="kicker">{workspace.name}</p>
      <h1 className="page-title">Desk</h1>
      <p className="lede">Ranked targets for {workspace.offer.company}. Best score first. Open one to edit the first message.</p>

      <section className="summary">
        <div className="tile tile-blue">
          <div className="big">
            <strong>{targets.length}</strong>
            <span>companies on the desk</span>
          </div>
        </div>
        <div className="tile tile-lime">
          <div className="big">
            <strong>{average}%</strong>
            <span>average match</span>
          </div>
        </div>
        <div className="tile tile-mint">
          <div className="big">
            <strong>{sent}</strong>
            <span>sent or replied</span>
          </div>
        </div>
      </section>

      {targets.length === 0 ? (
        <div className="empty">
          <h2>No targets yet</h2>
          <p className="muted">Ask Claude to score a job post and save it here. The list will stay after the chat ends.</p>
          <Link className="main-button" href="/connect">
            Connect Claude
          </Link>
        </div>
      ) : (
        <ol className="leads">
          {targets.map((target, index) => (
            <li key={target.id}>
              <Link href={`/desk/${target.id}`} className="target">
                <div className="place">{index + 1}</div>
                <div className="lead-name">
                  <strong>
                    {target.company} · {target.jobTitle}
                  </strong>
                  <span>
                    {target.city || "India"}
                    {target.jobUrl ? ` · ${target.jobUrl.replace(/^https?:\/\//, "")}` : ""}
                  </span>
                  <small>“{target.evidenceQuote}”</small>
                </div>
                <div className="lead-score">
                  <strong>{target.score}</strong>
                  <ScoreBar score={target.score} />
                  <small>match</small>
                </div>
                <span className={`pill ${target.status}`}>{target.status}</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
