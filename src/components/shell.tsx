import Link from "next/link";
import { WorkspaceSwitcher } from "@/components/workspace-switcher";
import { currentWorkspace, listWorkspaces } from "@/lib/store";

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
          <WorkspaceSwitcher
            current={workspace.slug}
            workspaces={workspaces.map(({ slug, name }) => ({ slug, name }))}
          />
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
