"use client";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDownWideNarrow, Check, Inbox, Sparkles } from "lucide-react";
import { CategoryChip, UrgencyDots } from "./category";
import type { Category } from "@/lib/triage/schema";

const preview: {
  id: number;
  name: string;
  subject: string;
  category: Category;
  urgency: number;
  time: string;
}[] = [
  {
    id: 1,
    name: "Oliver Reed",
    subject: "Wholesale quote for our new kitchen",
    category: "sales",
    urgency: 3,
    time: "09:36",
  },
  {
    id: 2,
    name: "Priya Shah",
    subject: "Charged twice for NW-10495",
    category: "billing",
    urgency: 3,
    time: "09:28",
  },
  {
    id: 3,
    name: "Daniel Foster",
    subject: "Wrong item — our event is tomorrow",
    category: "support",
    urgency: 5,
    time: "08:32",
  },
  {
    id: 4,
    name: "Leo Martin",
    subject: "A recipe series together?",
    category: "partnership",
    urgency: 2,
    time: "09:15",
  },
  {
    id: 5,
    name: "Mailbox Verification",
    subject: "FINAL WARNING: verify your password",
    category: "spam",
    urgency: 1,
    time: "09:04",
  },
];
export function HeroInbox() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (reduced) return;
    let timers: ReturnType<typeof setTimeout>[] = [];
    function cycle() {
      setPhase(0);
      timers = [1, 2, 3, 4, 5, 6].map((value, i) =>
        setTimeout(() => setPhase(value), 700 + i * 500),
      );
    }
    cycle();
    const interval = setInterval(cycle, 6000);
    return () => {
      clearInterval(interval);
      timers.forEach(clearTimeout);
    };
  }, [reduced]);
  const complete = reduced || phase >= 6;
  const rows = complete ? [...preview].sort((a, b) => b.urgency - a.urgency) : preview;
  return (
    <div
      className="hero-inbox"
      aria-label="Illustrative inbox preview: emails are classified, then sorted by urgency"
    >
      <div className="mini-title">
        <span className="mini-window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>Northwind Supply</span>
        <span className="mini-account">N</span>
      </div>
      <div className="mini-toolbar">
        <span>
          <Inbox size={16} aria-hidden="true" />
          Inbox <small>5</small>
        </span>
        <span className="mini-sort">
          <ArrowDownWideNarrow size={13} aria-hidden="true" />
          Priority first
        </span>
      </div>
      <div className="mini-rows">
        {!reduced && <div className="inbox-sweep" aria-hidden="true" />}
        {rows.map((row) => {
          const classified = reduced || phase > preview.findIndex((item) => item.id === row.id);
          return (
            <motion.div
              key={row.id}
              layout={!reduced}
              transition={{ duration: reduced ? 0 : 0.4, ease: [0.2, 0, 0, 1] }}
              className={`mini-row ${complete && row.urgency === 5 ? "priority-row" : ""}`}
            >
              <div className={`avatar category-${row.category}`}>
                {row.name
                  .split(" ")
                  .map((word) => word[0])
                  .slice(0, 2)
                  .join("")}
              </div>
              <div className="mini-mail">
                <div>
                  <strong>{row.name}</strong>
                  <time>{row.time}</time>
                </div>
                <p>{row.subject}</p>
                <div className={`mini-classification ${classified ? "visible" : ""}`}>
                  <CategoryChip category={row.category} compact />
                  <UrgencyDots value={row.urgency} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
      <div className="mini-footer">
        <span>
          <Sparkles size={14} aria-hidden="true" />
          {complete ? "A place for every message." : "Making sense of your inbox…"}
        </span>
        <span className="mini-complete">
          <Check size={13} aria-hidden="true" />
          {complete ? "Sorted" : `${Math.min(phase, 5)} / 5`}
        </span>
      </div>
      <div className="mini-caption">
        <span className="status-dot" />
        Your next step, already clear.<span>Illustrative preview</span>
      </div>
    </div>
  );
}
