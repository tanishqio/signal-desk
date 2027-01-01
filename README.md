# Signal Desk

Claude writes the target list. Signal Desk keeps it, and a person edits the first message.

A founder connects Claude to Signal Desk. Claude reads the company's offer and public job posts, then saves a ranked target list with evidence quotes and first messages. A person opens the live desk, edits the message, and tracks status. The list stays after the chat ends.

> Independent project by Tanishq Bhakar. The Volopay workspace is an independent demo, not made by Volopay. Sample company names are fictional.

## Why this exists if Claude can already write

Claude can draft a message in a chat. The chat ends, and the list goes with it. Signal Desk is the desk: ranked companies, the quote from the job post, Yes / Partly / No duty matches, a draft a person can edit, and a status. Nothing in this app calls a model. Claude does the reading from outside, through MCP. The app uses deterministic rules only.

## What is on the desk

| Page | What is there |
|---|---|
| `/` | The split: Claude writes, Signal Desk keeps |
| `/desk` | Ranked targets, score, evidence quote, job link, status |
| `/desk/...` | Duty matches, editable first message, status, notes, highlighted quote |
| `/offer` | The current offer and capability sheet |
| `/workspaces` | Volopay demo, KiteLedger sample, and a way to create a workspace |
| `/connect` | MCP URL and Claude connector steps |
| `/mcp` | Remote MCP endpoint |

The default workspace is a **Volopay demo**. Volopay sells spend management in India: corporate cards, accounts payable, procurement, expense claims, vendor payouts. Public site: https://www.volopay.com/in/. The capability sheet uses only public product facts. It does not invent customer counts, revenue, or accuracy numbers.

**KiteLedger** is a second sample workspace, clearly marked as sample, so the desk is not Volopay-only.

## Run locally

You need Node 22 or newer.

```bash
cd D:\signal-desk
npm install
npm test
npm run dev
```

Open http://localhost:3000. If port 3000 is taken:

```bash
npx next dev --port 3456
```

On this laptop the running desk is at http://localhost:3456.

On this computer there is nothing else to set up. Data is kept in `.data/` with Postgres inside the app (PGlite). A hosted site should set `DATABASE_URL` to a real Postgres database.

| Command | What it does |
|---|---|
| `npm test` | Runs the matcher, labelled set, and MCP tests |
| `npm run score` | Prints keep/drop for the labelled fixture |
| `npm run build` | Production build |

## Test login

The sample desk is open in the browser. The MCP connector uses an access key.

Local demo key: `signal-desk-demo-key`

This key only protects the sample desk. Set `ACCESS_KEY` to a new value of 16 characters or more before you host real data. Do not commit `.env`.

## Connect Claude

Claude custom connectors need a public **HTTPS** URL on port 443. `http://localhost:3000/mcp` works for local checks. Claude on the internet cannot reach localhost.

1. Claude → Connectors → Add custom connector
2. Paste the MCP URL: `https://forms-contain-housing-enhanced.trycloudflare.com/mcp` while the tunnel is up, or `https://your-site.example/mcp` after a permanent deploy
3. Add the access key:
   - If the dialog offers **API key**, send it as **Authorization** with the value `Bearer signal-desk-demo-key` (or your `ACCESS_KEY`)
   - If it offers **Request headers**, add `authorization` with that same Bearer value, or `x-api-key` with the key alone
4. Turn the connector on
5. Ask Claude to read the workspace, score a job post, and save the target. Then open `/desk` and edit the message

Tools: `get_workspace`, `save_offer`, `add_target`, `list_targets`, `update_message`, `set_status`, `score_post`.

`add_target` is rejected if the evidence quote is not in the saved job-post text, if a Yes match quotes a duty that is not in the post, or if the same company and job link are already on the desk.

## Sample data

- Volopay offer and capability sheet: public pages on volopay.com/in, read on 1 January 2027
- Job posts and company names on the desk (Saffron Kitchens, Narmada Logistics, Lotus Clinics, and the labelled fixture): made up
- KiteLedger: made-up sample product

## Measured test result

`npm test` on 1 January 2027: **22 tests passed**.

The labelled fixture has 8 sample job posts with keep/drop marks. The matcher agreed with **8 of 8 (100%)** on that set. That number is only for this small fixture. It is not a field study, and it is not Hire Pazy's 77%.

## Live URL

While this laptop is running the app and the Cloudflare tunnel:

- Desk: https://forms-contain-housing-enhanced.trycloudflare.com
- MCP: https://forms-contain-housing-enhanced.trycloudflare.com/mcp

A normal browser visit opens Signal Desk. There is no warning page. This is a Cloudflare quick tunnel from this laptop, not a permanent Vercel host. If the laptop sleeps, or the app or tunnel stops, the live URL goes down.

Code: https://github.com/tanishqio/signal-desk

Vercel CLI is not installed here, so a permanent host was not created. To put it on Vercel later:

1. Create a Postgres database and copy its URL
2. Deploy the `D:\signal-desk` app to Vercel
3. Set `DATABASE_URL`, `ACCESS_KEY` (16+ characters), and `NEXT_PUBLIC_SITE_URL` to the HTTPS site URL
4. Open `https://your-site.example/connect` and use `https://your-site.example/mcp` as the Claude connector URL

## Author

Tanishq Bhakar
