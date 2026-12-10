"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowDownWideNarrow,
  ArrowRight,
  CheckCheck,
  Inbox,
  Keyboard,
  LifeBuoy,
  Route,
  WandSparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  SiteHeader,
  Hero,
  Section,
  InputTabs,
  SamplePicker,
  RunButton,
  PipelineStrip,
  ErrorState,
  ModeBadge,
  JsonDrawer,
  UnderTheHood,
  CtaFooter,
} from "@/components/lab";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Logo } from "@/components/brand/Logo";
import { useRun } from "@/lib/lab/use-run";
import type { RunResult } from "@/lib/lab/types";
import {
  categories,
  type Category,
  type Email,
  type TriageInput,
  type TriageOutput,
} from "@/lib/triage/schema";
import { categoryCounts, sortByUrgency, summarizeInbox } from "@/lib/triage/rules";
import { triageSteps } from "@/lib/triage/pipeline";
import samplesJson from "@/data/samples/inbox.json";
import recordingsJson from "@/data/recorded/inbox.json";
import { cn } from "@/lib/utils";
import { HeroInbox } from "./hero-inbox";
import { CategoryChip, categoryMeta, UrgencyDots } from "./category";
import { AiPanel, ReadingPane } from "./message-detail";

const samples = samplesJson;
const recordings = recordingsJson as Record<string, RunResult<TriageOutput>>;

