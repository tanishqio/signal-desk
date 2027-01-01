import { headers } from "next/headers";
import { DEMO_ACCESS_KEY, accessKey } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ConnectPage() {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") || headerList.get("host") || "localhost:3456";
  const proto = headerList.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  const requestMcp = `${proto}://${host}/mcp`;
  const publicSite = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const mcp = publicSite ? `${publicSite}/mcp` : requestMcp;
  const key = accessKey();
  const usingDemoKey = key === DEMO_ACCESS_KEY;
  const local = host.includes("localhost");

  return (
    <main className="page">
      <h1 className="page-title">Connect Claude</h1>
      <p className="lede">
        Claude custom connectors need a public HTTPS URL on port 443. This desk is reachable on the public link below.
        A person still opens the desk afterwards to edit the message.
      </p>

      <section className="tile tile-lime" style={{ marginTop: 24 }}>
        <p className="kicker" style={{ color: "var(--ink)" }}>
          MCP URL
        </p>
        <h2 className="connect-url">
          <code style={{ background: "transparent", color: "inherit", padding: 0 }}>{mcp}</code>
        </h2>
        <p>Paste this URL into Claude as a custom connector.</p>
        {local && publicSite ? <p>You are viewing the desk on localhost. Claude needs the public HTTPS URL above.</p> : null}
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Access key</h2>
        <p className="muted">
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
