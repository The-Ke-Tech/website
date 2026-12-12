import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { isAdminRequest } from "@/lib/auth";
import MediaFile from "@/models/MediaFile";

function kindFrom(mime: string, name: string) {
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  if (
    mime === "application/pdf" ||
    mime.startsWith("text/") ||
    mime.includes("word") ||
    mime.includes("sheet") ||
    mime.includes("presentation") ||
    mime.includes("excel") ||
    mime.includes("powerpoint") ||
    /\.(pdf|docx?|xlsx?|pptx?|txt|md|csv)$/i.test(name)
  )
    return "document";
  return "other";
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const kind = req.nextUrl.searchParams.get("kind");
    const files = await MediaFile.find(kind ? { kind } : {})
      .sort({ createdAt: -1 })
      .select("-__v")
      .lean();
    return NextResponse.json({ files });
  } catch (err) {
    console.error("GET /api/files failed:", err);
    return NextResponse.json({ error: "Failed to load files" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Not authorized" }, { status: 401 });
  }

  const b = await req.json().catch(() => null);
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;

  if (
    !b ||
    !cloud ||
    typeof b.url !== "string" ||
    !b.url.startsWith(`https://res.cloudinary.com/${cloud}/`) ||
    typeof b.publicId !== "string" ||
    !["image", "video", "raw"].includes(b.resourceType)
  ) {
    return NextResponse.json({ error: "Invalid file data." }, { status: 400 });
  }

  try {
    const filename = String(b.filename ?? "file");
    const mimeType = String(b.mimeType || "application/octet-stream");

    await connectDB();

    const doc = await MediaFile.create({
      title: String(b.title ?? "").trim() || filename,
      description: String(b.description ?? "").trim(),
      category: String(b.category ?? "").trim() || "general",
      kind: kindFrom(mimeType, filename),
      filename,
      mimeType,
      size: Number(b.size) || 0,
      url: b.url,
      publicId: b.publicId,
      resourceType: b.resourceType,
    });

    return NextResponse.json({ file: doc }, { status: 201 });
  } catch (err) {
    console.error("Save metadata failed:", err);
    return NextResponse.json({ error: "Could not save file record." }, { status: 500 });
  }
}