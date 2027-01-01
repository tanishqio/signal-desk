import Link from "next/link";
import { currentWorkspace, listTargets } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function DeskPage() {
  const workspace = await currentWorkspace();
  const targets = await listTargets();
  return (
    <main className="page">
      <p className="kicker">{workspace.name}</p>
      <h1>Desk</h1>
      <p className="lede">Ranked targets for {workspace.offer.company}. Best score first. Open one to edit the first message.</p>

      {targets.length === 0 ? (
        <div className="empty" style={{ marginTop: 24 }}>
          <h2>No targets yet</h2>
          <p>Ask Claude to score a job post and save it here. The list will stay after the chat ends.</p>
          <Link className="main-button" href="/connect">
            Connect Claude
          </Link>
        </div>
      ) : (
        <div className="stack" style={{ marginTop: 24 }}>
          {targets.map((target) => (
            <Link key={target.id} href={`/desk/${target.id}`} className="target">
              <div className="score">{target.score}</div>
              <div>
                <strong>
                  {target.company} · {target.jobTitle}
                </strong>
                <div className="muted">
                  {target.city || "India"}
                  {target.jobUrl ? (
                    <>
                      {" · "}
                      <span>{target.jobUrl.replace(/^https?:\/\//, "")}</span>
                    </>
                  ) : null}
                </div>
                <p className="quote">“{target.evidenceQuote}”</p>
              </div>
              <span className={`pill ${target.status}`}>{target.status}</span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
