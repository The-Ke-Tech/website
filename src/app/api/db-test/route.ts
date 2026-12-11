import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";

export async function GET() {
  try {
    await connectDB();

    await mongoose.connection.db!.admin().ping();
    return NextResponse.json({
      connected: true,
      database: mongoose.connection.name,
      host: mongoose.connection.host,
    });
  } catch (err) {
    return NextResponse.json(
      { connected: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
