import { createWorkspaceAction, switchWorkspace } from "@/app/actions";
import { currentWorkspace, listWorkspaces } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function WorkspacesPage() {
  const [current, workspaces] = await Promise.all([currentWorkspace(), listWorkspaces()]);
  return (
    <main className="page">
      <h1 className="page-title">Workspaces</h1>
      <p className="lede">Each company keeps its own offer, capability sheet and targets. The Volopay desk is the default demo.</p>

      <div className="stack" style={{ marginTop: 24 }}>
        {workspaces.map((workspace, index) => (
          <article className={`tile ${index === 0 ? "tile-blue" : workspace.kind === "sample" ? "tile-cream" : ""}`} key={workspace.id}>
            <p className="kicker">{workspace.kind}</p>
            <h2>{workspace.name}</h2>
            <p>{workspace.offer.oneLiner}</p>
            {workspace.kind === "demo" ? <p className="note">Independent demo. Not made by Volopay.</p> : null}
            {workspace.kind === "sample" ? <p className="note">Made-up sample company, so you can see this is not Volopay-only.</p> : null}
            {workspace.slug === current.slug ? (
              <p>
                <span className="pill replied">open now</span>
              </p>
            ) : (
              <form action={switchWorkspace}>
                <input type="hidden" name="slug" value={workspace.slug} />
                <button className="main" type="submit">
                  Open this workspace
                </button>
              </form>
            )}
          </article>
        ))}
      </div>

      <section className="panel" style={{ marginTop: 24 }}>
        <h2>Create a workspace</h2>
        <p className="muted">A new workspace starts with a simple capability sheet. Claude can refine the offer with save_offer.</p>
        <form action={createWorkspaceAction} className="form-grid">
          <label className="field">
            Workspace name
            <input name="name" required placeholder="Acme Finance" />
          </label>
          <label className="field">
            Company
            <input name="company" placeholder="Acme" />
          </label>
          <label className="field">
            One line
            <input name="oneLiner" placeholder="What the company sells" />
          </label>
          <label className="field">
            What it sells
            <textarea name="sells" placeholder="Public product facts only." />
          </label>
          <label className="field">
            Public site
            <input name="site" placeholder="https://" />
          </label>
          <button className="main" type="submit">
            Create workspace
          </button>
        </form>
      </section>
    </main>
  );
}
