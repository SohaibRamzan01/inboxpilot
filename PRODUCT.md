# InboxPilot

## Platform

Web. Next.js 15.5 App Router, React 19, TypeScript and Tailwind CSS 4.

## Purpose

AI inbox triage for e-commerce shops, agencies, and shared support or sales teams. Visitors can explore two fictional Northwind Supply inboxes or paste one email for live analysis, inspect the pipeline, and contact Sohaib about a custom integration.

## Product behavior

Classify emails into sales, support, billing, partnership or spam; assign urgency and a reason; extract stated facts; draft a professional reply; and compute a destination with deterministic routing rules. Spam gets no reply. Samples run locally and show explicitly labelled illustrative placeholders. Live submissions use one server-side Gemini call for up to ten emails with strict validation. No submitted input is persisted or logged by this application.

The desktop workspace has inbox, reading and AI panes. Mobile uses a full-height reading sheet with tabs. Keyboard navigation, urgency sorting, category filters, copy replies and undoable local completion support the working flow. This is a draft preview: no mailbox is connected and nothing is sent or moved.

## Binding constraints from the brief

- Dark ink background, indigo brand, local Plus Jakarta Sans and JetBrains Mono fonts; token-based colours. Category labels always include an icon.
- Accessible controls, reduced-motion support and layouts down to 360px.
- Installed packages only; no network calls during build.
- All work stays in this project. Keep favicon in public and avoid Next metadata file conventions because the folder contains an apostrophe.
- Repository: https://github.com/SohaibRamzan01/inboxpilot. Live: https://inboxpilot.vercel.app. Portfolio and Upwork links remain the supplied owner links.
