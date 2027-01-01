import Link from "next/link";
import { DutyBlocks, Ring, ScoreBar, countsOf } from "@/components/charts";
import { currentWorkspace, listTargets } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Home() {
  const workspace = await currentWorkspace();
  const targets = await listTargets();
  const preview = targets[0];
  const average = targets.length ? Math.round(targets.reduce((sum, item) => sum + item.score, 0) / targets.length) : 0;

  return (
    <main className="page">
      <section className="hero">
        <div>
          <p className="kicker">Claude writes. The desk keeps.</p>
          <h1>A target list that stays after the chat ends.</h1>
          <p className="lede">
            Connect Claude to Signal Desk. Claude reads the offer and public job posts, then saves a ranked list with
            evidence quotes and first messages. A person opens the desk, edits the message, and tracks status.
          </p>
          <div className="row" style={{ marginTop: 20 }}>
            <Link className="main-button" href="/desk">
              Open the desk
            </Link>
            <Link className="button" href="/connect">
              Connect Claude
            </Link>
          </div>
        </div>
        {preview ? (
          <Link href={`/desk/${preview.id}`} className="preview-card">
            <div className="preview-top">
              <div>
                <p className="kicker">{workspace.name}</p>
                <h2>{preview.company}</h2>
                <p className="muted">
                  {preview.jobTitle} · {preview.city || "India"}
                </p>
              </div>
              <Ring value={preview.score} />
            </div>
            <ScoreBar score={preview.score} />
            <DutyBlocks duties={preview.dutyMatches} />
            <p className="quote">“{preview.evidenceQuote}”</p>
          </Link>
        ) : (
          <aside className="panel">
            <p className="kicker">{workspace.name}</p>
            <h2>No targets yet</h2>
            <p className="muted">{workspace.offer.oneLiner}</p>
          </aside>
        )}
      </section>

      <section className="summary">
        <div className="tile tile-blue">
          <div className="big">
            <strong>{targets.length}</strong>
            <span>targets on this desk</span>
          </div>
        </div>
        <div className="tile tile-lime">
          <div className="big">
            <strong>{average}%</strong>
            <span>average match for {workspace.offer.company}</span>
          </div>
        </div>
        <div className="tile tile-coral">
          <div className="big">
            <strong>{preview ? countsOf(preview.dutyMatches).yes : 0}</strong>
            <span>Yes duties on the top target</span>
          </div>
        </div>
      </section>

      {workspace.kind === "demo" ? <p className="note">Independent Volopay demo. Public product facts only. Not made by Volopay.</p> : null}
      {workspace.kind === "sample" ? <p className="note">Sample company. Not a real product.</p> : null}

      <section className="split" style={{ marginTop: 16 }}>
        <article className="tile">
          <p className="kicker">Claude</p>
          <h2>Finds the signal</h2>
          <p className="muted">
            In the chat, Claude reads a job post, scores duties as Yes, Partly or No against the capability sheet, and
            saves the company with a quote from the post.
          </p>
        </article>
        <article className="tile">
          <p className="kicker">Signal Desk</p>
          <h2>Keeps the work</h2>
          <p className="muted">
            The list, the quote, the draft message and the status live here. A person edits the message. Nothing in this
            app calls a model.
          </p>
        </article>
      </section>
    </main>
  );
}
