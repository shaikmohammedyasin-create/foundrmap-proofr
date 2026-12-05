import { NextResponse } from "next/server";
import startups from "@/data/indian_startups.json";
import { detectActiveAIMode } from "@/lib/ai/provider";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    aiMode: detectActiveAIMode(),
    startupCount: startups.length,
  });
}
