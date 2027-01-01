import Link from "next/link";
import { currentWorkspace, listWorkspaces } from "@/lib/store";
import { switchWorkspace } from "@/app/actions";

export async function Shell({ children }: { children: React.ReactNode }) {
  const [workspace, workspaces] = await Promise.all([currentWorkspace(), listWorkspaces()]);
  return (
    <>
      <header className="top">
        <div className="top-inner">
          <Link href="/" className="brand">
            Signal Desk
          </Link>
          <nav aria-label="Main">
            <Link href="/desk">Desk</Link>
            <Link href="/offer">Offer</Link>
            <Link href="/workspaces">Workspaces</Link>
            <Link href="/connect">Connect Claude</Link>
          </nav>
          <form action={switchWorkspace} className="switcher">
            <label htmlFor="workspace-switch">Workspace</label>
            <select id="workspace-switch" name="slug" defaultValue={workspace.slug}>
              {workspaces.map((item) => (
                <option key={item.id} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
            <button type="submit">Open</button>
          </form>
        </div>
      </header>
      {children}
      <footer className="foot">
        Independent project by Tanishq Bhakar. The Volopay workspace is a demo, not made by Volopay. Sample companies are
        fictional.
      </footer>
    </>
  );
}
