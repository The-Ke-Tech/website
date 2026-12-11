import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { uploadSignature } from "@/lib/cloudinary";

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Not authorized" }, { status: 401 });
  try {
    return NextResponse.json(uploadSignature());
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Signing failed" }, { status: 500 });
  }
}