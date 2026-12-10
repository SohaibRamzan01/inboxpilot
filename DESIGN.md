---
name: InboxPilot
description: Your support inbox, sorted before you open it.
colors:
  background: "oklch(0.15 0.02 270)"
  foreground: "oklch(0.96 0.006 270)"
  card: "oklch(0.195 0.02 270)"
  muted-foreground: "oklch(0.73 0.018 270)"
  brand: "oklch(0.64 0.19 275)"
  brand-solid: "oklch(0.55 0.21 275)"
  brand-foreground: "oklch(0.99 0.002 275)"
  sales: "oklch(0.81 0.11 175)"
  support: "oklch(0.8 0.1 250)"
  billing: "oklch(0.84 0.12 80)"
  partnership: "oklch(0.8 0.12 300)"
  spam: "oklch(0.73 0.015 270)"
typography:
  display:
    fontFamily: "Plus Jakarta Sans Variable"
    fontSize: "clamp(2.75rem, 4.6vw, 4.1rem)"
    fontWeight: 600
    lineHeight: 1.13
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Plus Jakarta Sans Variable"
    fontSize: "14px"
    lineHeight: 1.8
  meta:
    fontFamily: "JetBrains Mono Variable"
    fontSize: "10px"
rounded:
  surface: "12px"
  preview: "14px"
  chip: "5px"
spacing:
  gutter-mobile: "20px"
  gutter-desktop: "40px"
  reading: "24px"
components:
  button-primary:
    backgroundColor: "{colors.brand-solid}"
    textColor: "{colors.brand-foreground}"
    height: "48px"
  mail-frame:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.surface}"
---

# InboxPilot design system

## Overview

A precise, quiet mail client for an inbox that needs a clear next step. The marketing surface demonstrates the same mechanism as the working product: messages acquire categories, then reorder by urgency. The user's pinned direction is an original dark mail-client experience with generous page spacing and useful density inside the app.

## Colors

All colours resolve through the single identity block in `app/globals.css`. Dark ink grounds the page; cards and a raised surface separate the workspace. Indigo identifies the product and focus. Solid primary actions use a darker indigo with near-white text. Teal sales, blue support, amber billing, violet partnership and grey spam always pair with category names and Lucide icons. Urgency has a numeric label or accessible description in addition to bars.

## Typography

Plus Jakarta Sans Variable is bundled locally for UI and display. JetBrains Mono Variable is reserved for times, keyboard hints, routes, JSON and numeric metadata. Display tracking is -0.035em; other headings use -0.02 to -0.03em. Marketing copy is larger and more open than the compact mail rows. Email and reply bodies preserve line breaks.

## Layout

Sections cap at 1360px, with 20px mobile and 40px desktop gutters. The header is 80px tall. The hero uses two columns at 1024px and stacks below that. The app uses three panes at 1100px and above: 31% inbox, then reading and AI split 1.05:1. Below 1100px, the list fills the frame and messages open a full-height Radix sheet with Message and AI analysis tabs. Filters wrap; there is no horizontally scrolling category toolbar. The mobile target is 390px, with 360px as the minimum layout requirement.

## Elevation & Depth

Thin token borders establish boundaries. Only the hero inbox and the main app frame use soft layered shadows with a downward offset. Reading and AI panes separate by tone and 1px rules. No decorative heavy blur.

## Shapes

App surfaces use 12px corners; the hero preview uses 14px corners. Compact category labels use 5px corners. Avatars are geometric initials, not invented portraits. The original mark combines an envelope with a folded routing corner.

## Components

Reuse `components/lab/*` and `lib/lab/*` for the page shell, pipeline, sample picker, input tabs, run button, replay, API, timing, errors, JSON and footer. Triage-specific components own the inbox rows, reading pane, category chips, AI panel and hero animation.

The hero loops every six seconds: a sweep, sequential category/urgency reveals, then a Motion layout reorder. All transitions use cubic-bezier(0.2,0,0,1) and 120/240/400ms. Result rows reveal with 30ms stagger capped at 270ms plus 120ms duration. Results land from scale 0.98. Reduced motion removes animation, streaming and replay delays.

Inputs have visible labels. Controls and sheet close targets are at least 44px. Focus rings are visible. Pipeline and result changes are announced politely. J/K moves inbox selection, Enter opens a message and E completes it with an undo toast. Keyboard shortcuts ignore text inputs and open dialogs.

## Do's and Don'ts

- Keep category names, icons and urgency explanations visible.
- Label placeholder results and estimated time savings honestly.
- Describe routes as suggested destinations; the demo sends or moves nothing.
- Use only fictional example-domain data in shipped samples.
- Do not invent performance claims, testimonials, client logos or product facts.
- Keep SVG metadata assets in public; avoid Next metadata file conventions in the apostrophe-containing project path.
