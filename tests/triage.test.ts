import { describe, expect, it } from "vitest";
import {
  aiResponseSchema,
  triageInput,
  type Analysis,
  type TriageEmail,
} from "@/lib/triage/schema";
import {
  buildOutput,
  categoryCounts,
  routeEmail,
  sortByUrgency,
  summarizeInbox,
} from "@/lib/triage/rules";
import samples from "@/data/samples/inbox.json";
import recordings from "@/data/recorded/inbox.json";

const valid: Analysis = {
  index: 0,
  category: "support",
  urgency: 4,
  urgencyReason: "A delivery is overdue.",
  summary: "A customer requests a delivery update.",
  sentiment: "negative",
  keyFacts: { orderNumber: "NW-1", amount: null, deadline: null, product: null },
  reply: "Hi, could you confirm your delivery details?\n\nNorthwind Supply Support",
};
describe("routing", () => {
  it.each([
    ["sales", 5, "#sales"],
    ["support", 1, "#support"],
    ["support", 3, "#support"],
    ["support", 4, "#support-urgent"],
    ["support", 5, "#support-urgent"],
    ["billing", 5, "billing@"],
    ["partnership", 1, "founder"],
    ["spam", 5, "archive"],
  ] as const)("routes %s at urgency %i", (category, urgency, route) => {
    expect(routeEmail(category, urgency)).toBe(route);
  });
});
it("sorts descending without mutation and preserves ties", () => {
  const emails = [
    { id: "a", urgency: 2 },
    { id: "b", urgency: 5 },
    { id: "c", urgency: 2 },
  ];
  expect(sortByUrgency(emails).map((email) => email.id)).toEqual(["b", "a", "c"]);
  expect(emails.map((email) => email.id)).toEqual(["a", "b", "c"]);
  expect(sortByUrgency([])).toEqual([]);
});
it("rejects duplicate source IDs, including a collision with a generated ID", () => {
  const email = samples[0].input.emails[0];
  expect(triageInput.safeParse({ emails: [email, email] }).success).toBe(false);
  expect(
    triageInput.safeParse({
      emails: [
        { ...email, id: "email-1" },
        { ...email, id: undefined },
      ],
    }).success,
  ).toBe(false);
});
it("counts all categories, urgent emails and drafts from the actual results", () => {
  const emails = recordings.monday.output.emails as TriageEmail[];
  expect(categoryCounts(emails)).toEqual({
    sales: 2,
    support: 4,
    billing: 2,
    partnership: 1,
    spam: 1,
  });
  expect(categoryCounts([])).toEqual({ sales: 0, support: 0, billing: 0, partnership: 0, spam: 0 });
  expect(summarizeInbox(emails)).toEqual({ total: 10, urgent: 2, spam: 1, replies: 9 });
});
describe("AI schema", () => {
  it("accepts valid analysis with null absent facts", () => {
    expect(aiResponseSchema.parse({ emails: [valid] }).emails[0]).toEqual(valid);
  });
  it.each([
    { ...valid, urgency: 6 },
    { ...valid, urgency: 1.5 },
    { ...valid, category: "other" },
    { ...valid, sentiment: "happy" },
    { ...valid, keyFacts: {} },
    { ...valid, reply: null },
    { ...valid, category: "spam" },
    { ...valid, summary: "" },
    { ...valid, route: "founder" },
  ])("rejects malformed response %#", (analysis) => {
    expect(aiResponseSchema.safeParse({ emails: [analysis] }).success).toBe(false);
  });
  it("requires no reply for spam and a signature for other replies", () => {
    expect(
      aiResponseSchema.safeParse({ emails: [{ ...valid, category: "spam", reply: null }] }).success,
    ).toBe(true);
    expect(
      aiResponseSchema.safeParse({ emails: [{ ...valid, reply: "An unsigned reply" }] }).success,
    ).toBe(false);
  });
  it("rejects duplicate source indexes and missing fields", () => {
    expect(aiResponseSchema.safeParse({ emails: [valid, valid] }).success).toBe(false);
    expect(aiResponseSchema.safeParse({ emails: [{ category: "sales" }] }).success).toBe(false);
  });
});
it("binds by source index, preserves source order and computes routes", () => {
  const source = samples[0].input.emails.slice(0, 2);
  const output = buildOutput(source, [
    { ...valid, index: 1 },
    { ...valid, index: 0, category: "sales" },
  ]);
  expect(output.emails.map((email) => [email.id, email.route])).toEqual([
    ["m01", "#sales"],
    ["m02", "#support-urgent"],
  ]);
  expect(() => buildOutput(source, [valid])).toThrow();
  expect(() => buildOutput(source, [valid, valid])).toThrow();
  expect(() => buildOutput(source, [valid, { ...valid, index: 2 }])).toThrow();
});
it("accepts both sample batches and verifies placeholder output coverage and routes", () => {
  for (const sample of samples) {
    expect(triageInput.safeParse(sample.input).success).toBe(true);
    const recording = recordings[sample.id as keyof typeof recordings];
    expect(recording.recorded).toBe("placeholder");
    const analyses = recording.output.emails.map(({ id, route, ...analysis }, index) => {
      expect(id).toBe(sample.input.emails[index].id);
      expect(route).toBe(routeEmail(analysis.category as Analysis["category"], analysis.urgency));
      return { ...analysis, index };
    });
    expect(aiResponseSchema.safeParse({ emails: analyses }).success).toBe(true);
  }
});
