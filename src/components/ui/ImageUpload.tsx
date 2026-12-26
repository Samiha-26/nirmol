"use client";

import React, { useRef, useState } from "react";
import { Upload, X, Loader2, Image as ImageIcon } from "lucide-react";
import toast from "react-hot-toast";
import { uploadImage } from "@/lib/api";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  folder: "categories" | "profiles" | "waste" | "proofs";
  label?: string;
  compact?: boolean;
}

export function ImageUpload({
  value,
  onChange,
  folder,
  label = "Upload Image",
  compact = false,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      toast.error("Only JPEG, PNG, and WebP images are allowed");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5MB or smaller");
      return;
    }

    setUploading(true);
    try {
      const { url } = await uploadImage(file, folder);
      onChange(url);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {value ? (
        <div className="relative inline-flex items-center gap-3 rounded-xl border border-[#e3e7e2] bg-[#f7f8f5] p-2 pr-9">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={label}
            className={compact ? "h-12 w-12 rounded-lg object-cover" : "h-20 w-28 rounded-lg object-cover"}
          />
          <div className="text-xs text-[#5a655e]">
            <p className="font-medium text-[#161b18]">Image attached</p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="text-[#063b27] underline cursor-pointer"
            >
              Replace
            </button>
          </div>
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Remove image"
            className="absolute right-2 top-2 rounded-full bg-white p-1 text-[#5a655e] shadow hover:text-red-600 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={`flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#c7d0c7] bg-[#f7f8f5] text-[#5a655e] transition hover:border-[#063b27] hover:text-[#063b27] cursor-pointer ${
            compact ? "px-3 py-2 text-xs" : "w-full px-4 py-5 text-sm"
          }`}
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[#063b27]" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              {compact ? <ImageIcon className="h-4 w-4" /> : <Upload className="h-4 w-4" />}
              <span>{label}</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
