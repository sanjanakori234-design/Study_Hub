import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const BUCKET = "notes";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const entry = formData.get("file");

    if (!entry || typeof entry === "string") {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const file = entry as File;

    const allowedTypes = ["text/plain", "application/pdf"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: "Only .txt and .pdf files are supported." }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "File size must be under 10MB." }, { status: 400 });
    }

    // Extract text content from the file
    let extractedText = "";
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (file.type === "application/pdf") {
      const parsed = await pdfParse(buffer);
      extractedText = parsed.text;
    } else {
      extractedText = buffer.toString("utf-8");
    }

    // Upload to Supabase storage bucket "notes"
    const fileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const uploadPath = `uploads/${fileName}`;

    const uploadRes = await fetch(
      `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${uploadPath}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          "Content-Type": file.type,
          "x-upsert": "false",
        },
        body: buffer,
      }
    );

    if (!uploadRes.ok) {
      const errBody = await uploadRes.text();
      throw new Error(`Supabase upload failed: ${errBody}`);
    }

    const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${uploadPath}`;

    return NextResponse.json({
      url: publicUrl,
      path: uploadPath,
      fileName: file.name,
      extractedText: extractedText.slice(0, 10000), // cap for frontend use
      size: file.size,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function GET() {
  try {
    const listRes = await fetch(
      `${SUPABASE_URL}/storage/v1/object/list/${BUCKET}/uploads`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ limit: 50, sortBy: { column: "created_at", order: "desc" } }),
      }
    );
    const { data, error } = await supabase.storage.from(BUCKET).list("uploads", {
      limit: 50,
      sortBy: { column: "created_at", order: "desc" },
    });

    if (error) {
      throw new Error("Failed to list files");
    }

    const mapped = (data ?? []).map((f: any) => ({
      name: f.name,
      url: supabase.storage.from(BUCKET).getPublicUrl(`uploads/${f.name}`).data.publicUrl,
      created_at: f.created_at,
      size: f.metadata?.size,
    }));

    return NextResponse.json({ files: mapped });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "List failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
