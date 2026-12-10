import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { handleRun } from "@/lib/lab/api";
import { AiError, generateJson, hasKey } from "@/lib/lab/gemini";
import { rateLimit } from "@/lib/lab/rate-limit";
import { POST } from "@/app/api/run/route";
import recordings from "@/data/recorded/inbox.json";
import samples from "@/data/samples/inbox.json";

vi.mock("@/lib/lab/gemini", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/lab/gemini")>()),
  hasKey: vi.fn(),
  generateJson: vi.fn(),
}));

vi.mock("@/lib/lab/rate-limit", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/lab/rate-limit")>()),
  rateLimit: vi.fn(),
}));

const input = z.object({
  text: z.string().min(1),
});

const run = vi.fn(async () => ({
  summary: "ok",
}));

function request(body: string, headers?: Record<string, string>) {
  return new Request("http://localhost/api/run", {
    method: "POST",
    body,
    headers,
  });
}

beforeEach(() => {
  vi.mocked(hasKey).mockReturnValue(true);

  vi.mocked(rateLimit).mockReturnValue({
    ok: true,
  });
});

describe("API error mapping", () => {
  it("returns NO_KEY 503 without invoking AI", async () => {
    vi.mocked(hasKey).mockReturnValue(false);

    const response = await handleRun({
      req: request('{"text":"hello"}'),
      input,
      run,
    });

    expect(response.status).toBe(503);

    expect((await response.json()).error).toEqual({
      code: "NO_KEY",
      message: "Live AI is off for this demo. Try one of the samples.",
    });

    expect(run).not.toHaveBeenCalled();
    expect(generateJson).not.toHaveBeenCalled();
  });

  it.each<Record<string, string>>([
    {},
    {
      "content-length": "1000",
    },
  ])("returns TOO_LARGE 413 for actual or declared size", async (headers) => {
    const response = await handleRun({
      req: request("x".repeat(100), headers),
      input,
      maxBytes: 30,
      run,
    });

    expect(response.status).toBe(413);
    expect((await response.json()).error.code).toBe("TOO_LARGE");
    expect(run).not.toHaveBeenCalled();
  });

  it("counts UTF-8 bytes rather than JavaScript characters", async () => {
    const response = await handleRun({
      req: request(
        JSON.stringify({
          text: "é".repeat(10),
        }),
      ),

      input,
      maxBytes: 25,
      run,
    });

    expect(response.status).toBe(413);
  });

  it.each(['{"text":3}', "not json", '{"text":""}'])(
    "returns BAD_INPUT 400 for %s",
    async (body) => {
      const response = await handleRun({
        req: request(body),
        input,
        run,
      });

      expect(response.status).toBe(400);
      expect((await response.json()).error.code).toBe("BAD_INPUT");
    },
  );

  it("returns a rate limit and HTTP Retry-After", async () => {
    vi.mocked(rateLimit).mockReturnValue({
      ok: false,
      retryAfter: 42,
    });

    const response = await handleRun({
      req: request("{}"),
      input,
      run,
    });

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("42");
    expect((await response.json()).error.retryAfter).toBe(42);
  });

  it("does not expose unexpected exception details", async () => {
    const response = await handleRun({
      req: request('{"text":"hello"}'),
      input,

      run: async () => {
        throw new Error("private input");
      },
    });

    expect(response.status).toBe(502);
    expect(await response.text()).not.toContain("private input");
  });

  it("maps typed AI failures", async () => {
    const response = await handleRun({
      req: request('{"text":"hello"}'),
      input,

      run: async () => {
        throw new AiError("AI_FAILED", "Please retry.");
      },
    });

    expect(response.status).toBe(502);
    expect((await response.json()).error.code).toBe("AI_FAILED");
  });

  it("runs one batch generation, validates output, and applies deterministic routing", async () => {
    vi.mocked(generateJson).mockResolvedValue({
      data: {
        emails: recordings.monday.output.emails.map((email, index) => {
          const { id, route, ...analysis } = email;
          void id;
          void route;
          return { ...analysis, index };
        }),
      },

      model: "mock",
      ms: 25,
    });

    const response = await POST(request(JSON.stringify(samples[0].input)));
    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.mode).toBe("live");

    expect(result.output).toEqual(recordings.monday.output);
    expect(generateJson).toHaveBeenCalledTimes(1);

    expect(result.steps.map((step: { label: string }) => step.label)).toEqual([
      "Received 10 emails",
      "Read & classify",
      "Extract facts",
      "Draft replies",
      "Route",
    ]);

    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
  it("rejects a malformed model response", async () => {
    vi.mocked(generateJson).mockResolvedValue({ data: { emails: [] }, model: "mock", ms: 1 });
    const response = await POST(request(JSON.stringify(samples[0].input)));
    expect(response.status).toBe(502);
    expect((await response.json()).error.code).toBe("AI_FAILED");
  });
  it("rejects a partial batch even if each individual analysis is valid", async () => {
    const { id, route, ...analysis } = recordings.monday.output.emails[0];
    void id;
    void route;
    vi.mocked(generateJson).mockResolvedValue({
      data: { emails: [{ ...analysis, index: 0 }] },
      model: "mock",
      ms: 1,
    });
    const response = await POST(request(JSON.stringify(samples[0].input)));
    expect(response.status).toBe(502);
  });
  it("rejects more than 10 emails and bodies over 4000 characters", async () => {
    for (const emails of [
      Array(11).fill(samples[0].input.emails[0]),
      [{ ...samples[0].input.emails[0], body: "x".repeat(4001) }],
    ]) {
      const response = await POST(request(JSON.stringify({ emails })));
      expect(response.status).toBe(400);
    }
    expect(generateJson).not.toHaveBeenCalled();
  });
});
