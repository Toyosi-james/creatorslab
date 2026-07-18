"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ImageIcon, Film, Upload, X } from "lucide-react";

import { cn } from "@/lib/cn";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime";
const MAX_BYTES = 50 * 1024 * 1024;

function getMediaType(file) {
  if (file.type.startsWith("video/")) return "video";
  if (file.type.startsWith("image/")) return "image";
  return null;
}

export function MediaUpload({ file, previewUrl, mediaType, onSelect, onClear, className }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  const handleFile = useCallback(
    (nextFile) => {
      setError("");
      if (!nextFile) return;

      const type = getMediaType(nextFile);
      if (!type) {
        setError("Please upload an image (JPG, PNG, WebP, GIF) or video (MP4, WebM).");
        return;
      }
      if (nextFile.size > MAX_BYTES) {
        setError("File is too large. Maximum size is 50 MB.");
        return;
      }

      const url = URL.createObjectURL(nextFile);
      onSelect({ file: nextFile, previewUrl: url, mediaType: type });
    },
    [onSelect],
  );

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function onDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) handleFile(dropped);
  }

  if (file && previewUrl) {
    return (
      <div className={cn("relative overflow-hidden rounded-xl border border-border/60 bg-card/50 shadow-card", className)}>
        {mediaType === "video" ? (
          <video
            src={previewUrl}
            controls
            className="max-h-72 w-full object-contain bg-black"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Upload preview"
            className="max-h-72 w-full object-contain"
          />
        )}
        <div className="flex items-center justify-between border-t border-border px-3 py-2.5 sm:px-4 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 text-[11px] text-muted-foreground sm:text-xs">
            {mediaType === "video" ? (
              <Film className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <ImageIcon className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="truncate">{file.name}</span>
          </div>
          <button
            type="button"
            onClick={onClear}
            className="rounded-md p-1 text-muted-foreground hover:text-foreground"
            aria-label="Remove file"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-8 text-center transition-colors sm:px-6 sm:py-10",
          isDragging
            ? "border-accent/40 bg-accent-subtle/40"
            : "border-border/50 bg-card/30 hover:border-accent/25",
        )}
      >
        <Upload className="mb-2 h-5 w-5 text-muted-foreground sm:h-6 sm:w-6" />
        <p className="text-xs text-muted-foreground sm:text-sm">Drop media or click to upload</p>
        <p className="mt-1 text-[11px] text-muted-foreground/70 sm:text-xs">Up to 50 MB</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => {
          const picked = e.target.files?.[0];
          if (picked) handleFile(picked);
          e.target.value = "";
        }}
      />
      {error ? <p className="mt-2 text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
