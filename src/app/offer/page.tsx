import { saveOfferAction } from "@/app/actions";
import { VerdictMark } from "@/components/charts";
import { currentWorkspace } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function OfferPage() {
  const workspace = await currentWorkspace();
  const yes = workspace.sheet.capabilities.filter((item) => item.level === "yes").length;
  const partly = workspace.sheet.capabilities.filter((item) => item.level === "partly").length;

  return (
    <main className="page">
      <p className="kicker">{workspace.name}</p>
      <h1 className="page-title">Offer and capability sheet</h1>
      <p className="lede">{workspace.offer.sells}</p>

      <section className="summary">
        <div className="tile tile-blue">
          <div className="big">
            <strong>{workspace.sheet.capabilities.length}</strong>
            <span>capabilities on the sheet</span>
          </div>
        </div>
        <div className="tile tile-coral">
          <div className="big">
            <strong>{yes}</strong>
            <span>full Yes capabilities</span>
          </div>
        </div>
        <div className="tile tile-cream">
          <div className="big">
            <strong>{partly}</strong>
            <span>Partly, a person still checks</span>
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Offer</h2>
        <form action={saveOfferAction} className="form-grid">
          <label className="field">
            Company
            <input name="company" defaultValue={workspace.offer.company} />
          </label>
          <label className="field">
            One line
            <input name="oneLiner" defaultValue={workspace.offer.oneLiner} />
          </label>
          <label className="field">
            What it sells
            <textarea name="sells" defaultValue={workspace.offer.sells} />
          </label>
          <label className="field">
            Who it is for
            <textarea name="audience" defaultValue={workspace.offer.audience} style={{ minHeight: 80 }} />
          </label>
          <label className="field">
            Public site
            <input name="site" defaultValue={workspace.offer.site} />
          </label>
          <label className="field">
            Never say
            <input name="neverSay" defaultValue={workspace.offer.neverSay} />
          </label>
          <button className="main" type="submit">
            Save offer
          </button>
        </form>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Capabilities</h2>
        {workspace.sheet.capabilities.map((capability) => (
          <div className="duty" key={capability.id}>
            <VerdictMark verdict={capability.level} />
            <div>
              <strong>{capability.name}</strong>
              <div>{capability.says}</div>
              {capability.proofUrl ? (
                <div className="muted">
                  Proof: <a href={capability.proofUrl}>{capability.proofQuote}</a>
                </div>
              ) : null}
            </div>
          </div>
        ))}
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Stays with a person</h2>
        <ul>
          {workspace.sheet.gaps.map((gap) => (
            <li key={gap.id}>{gap.name}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}
