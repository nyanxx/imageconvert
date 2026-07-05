import { ArrowRight } from "lucide-react";
import { formatBytes } from "@/lib/utils";
import { ConvertibleItem, ImageFormat } from "../types";

type ConversionSummaryProps = {
  items: ConvertibleItem[];
  targetFormat: ImageFormat;
  /** Live, debounced size estimate for the single-item case (Phase 2 preview pipeline). */
  livePreviewSize?: number;
};

function convertedSizeLabel(item: ConvertibleItem, livePreviewSize?: number) {
  if (item.result) return formatBytes(item.result.blob.size);
  if (livePreviewSize !== undefined) return `~${formatBytes(livePreviewSize)}`;
  return "—";
}

export function ConversionSummary({
  items,
  targetFormat,
  livePreviewSize,
}: ConversionSummaryProps) {
  if (items.length === 0) return null;

  if (items.length === 1) {
    const item = items[0];
    return (
      <div className="flex flex-wrap items-center justify-center gap-3 font-bold">
        <p>
          <span className="uppercase">{item.file.type.split("/")[1]}</span>{" "}
          <span className="font-normal text-muted-foreground">
            ({formatBytes(item.file.size)})
          </span>
        </p>
        <ArrowRight className="size-4 text-muted-foreground" />
        <p>
          <span className="uppercase">{targetFormat}</span>{" "}
          <span className="font-normal text-muted-foreground">
            ({convertedSizeLabel(item, livePreviewSize)})
          </span>
        </p>
      </div>
    );
  }

  const totalOriginal = items.reduce((sum, i) => sum + i.file.size, 0);
  const doneItems = items.filter((i) => i.status === "done" && i.result);
  const totalConverted = doneItems.reduce(
    (sum, i) => sum + i.result!.blob.size,
    0,
  );
  const errorCount = items.filter((i) => i.status === "error").length;

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 font-bold">
      <p>
        <span>{items.length} files</span>{" "}
        <span className="font-normal text-muted-foreground">
          ({formatBytes(totalOriginal)})
        </span>
      </p>
      <ArrowRight className="size-4 text-muted-foreground" />
      <p>
        <span className="uppercase">{targetFormat}</span>{" "}
        <span className="font-normal text-muted-foreground">
          ({doneItems.length > 0 ? formatBytes(totalConverted) : "—"}
          {doneItems.length > 0 && `, ${doneItems.length}/${items.length} done`}
          )
        </span>
      </p>
      {errorCount > 0 && (
        <p className="font-normal text-destructive">
          {errorCount} failed
        </p>
      )}
    </div>
  );
}
