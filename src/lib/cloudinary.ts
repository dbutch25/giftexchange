import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { env } from "@/lib/env";

/** Signature for a direct browser → Cloudinary upload, so files never pass through our server. */
export function signUpload(folder: string) {
  const e = env();
  if (!e.CLOUDINARY_CLOUD_NAME || !e.CLOUDINARY_API_KEY || !e.CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary isn't configured. Set the CLOUDINARY_* environment variables.");
  }
  const timestamp = Math.round(Date.now() / 1000);
  const params = { timestamp, folder };
  const signature = cloudinary.utils.api_sign_request(params, e.CLOUDINARY_API_SECRET);
  return { signature, timestamp, folder, apiKey: e.CLOUDINARY_API_KEY, cloudName: e.CLOUDINARY_CLOUD_NAME };
}
