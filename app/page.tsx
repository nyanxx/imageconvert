"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { CircleX, ImageDown, RefreshCcw, Trash2 } from "lucide-react";
import { BeforeAfterPreview } from "./ImageConverter/components/BeforeAfterPreview";
import { ConversionSummary } from "./ImageConverter/components/ConversionSummary";
import { Dropzone } from "./ImageConverter/components/Dropzone";
import { FileGrid } from "./ImageConverter/components/FileGrid";
import { FormatSelect } from "./ImageConverter/components/FormatSelect";
import { QualitySlider } from "./ImageConverter/components/QualitySlider";
import { ZipNameField } from "./ImageConverter/components/ZipNameField";
import { useImageConverter } from "./hooks/useImageConverter";
import { usePreviewConverter } from "./hooks/usePreviewConverter";

export default function Home() {
  const [previewId, setPreviewId] = useState<string | undefined>(undefined);
  const {
    items,
    quality,
    setQuality,
    format,
    setFormat,
    converting,
    errorMsg,
    zipName,
    setZipName,
    zipping,
    selectFiles,
    removeItem,
    clearAll,
    renameItem,
    convertAll,
    downloadAll,
  } = useImageConverter();

  const hasItems = items.length > 0;
  const hasResults = items.some((i) => i.status === "done");
  const isBatch = items.length > 1;
  const previewItem = items.find((i) => i.id === previewId);
  const doneCount = items.filter((i) => i.status === "done").length;
  const errorCount = items.filter((i) => i.status === "error").length;

  const soloItem = items.length === 1 ? items[0] : undefined;
  const { previewBlob: soloPreviewBlob } = usePreviewConverter({
    file: soloItem?.file,
    format,
    quality: quality[0],
  });

  return (
    <main className="relative flex flex-col items-center gap-8 p-10">
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className="text-3xl font-bold">Image Convert</h1>
        <p className="text-sm text-muted-foreground">
          Convert, batch, and compare images — right in your browser.
        </p>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {converting
          ? `Converting… ${doneCount + errorCount} of ${items.length} done`
          : hasItems && doneCount + errorCount === items.length && doneCount > 0
            ? `Conversion complete. ${doneCount} succeeded, ${errorCount} failed.`
            : ""}
      </p>

      {errorMsg && (
        <Alert
          variant={"destructive"}
          className="absolute top-5 right-5 w-100"
        >
          <CircleX className="-mr-1" />
          <AlertTitle>{errorMsg}</AlertTitle>
        </Alert>
      )}

      <div className="flex w-full max-w-3xl flex-col items-center gap-8">
        <Dropzone onSelect={selectFiles} hasItems={hasItems} />

        {hasItems && (
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Settings</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-end gap-4">
              <FormatSelect value={format} onChange={setFormat} />
              {isBatch && (
                <ZipNameField value={zipName} onChange={setZipName} />
              )}
              <Separator orientation="vertical" className="h-9" />
              <QualitySlider value={quality} onChange={setQuality} />
            </CardContent>
          </Card>
        )}

        <ConversionSummary
          items={items}
          targetFormat={format}
          livePreviewSize={soloPreviewBlob?.size}
        />

        <FileGrid
          items={items}
          onRemove={removeItem}
          onRename={renameItem}
          onCompare={setPreviewId}
          livePreviewSize={soloPreviewBlob?.size}
        />

        {hasItems && (
          <div className="flex items-center gap-2 rounded-xl border bg-card/95 p-3 shadow-2xl">
            <ButtonGroup>
              <Button
                type="button"
                variant="outline"
                onClick={clearAll}
                className="cursor-pointer"
              >
                <Trash2 />
                Clear All
              </Button>
              <Button
                type="button"
                onClick={() => convertAll()}
                disabled={converting}
                className="cursor-pointer font-semibold"
              >
                {converting ? (
                  <Spinner className="size-4" aria-label="Converting images" />
                ) : (
                  <RefreshCcw />
                )}
                Convert {isBatch ? "All" : "Image"}
              </Button>
            </ButtonGroup>
            <Button
              type="button"
              onClick={() => downloadAll()}
              disabled={!hasResults || zipping}
              className="cursor-pointer font-semibold"
            >
              {zipping ? (
                <Spinner className="size-4" aria-label="Zipping images" />
              ) : (
                <ImageDown />
              )}
              {isBatch ? "Download ZIP" : "Download"}
            </Button>
          </div>
        )}
      </div>

      <BeforeAfterPreview
        item={previewItem}
        format={format}
        quality={quality[0]}
        open={previewId !== undefined}
        onOpenChange={(open) => !open && setPreviewId(undefined)}
      />
    </main>
  );
}
