import { describe, expect, it } from "vitest";
import {
  detectMailProvider,
  generateEmailPatterns,
} from "@/lib/email-patterns";

describe("Email Pattern Inference & Mail-Provider Fingerprinting", () => {
  it("generates ranked Indian startup email patterns with first@domain highest", () => {
    const patterns = generateEmailPatterns("Soham Ganatra", "https://www.composio.dev/");
    expect(patterns[0]).toEqual({
      email: "soham@composio.dev",
      pattern: "first@domain",
      confidence: "High",
    });
    expect(patterns.some((p) => p.email === "soham.ganatra@composio.dev")).toBe(
      true
    );
  });

  it("fingerprints enterprise mail providers from MX hostnames", () => {
    expect(
      detectMailProvider([{ exchange: "aspmx.l.google.com", priority: 1 }])
    ).toBe("Google Workspace");
    expect(
      detectMailProvider([
        { exchange: "acme-com.mail.protection.outlook.com", priority: 10 },
      ])
    ).toBe("Microsoft 365");
    expect(
      detectMailProvider([{ exchange: "mx.zoho.in", priority: 10 }])
    ).toBe("Zoho Mail");
    expect(
      detectMailProvider([{ exchange: "mx1.improvmx.com", priority: 10 }])
    ).toBe("Email Forwarding");
    expect(
      detectMailProvider([{ exchange: "mail.customhost.in", priority: 10 }])
    ).toBe("Custom Mail Server");
    expect(detectMailProvider([])).toBe("None");
  });
});
