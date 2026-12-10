import { handleRun } from "@/lib/lab/api";
import { generateJson } from "@/lib/lab/gemini";
import { aiResponseSchema, triageInput } from "@/lib/triage/schema";
import { buildOutput } from "@/lib/triage/rules";
import { triagePrompt, triageSystem } from "@/lib/triage/prompts";
export const runtime = "nodejs";

export async function POST(req: Request) {
  return handleRun({
    req,
    input: triageInput,
    maxBytes: 64_000,

    run: async (data, timer) => {
      await timer.step("received", `Received ${data.emails.length} emails`, async () => undefined);

      const response = await timer.step("classify", "Read & classify", () =>
        generateJson({
          schema: aiResponseSchema,
          system: triageSystem,
          prompt: triagePrompt(data.emails),
        }),
      );

      const validated = await timer.step("facts", "Extract facts", async () =>
        aiResponseSchema.parse(response.data),
      );
      await timer.step("draft", "Draft replies", async () => undefined);
      return timer.step("route", "Route", async () => buildOutput(data.emails, validated.emails));
    },
  });
}
