import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyDomainMx } from "@/lib/email-patterns";

export const runtime = "nodejs";

const VerifyEmailSchema = z.object({
  domain: z.string().min(3, "Valid domain is required"),
  founderName: z.string().min(1, "Founder name is required"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = VerifyEmailSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid request" },
        { status: 400 }
      );
    }

    const result = await verifyDomainMx(
      parsed.data.domain,
      parsed.data.founderName
    );
    return NextResponse.json(result);
  } catch (err) {
    console.error("verify-email error:", err);
    return NextResponse.json(
      { error: "Failed to verify domain MX records" },
      { status: 500 }
    );
  }
}
