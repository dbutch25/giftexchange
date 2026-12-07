"use client";
import { useId, useState } from "react";
import Image from "next/image";
import { ImageUp, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getUploadSignature } from "../actions";

const MAX_BYTES = 8 * 1024 * 1024;

/** Uploads straight to Cloudinary, then stores the URL in a hidden input for the form. */
export function ImageField({ name, label, defaultValue }: { name: string; label: string; defaultValue: string }) {
  const [url, setUrl] = useState(defaultValue);
  const [uploading, setUploading] = useState(false);
  const inputId = useId();

  async function upload(file: File) {
    if (!file.type.startsWith("image/")) return toast.error("Choose an image file.");
    if (file.size > MAX_BYTES) return toast.error("Images must be under 8 MB.");
    setUploading(true);
    try {
      const sig = await getUploadSignature();
      const body = new FormData();
      body.append("file", file);
      body.append("api_key", sig.apiKey);
      body.append("timestamp", String(sig.timestamp));
      body.append("signature", sig.signature);
      body.append("folder", sig.folder);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error?.message ?? "Upload failed");
      setUrl(json.secure_url as string);
      toast.success("Uploaded — publish to make it live.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">{label}</span>
      <input type="hidden" name={name} value={url} />
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex h-28 w-44 items-center justify-center overflow-hidden rounded-xl border border-border bg-card">
          {url ? (
            <Image src={url} alt={`${label} preview`} fill className="object-cover" sizes="176px" />
          ) : (
            <span className="text-xs text-muted-foreground">No image</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <label htmlFor={inputId} className="cursor-pointer">
              {uploading ? <Loader2 className="animate-spin" aria-hidden="true" /> : <ImageUp aria-hidden="true" />}
              {url ? "Replace" : "Upload"}
            </label>
          </Button>
          <input
            id={inputId}
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={uploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
              e.target.value = "";
            }}
          />
          {url ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => setUrl("")}>
              <X aria-hidden="true" /> Remove
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
