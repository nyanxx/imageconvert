"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { usePreviewConverter } from "../../hooks/usePreviewConverter";
import { ConvertibleItem, ImageFormat } from "../types";

type FullscreenPanel = "original" | "preview";

type BeforeAfterPreviewProps = {
  item: ConvertibleItem | undefined;
  format: ImageFormat;
  quality: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function Panel({
  label,
  src,
  alt,
  isLoading,
  onExpand,
}: {
  label: string;
  src: string | undefined;
  alt: string;
  isLoading?: boolean;
  onExpand: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <div className="relative flex max-h-[60vh] min-h-48 items-center justify-center rounded-md bg-muted">
        {isLoading && (
          <Spinner className="absolute size-6" aria-label="Generating preview" />
        )}
        {src && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alt}
              className="max-h-[60vh] w-full rounded-md object-contain"
            />
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="absolute top-2 right-2 size-7 cursor-pointer"
              onClick={onExpand}
              aria-label={`View ${label} fullscreen`}
            >
              <Expand className="size-3.5" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export function BeforeAfterPreview({
  item,
  format,
  quality,
  open,
  onOpenChange,
}: BeforeAfterPreviewProps) {
  const [fullscreenPanel, setFullscreenPanel] = useState<
    FullscreenPanel | undefined
  >(undefined);

  const { previewUrl, isPreviewing } = usePreviewConverter({
    file: open ? item?.file : undefined,
    format,
    quality,
  });

  const panelSrc: Record<FullscreenPanel, string | undefined> = {
    original: item?.previewUrl,
    preview: previewUrl,
  };
  const panelLabel: Record<FullscreenPanel, string> = {
    original: "Original",
    preview: `${format.toUpperCase()} preview`,
  };

  useEffect(() => {
    if (!fullscreenPanel) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreenPanel(undefined);
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        setFullscreenPanel((p) => (p === "original" ? "preview" : "original"));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fullscreenPanel]);

  // Closing the dialog (via its own X, overlay click, or Esc) must also
  // drop any open fullscreen view — otherwise the stale panel survives and
  // reopening the dialog immediately shows fullscreen again instead of the
  // compare dialog.
  const handleOpenChange = (next: boolean) => {
    if (!next) setFullscreenPanel(undefined);
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {/*
        Fullscreen is implemented by resizing DialogContent itself to cover
        the viewport (rather than nesting a "fixed inset-0" overlay inside
        it) — DialogContent centers itself via a CSS transform, and any
        `position: fixed` descendant of a transformed ancestor is positioned
        relative to *that ancestor's box*, not the real viewport, which is
        why a nested overlay only ever filled the dialog's own box instead
        of the screen. Resizing Content itself sidesteps that entirely and
        keeps every click genuinely inside Radix's dialog, so closing
        fullscreen never triggers the dialog's own "outside click" dismissal.
      */}
      <DialogContent
        showCloseButton={!fullscreenPanel}
        className={cn(
          "sm:max-w-5xl",
          fullscreenPanel &&
            "top-0 left-0 h-screen max-h-none w-screen max-w-none translate-x-0 translate-y-0 gap-0 rounded-none bg-black p-0 sm:max-w-none",
        )}
      >
        {fullscreenPanel ? (
          <div className="relative flex h-full w-full items-center justify-center">
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="absolute top-5 right-5 cursor-pointer"
              onClick={() => setFullscreenPanel(undefined)}
              aria-label="Close fullscreen"
            >
              <X />
            </Button>

            <p className="absolute top-5 left-5 text-sm font-medium text-white/80">
              {panelLabel[fullscreenPanel]}
            </p>

            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="absolute top-1/2 left-5 -translate-y-1/2 cursor-pointer"
              onClick={() =>
                setFullscreenPanel((p) =>
                  p === "original" ? "preview" : "original",
                )
              }
              aria-label="Show previous image"
            >
              <ChevronLeft />
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="absolute top-1/2 right-5 -translate-y-1/2 cursor-pointer"
              onClick={() =>
                setFullscreenPanel((p) =>
                  p === "original" ? "preview" : "original",
                )
              }
              aria-label="Show next image"
            >
              <ChevronRight />
            </Button>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={panelSrc[fullscreenPanel]}
              alt="Fullscreen preview"
              className="max-h-full max-w-full object-contain"
            />
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{item?.file.name ?? "Preview"}</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Panel
                label="Original"
                src={panelSrc.original}
                alt={item?.file.name ?? "original"}
                onExpand={() => setFullscreenPanel("original")}
              />
              <Panel
                label={panelLabel.preview}
                src={panelSrc.preview}
                alt={`${item?.file.name ?? "image"} preview`}
                isLoading={isPreviewing}
                onExpand={() => setFullscreenPanel("preview")}
              />
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
