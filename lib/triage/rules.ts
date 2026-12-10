import type { Analysis, Category, Email, TriageEmail, TriageOutput } from "./schema";
import { categories } from "./schema";
export function routeEmail(category: Category, urgency: number): string {
  switch (category) {
    case "sales":
      return "#sales";
    case "support":
      return urgency >= 4 ? "#support-urgent" : "#support";
    case "billing":
      return "billing@";
    case "partnership":
      return "founder";
    case "spam":
      return "archive";
  }
}
export function sortByUrgency<T extends { urgency: number }>(emails: readonly T[]): T[] {
  return [...emails].sort((a, b) => b.urgency - a.urgency);
}
export function categoryCounts(emails: readonly Pick<TriageEmail, "category">[]) {
  const counts = Object.fromEntries(categories.map((category) => [category, 0])) as Record<
    Category,
    number
  >;
  for (const email of emails) counts[email.category]++;
  return counts;
}
export function summarizeInbox(emails: readonly TriageEmail[]) {
  return {
    total: emails.length,
    urgent: emails.filter((email) => email.urgency >= 4).length,
    spam: categoryCounts(emails).spam,
    replies: emails.filter((email) => email.reply !== null).length,
  };
}
export function buildOutput(source: Email[], analyses: Analysis[]): TriageOutput {
  if (
    analyses.length !== source.length ||
    new Set(analyses.map((item) => item.index)).size !== source.length ||
    analyses.some((item) => item.index < 0 || item.index >= source.length)
  ) {
    throw new Error("The AI response must cover every source email exactly once.");
  }
  return {
    emails: source.map((email, index) => {
      const analysis = analyses.find((item) => item.index === index)!;
      const { index: sourceIndex, ...fields } = analysis;
      void sourceIndex;
      return {
        ...fields,
        id: email.id ?? `email-${index}`,
        reply: analysis.category === "spam" ? null : analysis.reply,
        route: routeEmail(analysis.category, analysis.urgency),
      };
    }),
  };
}
