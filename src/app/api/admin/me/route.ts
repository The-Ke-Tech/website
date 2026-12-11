import { NextRequest, NextResponse, connection } from "next/server";
import { isAdminRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  await connection();
  return NextResponse.json({ admin: isAdminRequest(req) });
}