import { NextRequest, NextResponse } from "next/server";
import { Client } from "@gradio/client";

export const runtime = "nodejs";
export const maxDuration = 120; // 2-minute timeout for AI processing

function extractOutputUrl(value: unknown): string | null {
  if (typeof value === "string") {
    return value.startsWith("http") || value.startsWith("data:") ? value : null;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const output = extractOutputUrl(item);
      if (output) return output;
    }
    return null;
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    for (const key of ["url", "path", "image", "generated_image", "output", "outputs", "data"]) {
      if (key in record) {
        const output = extractOutputUrl(record[key]);
        if (output) return output;
      }
    }
  }

  return null;
}

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const personFile = form.get("person") as File | null;
    const garmentUrl = form.get("garmentUrl") as string | null;

    if (!personFile) {
      return NextResponse.json({ error: "No person image provided" }, { status: 400 });
    }
    if (!garmentUrl) {
      return NextResponse.json({ error: "No garment image URL provided" }, { status: 400 });
    }

    // Fetch garment image as blob
    const garmentResp = await fetch(garmentUrl);
    if (!garmentResp.ok) {
      return NextResponse.json({ error: "Could not fetch garment image" }, { status: 400 });
    }
    const garmentBlob = await garmentResp.blob();
    const garmentType = garmentResp.headers.get("content-type") ?? garmentBlob.type ?? "image/png";
    const garmentFile = new File([garmentBlob], "garment-image", { type: garmentType });

    const client = await Client.connect("Kwai-Kolors/Kolors-Virtual-Try-On");
    const result = await client.predict("/tryon", [personFile, garmentFile]);
    const outputUrl = extractOutputUrl(result.data);

    if (!outputUrl) {
      return NextResponse.json({ error: "No output image returned from AI model" }, { status: 500 });
    }

    return NextResponse.json({ resultUrl: outputUrl });
  } catch (err) {
    console.error("[TryOn API Error]", err);
    const message = err instanceof Error ? err.message : "AI processing failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
