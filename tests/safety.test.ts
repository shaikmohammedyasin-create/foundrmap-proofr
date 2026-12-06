import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { POST as sendTestEmail } from "@/app/api/send-test-email/route";
import { POST as parseResume } from "@/app/api/parse-resume/route";

describe("API Safety Guardrails & Input Validation", () => {
  it("blocks self_smtp emails targeting any startup domain in indian_startups.json", async () => {
    const req = new NextRequest("http://localhost/api/send-test-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        toPreviewName: "Soham Ganatra",
        subject: "Test",
        body: "Test body",
        mode: "self_smtp",
        testRecipientEmail: "soham@composio.dev",
      }),
    });
    const res = await sendTestEmail(req);
    expect(res.status).toBe(400);
    const data = (await res.json()) as { error?: string };
    expect(data.error).toContain("Safety Guardrail");
  });

  it("rejects non-PDF files claiming to be PDFs with 400", async () => {
    const fd = new FormData();
    fd.append(
      "file",
      new Blob(["not a real pdf"], { type: "application/pdf" }),
      "fake.pdf"
    );
    const req = new NextRequest("http://localhost/api/parse-resume", {
      method: "POST",
      body: fd,
    });
    const res = await parseResume(req);
    expect(res.status).toBe(400);
    const data = (await res.json()) as { error?: string };
    expect(data.error).toContain("%PDF-");
  });
});
