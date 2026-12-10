"use client";
import {
  ArrowRight,
  Check,
  Copy,
  Frown,
  Meh,
  Smile,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  MailOpen,
  CornerUpLeft,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StreamText } from "@/components/lab/stream-text";
import type { Email, TriageEmail } from "@/lib/triage/schema";
import { CategoryChip, UrgencyDots } from "./category";

export function ReadingPane({ email, onDone }: { email: Email; onDone: () => void }) {
  return (
    <article className="reading-pane">
      <header className="pane-label">
        <span>
          <MailOpen size={14} aria-hidden="true" />
          Message
        </span>
        <Button variant="ghost" size="icon" onClick={onDone} aria-label="Mark email done (E)">
          <Check size={16} />
        </Button>
      </header>
      <div className="reading-content">
        <h3>{email.subject}</h3>
        <div className="sender-line">
          <span className="avatar">
            {email.from
              .split(" ")
              .map((word) => word[0])
              .slice(0, 2)
              .join("")}
          </span>
          <div>
            <strong>{email.from}</strong>
            <span>{email.fromEmail ?? "Pasted email"}</span>
          </div>
          <time>{email.received ?? "Now"}</time>
        </div>
        <p className="to-address">To: support@northwind.example.com</p>
        <div className="email-body">{email.body}</div>
        <div className="email-end">
          <CornerUpLeft size={14} aria-hidden="true" />
          Your reply starts with a little context.
        </div>
      </div>
    </article>
  );
}
export function AiPanel({
  result,
  live,
  running,
  onRegenerate,
}: {
  result?: TriageEmail;
  live: boolean;
  running: boolean;
  onRegenerate: () => void;
}) {
  async function copyReply() {
    if (!result?.reply) return;
    try {
      await navigator.clipboard.writeText(result.reply);
      toast.success("Reply copied");
    } catch {
      toast.error("Copy failed. Select the reply text to copy it manually.");
    }
  }
  const SentimentIcon =
    result?.sentiment === "negative" ? Frown : result?.sentiment === "positive" ? Smile : Meh;
  return (
    <aside className="ai-pane" aria-label="AI triage" aria-live="polite" aria-busy={running}>
      <header className="pane-label">
        <span>
          <Sparkles size={14} aria-hidden="true" />
          InboxPilot analysis
        </span>
        <span className="ai-label">AI</span>
      </header>
      {!result ? (
        <div className="ai-empty">
          <div className="empty-mark">
            <Sparkles size={23} aria-hidden="true" />
          </div>
          <h3>{running ? "Reading between the lines." : "A clearer inbox starts here."}</h3>
          <p>
            {running
              ? "Classifying, finding the facts, and preparing first drafts."
              : "Hit “Triage inbox” to see the priority, key facts, and a reply for every email."}
          </p>
          <span>
            <ShieldCheck size={13} aria-hidden="true" />
            Drafts only. You stay in control.
          </span>
        </div>
      ) : (
        <div className="analysis-content" key={result.id}>
          <div className="classification-line">
            <CategoryChip category={result.category} />
            <span className="sentiment">
              <SentimentIcon size={13} aria-hidden="true" />
              {result.sentiment}
            </span>
          </div>
          <div className="urgency-line">
            <strong>
              Urgency <span>{result.urgency}/5</span>
            </strong>
            <UrgencyDots value={result.urgency} />
          </div>
          <p className="urgency-reason">{result.urgencyReason}</p>
          <div className="analysis-block">
            <h4>Summary</h4>
            <p>{result.summary}</p>
          </div>
          <div className="analysis-block">
            <h4>Key facts</h4>
            <dl className="facts-list">
              {(
                [
                  ["Order", result.keyFacts.orderNumber],
                  ["Amount", result.keyFacts.amount],
                  ["Deadline", result.keyFacts.deadline],
                  ["Product", result.keyFacts.product],
                ] as const
              ).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd className={!value ? "fact-absent" : ""}>{value ?? "Not mentioned"}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="route-line">
            <span>Route to</span>
            <span className="route-pill">
              <ArrowRight size={13} aria-hidden="true" />
              {result.route}
            </span>
          </div>
          {result.reply ? (
            <div className="reply-section">
              <div className="reply-heading">
                <h4>
                  <CornerUpLeft size={13} aria-hidden="true" />
                  Suggested reply
                </h4>
                <span>Draft</span>
              </div>
              <div className="reply-box">
                <StreamText key={result.id + result.reply} text={result.reply} />
              </div>
              <div className="reply-actions">
                <Button variant="outline" onClick={copyReply}>
                  <Copy size={14} aria-hidden="true" />
                  Copy reply
                </Button>
                {live && (
                  <Button variant="ghost" disabled={running} onClick={onRegenerate}>
                    <RefreshCw size={14} aria-hidden="true" />
                    Regenerate
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="spam-note">
              <ShieldCheck size={17} aria-hidden="true" />
              <div>
                <strong>No reply drafted.</strong>
                <p>Flagged as spam. Suggested route: archive.</p>
              </div>
            </div>
          )}
          <p className="review-note">
            Review before sending. No email is sent or moved by this demo.
          </p>
        </div>
      )}
    </aside>
  );
}
