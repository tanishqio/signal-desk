import Link from "next/link";
import { notFound } from "next/navigation";
import { saveMessage, saveNotes, saveStatus } from "@/app/actions";
import { HighlightedPost } from "@/components/quote";
import { getTarget } from "@/lib/store";
import { STATUSES } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TargetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const target = await getTarget(id);
  if (!target) notFound();

  return (
    <main className="page">
      <p className="kicker">
        <Link href="/desk">Desk</Link> · {target.city || "India"}
      </p>
      <h1>
        {target.company}
      </h1>
      <p className="lede">
        {target.jobTitle} · score {target.score}
        {target.jobUrl ? (
          <>
            {" · "}
            <a href={target.jobUrl} target="_blank" rel="noreferrer">
              Job post
            </a>
          </>
        ) : null}
      </p>

      <section className="split" style={{ marginTop: 24 }}>
        <article className="panel">
          <h2>Duty matches</h2>
          <p className="muted">{target.fitReason}</p>
          {target.dutyMatches.map((duty) => (
            <div className="duty" key={duty.text}>
              <span className={`pill ${duty.verdict}`}>{duty.verdict}</span>
              <div>
                <div>{duty.text}</div>
                <div className="muted">
                  {duty.capabilities.map((capability) => capability.name).join(", ") || duty.gaps.map((gap) => gap.name).join(", ") || "No capability on the sheet"}
                </div>
              </div>
            </div>
          ))}
        </article>
        <article className="panel">
          <h2>First message</h2>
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
