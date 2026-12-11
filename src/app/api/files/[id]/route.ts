import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { isAdminRequest } from "@/lib/auth";
import { destroyAsset } from "@/lib/cloudinary";
import MediaFile from "@/models/MediaFile";

type Ctx = { params: Promise<{ id: string }> };
type Doc = { publicId: string; resourceType: string };

export async function DELETE(req: NextRequest, { params }: Ctx) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Not authorized" }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  await connectDB();
  const doc = (await MediaFile.findById(id).lean()) as Doc | null;
  if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const removed = await destroyAsset(doc.publicId, doc.resourceType).catch(() => false);
  if (!removed) return NextResponse.json({ error: "Could not delete from Cloudinary." }, { status: 502 });

  await MediaFile.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}