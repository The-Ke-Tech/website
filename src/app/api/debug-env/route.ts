import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    hasAdminPassword: !!process.env.ADMIN_PASSWORD,
    hasAdminSecret: !!process.env.ADMIN_SECRET,
    hasMongo: !!process.env.MONGODB_URI,
    hasCloudName: !!process.env.CLOUDINARY_CLOUD_NAME,
    hasCloudKey: !!process.env.CLOUDINARY_API_KEY,
    hasCloudSecret: !!process.env.CLOUDINARY_API_SECRET,
    nodeEnv: process.env.NODE_ENV,
  });
}