import crypto from "node:crypto";

function cfg() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) throw new Error("Cloudinary env vars are missing in .env.local");
  return { cloudName, apiKey, apiSecret };
}

function sign(params: Record<string, string | number>, secret: string) {
  const str = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto.createHash("sha1").update(str + secret).digest("hex");
}

export function uploadSignature() {
  const { cloudName, apiKey, apiSecret } = cfg();
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "portfolio";
  const signature = sign({ folder, timestamp, unique_filename: "true", use_filename: "true" }, apiSecret);
  return { cloudName, apiKey, timestamp, folder, signature };
}

export async function destroyAsset(publicId: string, resourceType: string) {
  const { cloudName, apiKey, apiSecret } = cfg();
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = sign({ public_id: publicId, timestamp }, apiSecret);
  const body = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: apiKey,
    signature,
  });
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/destroy`, {
    method: "POST",
    body,
  });
  return res.ok;
}