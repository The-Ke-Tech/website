import { NextRequest, NextResponse, connection } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { isAdminRequest } from "@/lib/auth";
import Message from "@/models/Message";

export async function GET(req: NextRequest) {
  await connection();
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Not authorized" }, { status: 401 });
  await connectDB();
  const messages = await Message.find().sort({ createdAt: -1 }).limit(200).lean();
  return NextResponse.json({ messages });
}