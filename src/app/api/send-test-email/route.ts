import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";
import startupsData from "@/data/indian_startups.json";
import type { FounderProfile } from "@/types";

export const runtime = "nodejs";

const STARTUP_DOMAINS = new Set(
  (startupsData as FounderProfile[]).map((s) => s.domain.toLowerCase())
);

const SendTestEmailSchema = z.object({
  toPreviewName: z.string().min(1, "Founder preview name is required"),
  subject: z.string().min(1, "Subject is required"),
  body: z.string().min(1, "Email body is required"),
  testRecipientEmail: z.string().email().optional().or(z.literal("")),
  mode: z.enum(["ethereal", "self_smtp"]).default("ethereal"),
  senderName: z.string().optional(),
});

// Cache Ethereal test account per server instance so repeated sends are fast
type EtherealAccount = Awaited<ReturnType<typeof nodemailer.createTestAccount>>;
let cachedEtherealAccount: EtherealAccount | null = null;

async function getEtherealAccount(): Promise<EtherealAccount> {
  if (!cachedEtherealAccount) {
    cachedEtherealAccount = await Promise.race([
      nodemailer.createTestAccount(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Ethereal account timeout")), 10000)
      ),
    ]);
  }
  return cachedEtherealAccount;
}

export async function POST(req: NextRequest) {
  try {
    let raw: unknown;
    try {
      raw = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Malformed JSON request body." },
        { status: 400 }
      );
    }

    const parsed = SendTestEmailSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid send request" },
        { status: 400 }
      );
    }

    const { toPreviewName, subject, body, testRecipientEmail, mode, senderName } =
      parsed.data;

    if (mode === "self_smtp") {
      if (!testRecipientEmail) {
        return NextResponse.json(
          {
            error:
              "Please enter your own email address to receive the self-SMTP test.",
          },
          { status: 400 }
        );
      }

      const recipientDomain = testRecipientEmail.split("@")[1]?.toLowerCase() || "";
      if (STARTUP_DOMAINS.has(recipientDomain)) {
        return NextResponse.json(
          {
            error: `Safety Guardrail: "${recipientDomain}" belongs to a startup in FoundrMap's database. Real founders can never be emailed directly — enter your own personal email or use Ethereal Sandbox.`,
          },
          { status: 400 }
        );
      }

      const host = process.env.SMTP_HOST;
      const port = Number(process.env.SMTP_PORT || "587");
      const user = process.env.SMTP_USER;
      const pass = process.env.SMTP_PASS;

      if (!host || !user || !pass) {
        return NextResponse.json(
          {
            error:
              "Self-SMTP is not configured on the server (SMTP_HOST, SMTP_USER, SMTP_PASS missing in .env.local). Use Safe Ethereal Sandbox mode instead.",
          },
          { status: 400 }
        );
      }

      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 10000,
      });

      const info = await transporter.sendMail({
        from: `"${senderName || "FoundrMap Test"}" <${user}>`,
        to: testRecipientEmail,
        subject: `[FoundrMap Test for ${toPreviewName}] ${subject}`,
        text: `${body}\n\n---\n[FoundrMap Safety Guardrail: Sent only to your own test address (${testRecipientEmail}), never to ${toPreviewName}.]`,
      });

      return NextResponse.json({
        success: true,
        mode: "self_smtp",
        messageId: info.messageId,
        sentTo: testRecipientEmail,
      });
    }

    // Default: Safe Ethereal Sandbox Mode (never delivers to real founders)
    const testAccount = await getEtherealAccount();
    const transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 10000,
    });

    const slug = toPreviewName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ".")
      .replace(/^\.|\.$/g, "");

    const info = await transporter.sendMail({
      from: `"${senderName || "FoundrMap Student"}" <${testAccount.user}>`,
      to: `"${toPreviewName} (Sandbox)" <${slug || "founder"}@sandbox.ethereal.email>`,
      subject,
      text: body,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info) || null;

    return NextResponse.json({
      success: true,
      mode: "ethereal",
      messageId: info.messageId,
      previewUrl,
    });
  } catch (err) {
    console.warn("send-test-email error:", err);
    return NextResponse.json(
      {
        error:
          "Ethereal SMTP sandbox is temporarily slow or unreachable. Please retry in a few seconds.",
      },
      { status: 503 }
    );
  }
}
