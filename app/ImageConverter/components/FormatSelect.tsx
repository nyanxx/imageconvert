"use client";

import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { canEncodeFormat } from "../canEncodeFormat";
import { FORMAT_TO_MIME } from "../formatTo";
import { ImageFormat } from "../types";

const FORMAT_OPTIONS: { value: ImageFormat; label: string }[] = [
  { value: "webp", label: "WEBP" },
  { value: "jpeg", label: "JPEG" },
  { value: "png", label: "PNG" },
  { value: "gif", label: "GIF" },
  { value: "avif", label: "AVIF" },
  { value: "bmp", label: "BMP" },
];

type FormatSelectProps = {
  value: ImageFormat;
  onChange: (format: ImageFormat) => void;
};

export function FormatSelect({ value, onChange }: FormatSelectProps) {
  const [supported, setSupported] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      FORMAT_OPTIONS.map(async (option) => {
        const ok = await canEncodeFormat(FORMAT_TO_MIME[option.value]);
        return [option.value, ok] as const;
      }),
    ).then((results) => {
      if (cancelled) return;
      setSupported(Object.fromEntries(results));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Select value={value} onValueChange={(v) => onChange(v as ImageFormat)}>
      <SelectTrigger aria-label="Convert to format">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {FORMAT_OPTIONS.map((option) => {
          const isSupported = supported[option.value] !== false;
          const item = (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={!isSupported}
            >
              {option.label}
            </SelectItem>
          );

          if (isSupported) return item;

          return (
            <Tooltip key={option.value}>
              <TooltipTrigger asChild>
                <span>{item}</span>
              </TooltipTrigger>
              <TooltipContent>Not supported in this browser</TooltipContent>
            </Tooltip>
          );
        })}
      </SelectContent>
    </Select>
  );
}
