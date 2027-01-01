import { DEMO_ACCESS_KEY, accessKey } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default function ConnectPage() {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const mcp = `${site.replace(/\/$/, "")}/mcp`;
  const key = accessKey();
  const usingDemoKey = key === DEMO_ACCESS_KEY;

  return (
    <main className="page">
      <h1>Connect Claude</h1>
      <p className="lede">
        Claude custom connectors need a public HTTPS URL on port 443. On this computer the MCP path is ready. Until the
        site is hosted, Claude on the internet cannot reach localhost.
      </p>

      <section className="panel" style={{ marginTop: 24 }}>
        <h2>MCP URL</h2>
        <p>
          <code>{mcp}</code>
        </p>
        <p className="muted">Local path: <code>/mcp</code>. After deploy, use the HTTPS address of that path.</p>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Access key</h2>
        <p>
          Send the key as <code>Authorization: Bearer &lt;key&gt;</code> or as the <code>x-api-key</code> header.
        </p>
        {usingDemoKey ? (
          <p className="note">
            Local demo key: <code>{DEMO_ACCESS_KEY}</code>. This key only protects the sample desk. Change ACCESS_KEY
            before you host real data.
          </p>
        ) : (
          <p className="note">This site uses the ACCESS_KEY from the server environment. It is not printed here.</p>
        )}
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Steps in Claude</h2>
        <ol className="steps">
          <li>Open Claude → Connectors → Add custom connector.</li>
          <li>Paste the MCP URL.</li>
          <li>
            Add the access key. If the dialog offers API key, send it as Authorization with the value{" "}
            <code>Bearer {usingDemoKey ? DEMO_ACCESS_KEY : "&lt;your ACCESS_KEY&gt;"}</code>. If it only offers request
            headers, add header <code>authorization</code> with that same Bearer value, or <code>x-api-key</code> with the
            key alone.
          </li>
          <li>Turn the connector on.</li>
          <li>
            Ask Claude: “Read the Volopay workspace, score this job post, and save the target on Signal Desk.” Then open
            the desk and edit the message.
          </li>
        </ol>
      </section>
    </main>
  );
}
