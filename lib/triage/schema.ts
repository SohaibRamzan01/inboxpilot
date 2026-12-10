import { z } from "zod";
export const categories = ["sales", "support", "billing", "partnership", "spam"] as const;
export type Category = (typeof categories)[number];
export const emailSchema = z.object({
  id: z.string().min(1).max(80).optional(),
  from: z.string().trim().min(1).max(200),
  fromEmail: z.email().max(254).optional(),
  subject: z.string().trim().min(1).max(200),
  received: z.string().max(80).optional(),
  body: z.string().trim().min(1).max(4000),
});
export const triageInput = z
  .object({ emails: z.array(emailSchema).min(1).max(10) })
  .superRefine(({ emails }, ctx) => {
    const ids = emails.map((email, index) => email.id ?? `email-${index}`);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: "custom", path: ["emails"], message: "Email IDs must be unique" });
    }
  });
export const analysisSchema = z
  .object({
    index: z.number().int().min(0).max(9),
    category: z.enum(categories),
    urgency: z.number().int().min(1).max(5),
    urgencyReason: z.string().min(1).max(300),
    summary: z.string().min(1).max(500),
    sentiment: z.enum(["positive", "neutral", "negative"]),
    keyFacts: z
      .object({
        orderNumber: z.string().min(1).max(120).nullable(),
        amount: z.string().min(1).max(120).nullable(),
        deadline: z.string().min(1).max(120).nullable(),
        product: z.string().min(1).max(200).nullable(),
      })
      .strict(),
    reply: z.string().min(1).max(3000).nullable(),
  })
  .strict();
export const aiResponseSchema = z
  .object({
    emails: z.array(analysisSchema).min(1).max(10),
  })
  .strict()
  .superRefine((value, ctx) => {
    const seen = new Set<number>();
    value.emails.forEach((email, i) => {
      if (seen.has(email.index))
        ctx.addIssue({
          code: "custom",
          path: ["emails", i, "index"],
          message: "Duplicate email index",
        });
      seen.add(email.index);
      if (
        email.category === "spam"
          ? email.reply !== null
          : !email.reply?.endsWith("Northwind Supply Support")
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["emails", i, "reply"],
          message: "Spam requires null; other replies require the support signature",
        });
      }
    });
  });
export type Email = z.infer<typeof emailSchema>;
export type TriageInput = z.infer<typeof triageInput>;
export type Analysis = z.infer<typeof analysisSchema>;
export type TriageEmail = Omit<Analysis, "index"> & { id: string; route: string };
export type TriageOutput = { emails: TriageEmail[] };
