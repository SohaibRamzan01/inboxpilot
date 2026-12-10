# InboxPilot

**Your support inbox, sorted before you open it.**

InboxPilot turns a batch of emails into a prioritised inbox with categories, urgency reasons, summaries, extracted facts, suggested routes, and friendly reply drafts. Built for e-commerce shops, agencies, and teams sharing a support or sales inbox.

[Live demo](https://inboxpilot-sohaib.vercel.app) · [Source](https://github.com/SohaibRamzan01/inboxpilot)

## Try it

Choose **Monday morning inbox** (10 emails) or **After a sale weekend** (8 emails), then click **Triage inbox**. All people, businesses, and emails in these samples are fictional. Included outputs are hand-written, plausible placeholders, explicitly marked `"recorded": "placeholder"`. They are not real AI results or performance measurements. Sample playback stays local and never calls the API.

Use **Your own** to paste a subject and an email body of up to 4,000 characters. Live mode requires a server-side Gemini key. Without one, the samples remain fully usable.

The workspace offers category filters, an urgency-sort toggle, email reading, fact extraction, sentiment, and draft copying. On desktop, focus the inbox and use **J / K** to move, **Enter** to open, and **E** to mark done. Completion is local and undoable. On phones, tapping an email opens a full-height sheet with Message and AI analysis tabs.

Any time-saving figure is an estimate using **2.5 minutes per email by hand**; AI time varies. No mailbox is connected, no email is sent or moved, and no Slack message is posted by this demo.

## How it works

1. `POST /api/run` accepts `{ emails: [{ from, subject, body }] }` with 1–10 emails. Optional fields: `id`, `fromEmail`, `received`.
2. The shared `handleRun` checks key availability, a process-local rate limit, a 64 KB UTF-8 body cap, and the Zod input schema.
3. A single Gemini call analyses the entire batch. Prompts treat email contents as untrusted data and prohibit invented facts or completed actions.
4. Zod checks category, integer urgency (1–5), sentiment, all four nullable fact fields, reply signature, and unique source indexes. Incomplete or malformed batches fail safely.
5. Plain TypeScript assigns routes, sorts stably by urgency, and computes counts.

| Category | Route |
| --- | --- |
| Sales | `#sales` |
| Support, urgency 1–3 | `#support` |
| Support, urgency 4–5 | `#support-urgent` |
| Billing | `billing@` |
| Partnership | `founder` |
| Spam | `archive`, no reply |

A production integration could receive mail from Gmail/Outlook through a webhook or n8n, save drafts to the mailbox, and post triage to Slack. Those integrations are described in the interface; they are not enabled here.

## Stack

Next.js 15 App Router, React 19, TypeScript, Tailwind CSS 4, shadcn/ui with Radix, Motion, Lucide, Zod 4, Google GenAI SDK, and Vitest. Plus Jakarta Sans Variable and JetBrains Mono Variable ship locally through Fontsource. No font downloads or AI calls happen during build.

## Run locally

Use Node.js 20.19+ or 22.12+ with the supplied dependencies.

1. Copy `.env.example` to `.env.local`.
2. Set `GEMINI_API_KEY` to enable live runs. Optionally set `GEMINI_MODEL`.
3. Run `npm run dev`, then open [localhost:3000](http://localhost:3000).

```sh
npm run build
npm run lint
npm test
npm run typecheck
```

The favicon is `public/favicon.svg`, referenced through layout metadata. Do not add Next metadata-convention files such as `app/icon.*`: this project's apostrophe-containing path triggers a known loader issue.

## Record real sample results

With a local server running and a valid Gemini key:

```sh
npm run record -- inbox
```

The recorder reads `data/samples/inbox.json`, sends each sample's `input` to the local route, and replaces `data/recorded/inbox.json` only after every request succeeds. Results are keyed by sample ID with the exact shared RunResult shape: `mode`, `model`, `steps`, `output`, `totalMs`. Successful real recordings omit the placeholder marker; the UI then labels them recorded runs. Sample playback lasts 2.5–6 seconds, with no artificial delay under reduced motion.

The live language model cannot be verified offline. Automated route tests mock `generateJson`; real recordings should be reviewed for factual accuracy before publishing.

## Project structure

- `app/api/run/route.ts`: one batch AI call through the shared handler.
- `lib/triage/`: schemas, prompts, deterministic routing, sorting, counts, and pipeline labels.
- `components/triage/`: inbox workspace, signature animation, reading pane, and AI panel.
- `components/brand/Logo.tsx`: original geometric mark and wordmark.
- `lib/lab/` and `components/lab/`: reused API, timer, replay, state hook, and shared interface pieces.
- `data/samples/inbox.json` and `data/recorded/inbox.json`: fictional inboxes and local results.
- `tests/`: routing, sorting, counts, schema, mocked route, and shared infrastructure tests.

## Data and deployment

The app does not persist or log submitted email contents. Live submissions go to Google Gemini; review your provider's data terms before sending sensitive information. The recording command deliberately writes results from the fictional samples.

Rate limits default to 8 requests per minute and 60 per day, per process. Multi-instance deployments need a shared store. The hosting proxy must overwrite client-supplied `x-forwarded-for`. Set the server environment key in your hosting platform; it is never exposed to the browser.

## Built by Sohaib Ramzan — I build this kind of automation for businesses

[Portfolio](https://muhammadsohaib.vercel.app) · [Discuss your workflow](https://muhammadsohaib.vercel.app/?project=inboxpilot#contact) · [Hire on Upwork](https://www.upwork.com/freelancers/sohaibramzan)

MIT © 2026 Muhammad Sohaib Ramzan