export function InboxDemo({ liveEnabled }: { liveEnabled: boolean }) {
  const [mode, setMode] = useState("samples");
  const [sampleId, setSampleId] = useState(samples[0].id);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [ownEmails, setOwnEmails] = useState<Email[]>([]);
  const [selectedId, setSelectedId] = useState("m09");
  const [filter, setFilter] = useState<Category | "all">("all");
  const [sortUrgency, setSortUrgency] = useState(true);
  const [done, setDone] = useState<string[]>([]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetTab, setSheetTab] = useState("message");
  const reduced = useReducedMotion();
  const run = useRun<TriageInput, TriageOutput>(triageSteps);
  const rowRefs = useRef(new Map<string, HTMLButtonElement>());
  const running = run.status === "running";
  const sample = samples.find((item) => item.id === sampleId)!;
  const emails = mode === "samples" ? sample.input.emails : ownEmails;
  const results = run.result?.output.emails ?? [];
  const resultsById = new Map(results.map((result) => [result.id, result]));
  const counts = categoryCounts(results);
  const summary = summarizeInbox(results);
  const withPriority = emails.map((email) => ({
    ...email,
    urgency: resultsById.get(email.id ?? "")?.urgency ?? 0,
  }));
  const ordered = sortUrgency && run.result ? sortByUrgency(withPriority) : withPriority;
  const visible = ordered.filter(
    (email) =>
      !done.includes(email.id!) &&
      (filter === "all" || resultsById.get(email.id!)?.category === filter),
  );
  const selected = visible.find((email) => email.id === selectedId) ?? visible[0];
  const selectedResult = selected ? resultsById.get(selected.id!) : undefined;

  function resetWorkspace() {
    run.reset();
    setDone([]);
    setFilter("all");
    setSheetOpen(false);
  }
  function changeMode(value: string) {
    resetWorkspace();
    setMode(value);
  }
  function changeSample(id: string) {
    resetWorkspace();
    setSampleId(id);
    setSelectedId(samples.find((item) => item.id === id)!.input.emails[0].id);
  }
  function triage() {
    setDone([]);
    setFilter("all");
    if (mode === "samples") {
      void run.runSample(recordings[sampleId]);
    } else {
      const input: Email[] = [
        { id: "own-0", from: "You", subject: subject.trim(), body: body.trim() },
      ];
      setOwnEmails(input);
      setSelectedId("own-0");
      void run.runLive({ emails: input });
    }
  }
  const markDone = useCallback((id: string) => {
    setDone((previous) => [...previous, id]);
    setSheetOpen(false);
    toast("Marked done", {
      description: "Removed from this demo's inbox.",
      action: {
        label: "Undo",
        onClick: () => {
          setDone((previous) => previous.filter((item) => item !== id));
          setSelectedId(id);
        },
      },
      duration: 7000,
    });
  }, []);
  function openMessage(id: string) {
    setSelectedId(id);
    if (window.matchMedia("(max-width: 1099px)").matches) {
      setSheetTab("message");
      setSheetOpen(true);
    }
  }
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (
        !target.closest("#try") ||
        target.closest("input,textarea,select,[contenteditable=true]") ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.repeat
      )
        return;
      if (target.closest("[role=dialog]") || document.querySelector("[role=dialog]")) return;
      if (event.key.toLowerCase() === "j" || event.key.toLowerCase() === "k") {
        event.preventDefault();
        const current = visible.findIndex((email) => email.id === selected?.id);
        const next =
          visible[
            Math.max(
              0,
              Math.min(visible.length - 1, current + (event.key.toLowerCase() === "j" ? 1 : -1)),
            )
          ];
        if (next) {
          setSelectedId(next.id!);
          rowRefs.current.get(next.id!)?.focus({ preventScroll: true });
          rowRefs.current.get(next.id!)?.scrollIntoView({ block: "nearest" });
        }
      }
      if (event.key.toLowerCase() === "e" && selected && !running) {
        event.preventDefault();
        markDone(selected.id!);
      }
      if (event.key === "Enter" && selected && target.dataset.mailRow) {
        event.preventDefault();
        openMessage(selected.id!);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, selected, markDone, running]);

  function regenerate() {
    if (run.result?.mode === "live") void run.runLive({ emails: ownEmails });
  }

  return (
    <>
      <SiteHeader>
        <Logo />
      </SiteHeader>
      <main id="main">
        <Hero
          title={
            <>
              Your support inbox,
              <br />
              <span className="text-muted-foreground">sorted before you open it.</span>
            </>
          }
          subtitle="The urgent ones rise. The right replies take shape. Turn a busy shared inbox into a clear next step."
          primaryCta="Try InboxPilot"
          visual={<HeroInbox />}
        />
        <Section id="try" className="try-section">
          <div className="section-heading">
            <div>
              <h2>Less sorting. More helping.</h2>
              <p>Try a Northwind Supply inbox, or bring an email of your own.</p>
            </div>
            <span className="demo-label">
              <span className="status-dot" />
              Interactive demo
            </span>
          </div>
          <InputTabs
            value={mode}
            onValueChange={changeMode}
            disabled={running}
            liveEnabled={liveEnabled}
            samples={
              <SamplePicker
                samples={samples.map((item) => ({
                  id: item.id,
                  title: item.title,
                  meta: item.meta,
                  icon: <Inbox size={18} />,
                }))}
                selected={sampleId}
                onSelect={changeSample}
                disabled={running}
              />
            }
            own={
              <div className="own-input">
                <div>
                  <label htmlFor="email-subject">Email subject</label>
                  <Input
                    id="email-subject"
                    maxLength={200}
                    value={subject}
                    disabled={running}
                    onChange={(event) => {
                      run.reset();
                      setSubject(event.target.value);
                    }}
                    placeholder="What is the email about?"
                  />
                </div>
                <div>
                  <div className="input-label-line">
                    <label htmlFor="email-body">Email body</label>
                    <span>{body.length.toLocaleString()} / 4,000</span>
                  </div>
                  <Textarea
                    id="email-body"
                    maxLength={4000}
                    rows={5}
                    value={body}
                    disabled={running}
                    onChange={(event) => {
                      run.reset();
                      setBody(event.target.value);
                    }}
                    placeholder="Paste one email here. Use fictional or non-sensitive details."
                  />
                </div>
                <p>Sent to Gemini when you run. InboxPilot does not store your email.</p>
              </div>
            }
          />
          <div className="run-controls">
            <RunButton
              onRun={triage}
              label="Triage inbox"
              loading={running}
              disabled={mode === "own" && (!liveEnabled || !subject.trim() || !body.trim())}
            />
            <p>
              {mode === "samples"
                ? "Fictional emails. Illustrative placeholder outputs. No API call."
                : "One email. One live AI call. Drafts stay here."}
            </p>
          </div>
          {run.error && (
            <div className="my-6">
              <ErrorState
                message={run.error}
                onRetry={triage}
                onSample={() => changeMode("samples")}
              />
            </div>
          )}
          <div className="pipeline-wrap">
            <PipelineStrip
              steps={run.steps.map((step) =>
                step.id === "received"
                  ? {
                      ...step,
                      label: `Received ${mode === "samples" ? emails.length : 1} ${mode === "samples" ? "emails" : "email"}`,
                    }
                  : step,
              )}
            />
          </div>
          <div className="summary-bar" role="status" aria-live="polite">
            {run.result ? (
              <>
                <CheckCheck size={17} className="text-ok" aria-hidden="true" />
                <span>
                  <strong>{summary.total} emails</strong>
                  <span className="summary-separator">·</span>
                  {summary.urgent} urgent<span className="summary-separator">·</span>
                  {summary.spam} spam archived<span className="summary-separator">·</span>
                  {summary.replies} replies drafted
                </span>
                <span className="summary-preview">Demo preview</span>
              </>
            ) : (
              <>
                <Inbox size={16} aria-hidden="true" />
                <span>
                  {running ? "Your inbox is being triaged…" : "Your inbox, before the busywork."}
                </span>
                <span className="summary-preview">Northwind Supply</span>
              </>
            )}
          </div>
          <div className="app-frame">
            <div className="app-titlebar">
              <span className="workspace-name">
                <Logo markOnly />
                <strong>Northwind Supply</strong>
                <span className="workspace-divider">/</span>
                <span>Shared inbox</span>
              </span>
              <span className="workspace-mode">
                {mode === "samples" ? "Sample workspace" : "Your email"}
              </span>
            </div>
            <div className="app-filters">
              <div className="filter-chips" aria-label="Filter by category">
                <button
                  className={cn("filter-chip", filter === "all" && "active")}
                  onClick={() => setFilter("all")}
                  aria-pressed={filter === "all"}
                >
                  All inbox <span>{emails.length}</span>
                </button>
                {categories.map((category) => {
                  const { Icon, label } = categoryMeta[category];
                  return (
                    <button
                      key={category}
                      className={cn(
                        "filter-chip",
                        `category-${category}`,
                        filter === category && "active",
                      )}
                      onClick={() => setFilter(category)}
                      disabled={!run.result}
                      aria-pressed={filter === category}
                    >
                      <Icon size={13} aria-hidden="true" />
                      {label}
                      <span>{counts[category]}</span>
                    </button>
                  );
                })}
              </div>
              <button
                className="sort-toggle"
                aria-pressed={sortUrgency}
                onClick={() => setSortUrgency((value) => !value)}
              >
                <ArrowDownWideNarrow size={15} aria-hidden="true" />
                Sort by urgency
                <span className={cn("toggle-track", sortUrgency && "on")} aria-hidden="true">
                  <i />
                </span>
              </button>
            </div>
            <div className="mail-workspace">
              <section className="inbox-pane" aria-label="Email list">
                <div className="inbox-heading">
                  <h3>
                    Inbox <span>{visible.length}</span>
                  </h3>
                  <span>{run.result && sortUrgency ? "Priority first" : "Latest first"}</span>
                </div>
                <div className="mail-list">
                  <AnimatePresence initial={false}>
                    {visible.map((email, index) => {
                      const analysis = resultsById.get(email.id!);
                      return (
                        <motion.div
                          key={email.id}
                          layout={!reduced}
                          initial={false}
                          exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0, scale: 0.98 }}
                          transition={{ duration: reduced ? 0 : 0.24, ease: [0.2, 0, 0, 1] }}
                          className="mail-row-wrapper"
                        >
                          <button
                            ref={(node) => {
                              if (node) rowRefs.current.set(email.id!, node);
                              else rowRefs.current.delete(email.id!);
                            }}
                            data-mail-row="true"
                            aria-current={selected?.id === email.id ? "true" : undefined}
                            onClick={() => openMessage(email.id!)}
                            className={cn("mail-row", selected?.id === email.id && "selected")}
                          >
                            <span
                              className={cn("avatar", analysis && `category-${analysis.category}`)}
                            >
                              {email.from
                                .split(" ")
                                .map((word) => word[0])
                                .slice(0, 2)
                                .join("")}
                            </span>
                            <span className="mail-row-content">
                              <span className="mail-row-top">
                                <strong>{email.from}</strong>
                                <time>{email.received ?? "Now"}</time>
                              </span>
                              <span className="mail-subject">{email.subject}</span>
                              <span className="mail-snippet">{email.body.replace(/\n/g, " ")}</span>
                              {analysis && (
                                <motion.span
                                  className="mail-row-analysis"
                                  initial={reduced ? false : { opacity: 0, y: 8 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{
                                    delay: reduced ? 0 : Math.min(index * 0.03, 0.27),
                                    duration: reduced ? 0 : 0.12,
                                    ease: [0.2, 0, 0, 1],
                                  }}
                                >
                                  <CategoryChip category={analysis.category} compact />
                                  <UrgencyDots value={analysis.urgency} />
                                </motion.span>
                              )}
                            </span>
                          </button>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                  {!visible.length && (
                    <div className="list-empty">
                      <CheckCheck size={26} aria-hidden="true" />
                      <h3>{emails.length ? "Nothing here to sort." : "Your email goes here."}</h3>
                      <p>
                        {emails.length
                          ? "Try another filter, or undo a completed email."
                          : "Paste a subject and body above, then run triage."}
                      </p>
                      {done.length > 0 && (
                        <Button variant="outline" onClick={() => setDone([])}>
                          Restore done emails
                        </Button>
                      )}
                      {filter !== "all" && (
                        <Button variant="ghost" onClick={() => setFilter("all")}>
                          Show all inbox
                        </Button>
                      )}
                    </div>
                  )}
                </div>
                <div className="keyboard-hint">
                  <Keyboard size={14} aria-hidden="true" />
                  <span>
                    Keyboard: <kbd>J</kbd> <kbd>K</kbd> move <kbd>↵</kbd> open <kbd>E</kbd> done
                  </span>
                </div>
              </section>
              <div className="detail-desktop">
                {selected ? (
                  <>
                    <ReadingPane
                      email={selected}
                      onDone={() => !running && markDone(selected.id!)}
                    />
                    <AiPanel
                      result={selectedResult}
                      running={running}
                      live={run.result?.mode === "live"}
                      onRegenerate={regenerate}
                    />
                  </>
                ) : (
                  <div className="workspace-empty">
                    <Inbox size={30} aria-hidden="true" />
                    <p>Select a message to see its context and next step.</p>
                  </div>
                )}
              </div>
            </div>
            <div className="workspace-footer">
              <span>
                <span className="status-dot" />
                {run.result
                  ? "Triage complete. Ready for your review."
                  : "Drafts only. You stay in control."}
              </span>
              {run.result ? (
                <div>
                  <ModeBadge {...run.result} />
                  <JsonDrawer result={run.result} />
                </div>
              ) : (
                <span className="footer-local">Samples run locally</span>
              )}
            </div>
          </div>
          {run.result && (
            <p className="estimate-line">
              About {summary.total * 2.5} min of sorting and first drafts{" "}
              <ArrowRight size={13} aria-hidden="true" /> under a minute{" "}
              <span>(estimate: 2.5 min per email by hand; AI time varies)</span>
            </p>
          )}
          <Sheet open={sheetOpen && !!selected} onOpenChange={setSheetOpen}>
            <SheetContent
              className="mobile-mail-sheet !w-full !max-w-none gap-0 overflow-y-auto p-0"
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                if (selected) rowRefs.current.get(selected.id!)?.focus();
              }}
            >
              <SheetHeader className="pr-16">
                <SheetTitle>{selected?.from ?? "Message"}</SheetTitle>
                <SheetDescription>
                  Read the email and review InboxPilot&apos;s suggested next step.
                </SheetDescription>
              </SheetHeader>
              <Tabs value={sheetTab} onValueChange={setSheetTab} className="gap-0">
                <TabsList className="mx-4 mb-3">
                  <TabsTrigger value="message">Message</TabsTrigger>
                  <TabsTrigger value="analysis">AI analysis</TabsTrigger>
                </TabsList>
                <TabsContent value="message">
                  {selected && (
                    <ReadingPane
                      email={selected}
                      onDone={() => !running && markDone(selected.id!)}
                    />
                  )}
                </TabsContent>
                <TabsContent value="analysis">
                  <AiPanel
                    result={selectedResult}
                    running={running}
                    live={run.result?.mode === "live"}
                    onRegenerate={regenerate}
                  />
                </TabsContent>
              </Tabs>
            </SheetContent>
          </Sheet>
        </Section>
        <Section className="handles-section">
          <div className="section-heading">
            <div>
              <h2>What it handles.</h2>
              <p>The first pass, taken care of. The final call, always yours.</p>
            </div>
          </div>
          <div className="feature-points">
            {[
              {
                Icon: LifeBuoy,
                title: "Find what needs you first.",
                text: "Five categories. Five urgency levels. Complaints and tomorrow's deadlines rise above the noise.",
                label: "Classify & prioritise",
              },
              {
                Icon: WandSparkles,
                title: "Start with a thoughtful reply.",
                text: "Friendly first drafts grounded in the email. Missing details become questions, not made-up answers.",
                label: "Drafts in your voice",
              },
              {
                Icon: Route,
                title: "Give every email a next step.",
                text: "Sales to sales. Billing to billing. Urgent support to the right channel. Simple rules you can inspect.",
                label: "Route to the right person",
              },
            ].map(({ Icon, title, text, label }) => (
              <article key={title}>
                <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
                <span>
                  {label}
                  <ArrowRight size={13} aria-hidden="true" />
                </span>
              </article>
            ))}
          </div>
        </Section>
        <UnderTheHood
          stack={["Next.js", "Gemini", "Zod", "n8n", "Gmail API", "Slack"]}
          steps={[
            {
              title: "Receive the message",
              description:
                "In a connected build, a Gmail or Outlook webhook, or an n8n trigger, brings in new mail. This demo uses samples or pasted text.",
            },
            {
              title: "Understand it, with a strict schema",
              description:
                "One Gemini call classifies the batch, extracts stated facts and drafts replies. Zod checks the JSON and rejects incomplete results.",
            },
            {
              title: "Route by rules you can read",
              description:
                "Plain TypeScript picks the destination from category and urgency. Support at level 4 or 5 goes to #support-urgent. Spam gets no draft.",
            },
            {
              title: "Put the draft where your team works",
              description:
                "A connected build can save drafts to the mailbox or post to Slack. Here, review and copy the suggested reply. Nothing is sent automatically.",
            },
          ]}
        />
      </main>
      <CtaFooter />
    </>
  );
}
