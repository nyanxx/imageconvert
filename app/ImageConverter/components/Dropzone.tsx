"use client";

import { useState } from "react";
import { UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";
import { FileSelectButton } from "./FileSelectButton";

type DropzoneProps = {
  onSelect: (files: FileList) => void;
  hasItems: boolean;
};

export function Dropzone({ onSelect, hasItems }: DropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files?.length) {
          onSelect(e.dataTransfer.files);
        }
      }}
      className={cn(
        "flex w-full flex-col items-center gap-3 rounded-xl border-2 border-dashed p-10 text-center transition-colors",
        isDragging
          ? "border-primary bg-primary/5"
          : "border-border bg-card/40",
      )}
    >
      <UploadCloud className="size-10 text-muted-foreground" />
      <div>
        <p className="font-semibold">
          {hasItems ? "Add more images" : "Drop images here"}
        </p>
        <p className="text-sm text-muted-foreground">
          or click below to browse — JPEG, PNG, GIF, WEBP
        </p>
      </div>
      <FileSelectButton
        onSelect={onSelect}
        label={hasItems ? "Add More Images" : "Select Images"}
      />
    </div>
  );
}
