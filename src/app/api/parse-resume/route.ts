import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { extractText } from "unpdf";
import { extractStructuredResume } from "@/lib/ai/provider";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

const JsonResumeSchema = z.object({
  text: z.string().min(20, "Resume text must be at least 20 characters."),
  fileName: z.string().optional(),
});

function cleanExtractedText(input: string): string {
  return input
    // Strip non-printable ASCII control chars except newline and tab
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, " ")
    // Collapse multi-column PDF horizontal spacing gaps
    .replace(/[ \t]{2,}/g, " ")
    // Trim each line and drop empty/gibberish-only lines
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join("\n")
    .trim();
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let rawText = "";
    let fileName = "pasted_resume.txt";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      const fallbackText = formData.get("text");

      if (file && file instanceof File) {
        fileName = file.name || "resume.pdf";

        if (file.size === 0) {
          return NextResponse.json(
            { error: "Uploaded file is empty." },
            { status: 400 }
          );
        }

        if (file.size > MAX_FILE_BYTES) {
          return NextResponse.json(
            { error: "File exceeds the 5 MB size limit." },
            { status: 400 }
          );
        }

        const isPdf =
          file.type === "application/pdf" ||
          fileName.toLowerCase().endsWith(".pdf");

        if (isPdf) {
          const arrayBuffer = await file.arrayBuffer();
          const bytes = new Uint8Array(arrayBuffer);
          // Verify %PDF- magic header
          const header = String.fromCharCode(...bytes.slice(0, 5));
          if (header !== "%PDF-") {
            return NextResponse.json(
              {
                error:
                  "Invalid PDF file (missing %PDF- header). Please upload a valid PDF or paste your resume text.",
              },
              { status: 400 }
            );
          }

          try {
            const result = await extractText(bytes);
            rawText = Array.isArray(result.text)
              ? result.text.join("\n")
              : String(result.text || "");
          } catch {
            return NextResponse.json(
              {
                error:
                  "Could not read this PDF (it may be encrypted or corrupted). Try pasting your resume text directly.",
              },
              { status: 400 }
            );
          }
        } else {
          rawText = await file.text();
        }
      } else if (typeof fallbackText === "string") {
        rawText = fallbackText;
      } else {
        return NextResponse.json(
          { error: "No resume file or text provided." },
          { status: 400 }
        );
      }
    } else {
      let body: unknown;
      try {
        body = await req.json();
      } catch {
        return NextResponse.json(
          { error: "Malformed JSON request body." },
          { status: 400 }
        );
      }
      const parsed = JsonResumeSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid resume payload" },
          { status: 400 }
        );
      }
      rawText = parsed.data.text;
      if (parsed.data.fileName) fileName = parsed.data.fileName;
    }

    const cleanedText = cleanExtractedText(rawText);
    if (cleanedText.length < 20) {
      return NextResponse.json(
        {
          error:
            "Could not extract enough readable text from this file. Try pasting your resume text directly.",
        },
        { status: 400 }
      );
    }

    const extracted = await extractStructuredResume(cleanedText);

    return NextResponse.json({
      fileName,
      rawResumeText: cleanedText,
      ...extracted,
    });
  } catch (err) {
    console.warn("parse-resume unexpected error:", err);
    return NextResponse.json(
      {
        error:
          "Unable to parse resume right now. Please paste your resume text directly.",
      },
      { status: 400 }
    );
  }
}
