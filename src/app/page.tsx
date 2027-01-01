import Link from "next/link";
import { currentWorkspace, listTargets } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Home() {
  const workspace = await currentWorkspace();
  const targets = await listTargets();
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
        <aside className="panel">
          <p className="kicker">Current workspace</p>
          <h2>{workspace.name}</h2>
          <p>{workspace.offer.oneLiner}</p>
          <p className="muted">{targets.length} targets on this desk.</p>
          {workspace.kind === "demo" ? (
            <p className="note">Independent Volopay demo. Public product facts only. Not made by Volopay.</p>
          ) : null}
          {workspace.kind === "sample" ? <p className="note">Sample company. Not a real product.</p> : null}
        </aside>
      </section>

      <section className="split">
        <article className="card">
          <p className="kicker">Claude</p>
          <h2>Finds the signal</h2>
          <p>
            In the chat, Claude reads a job post, scores duties as Yes, Partly or No against the capability sheet, and
            saves the company with a quote from the post.
          </p>
        </article>
        <article className="card">
          <p className="kicker">Signal Desk</p>
          <h2>Keeps the work</h2>
          <p>
            The list, the quote, the draft message and the status live here. A person edits the message. Nothing in this
            app calls a model.
          </p>
        </article>
      </section>
    </main>
  );
}
