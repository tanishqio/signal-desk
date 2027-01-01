import Link from "next/link";
import { notFound } from "next/navigation";
import { saveMessage, saveNotes, saveStatus } from "@/app/actions";
import { DutyBlocks, Ring, ScoreBar, VerdictMark, countsOf } from "@/components/charts";
import { HighlightedPost } from "@/components/quote";
import { getTarget } from "@/lib/store";
import { STATUSES } from "@/lib/types";

export const dynamic = "force-dynamic";

const SAVED: Record<string, string> = {
  message: "Message saved.",
  status: "Status updated.",
  notes: "Notes saved.",
};

export default async function TargetPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const target = await getTarget(id);
  if (!target) notFound();
  const counts = countsOf(target.dutyMatches);

  return (
    <main className="page">
      <p className="kicker">
        <Link href="/desk">Desk</Link> · {target.city || "India"}
      </p>
      <h1 className="page-title">{target.company}</h1>
      <p className="lede">
        {target.jobTitle}
        {target.jobUrl ? (
          <>
            {" · "}
            <a href={target.jobUrl} target="_blank" rel="noreferrer">
              Job post
            </a>
          </>
        ) : null}
      </p>
      {saved && SAVED[saved] ? <p className="ok">{SAVED[saved]}</p> : null}

      <section className="summary">
        <div className="tile" style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <Ring value={target.score} size={112} />
          <div>
            <div className="big">
              <strong>{target.score}</strong>
              <span>match score</span>
            </div>
            <ScoreBar score={target.score} />
          </div>
        </div>
        <div className="tile tile-coral">
          <div className="big">
            <strong>{counts.yes}</strong>
            <span>Yes · {counts.partly} Partly · {counts.no} No</span>
          </div>
        </div>
        <div className="tile tile-lime">
          <div className="big">
            <strong>{target.status}</strong>
            <span>current status</span>
          </div>
        </div>
      </section>

      <section className="split">
        <article className="panel">
          <h2>Duty matches</h2>
          <p className="muted">{target.fitReason}</p>
          <DutyBlocks duties={target.dutyMatches} />
          <p className="legend">
            <span>
              <i className="yes" />
              Yes
            </span>
            <span>
              <i className="partly" />
              Partly
            </span>
            <span>
              <i className="no" />
              No
            </span>
          </p>
          {target.dutyMatches.length === 0 ? <p className="muted">No duties were scored for this post.</p> : null}
          {target.dutyMatches.map((duty) => (
            <div className="duty" key={duty.text}>
              <VerdictMark verdict={duty.verdict} />
              <div>
                <div>{duty.text}</div>
                <div className="muted">
                  {duty.capabilities.map((capability) => capability.name).join(", ") ||
                    duty.gaps.map((gap) => gap.name).join(", ") ||
                    "No capability on the sheet"}
                </div>
              </div>
            </div>
          ))}
        </article>
        <article className="panel">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h2>First message</h2>
            <span className={`pill ${target.status}`}>{target.status}</span>
          </div>
          <p className="muted">Edit it here. Claude can draft it. A person decides what goes out. Never say the company should not hire.</p>
          <form action={saveMessage} className="form-grid">
            <input type="hidden" name="id" value={target.id} />
            <label className="field">
              Draft
              <textarea name="draftMessage" defaultValue={target.draftMessage} />
            </label>
            <button className="main" type="submit">
              Save message
            </button>
          </form>
          <form action={saveStatus} className="form-grid" style={{ marginTop: 16 }}>
            <input type="hidden" name="id" value={target.id} />
            <label className="field">
              Status
              <select name="status" defaultValue={target.status}>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit">Update status</button>
          </form>
          <form action={saveNotes} className="form-grid" style={{ marginTop: 16 }}>
            <input type="hidden" name="id" value={target.id} />
            <label className="field">
              Notes
              <textarea name="notes" defaultValue={target.notes} style={{ minHeight: 90 }} />
            </label>
            <button type="submit">Save notes</button>
          </form>
        </article>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Evidence in the post</h2>
        <HighlightedPost post={target.jobPost} quote={target.evidenceQuote} />
      </section>
    </main>
  );
}
