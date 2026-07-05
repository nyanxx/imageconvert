import { CircleCheck, CircleX, Columns2, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatBytes } from "@/lib/utils";
import { ConvertibleItem } from "../types";

type FileGridProps = {
  items: ConvertibleItem[];
  onRemove: (id: string) => void;
  onRename: (id: string, newBaseName: string) => void;
  onCompare: (id: string) => void;
  /** Live, debounced size estimate — only meaningful for the single-item case. */
  livePreviewSize?: number;
};

function StatusBadge({ item }: { item: ConvertibleItem }) {
  switch (item.status) {
    case "converting":
      return (
        <Badge variant="secondary" className="gap-1">
          <Spinner className="size-3" /> Converting
        </Badge>
      );
    case "done":
      return (
        <Badge variant="secondary" className="gap-1 text-green-600">
          <CircleCheck className="size-3" /> Done
        </Badge>
      );
    case "error":
      return (
        <Badge variant="destructive" className="gap-1">
          <CircleX className="size-3" /> Error
        </Badge>
      );
    default:
      return <Badge variant="outline">Idle</Badge>;
  }
}

function sizeLabel(item: ConvertibleItem, livePreviewSize?: number) {
  if (item.result) return `→ ${formatBytes(item.result.blob.size)}`;
  if (livePreviewSize !== undefined) return `→ ~${formatBytes(livePreviewSize)}`;
  return "";
}

function ItemActions({
  item,
  onCompare,
  onRemove,
}: {
  item: ConvertibleItem;
  onCompare: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="absolute top-2 right-2 flex gap-1">
      <Button
        type="button"
        variant="secondary"
        size="icon"
        className="size-7 cursor-pointer"
        onClick={() => onCompare(item.id)}
        aria-label={`Compare ${item.file.name}`}
      >
        <Columns2 className="size-3.5" />
      </Button>
      <Button
        type="button"
        variant="destructive"
        size="icon"
        className="size-7 cursor-pointer"
        onClick={() => onRemove(item.id)}
        aria-label={`Remove ${item.file.name}`}
      >
        <Trash2 className="size-3.5" />
      </Button>
    </div>
  );
}

function RenameField({
  item,
  onRename,
  className,
}: {
  item: ConvertibleItem;
  onRename: (id: string, newBaseName: string) => void;
  className?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Input
          value={item.customName ?? ""}
          placeholder={item.file.name.replace(/\.[^.]+$/, "")}
          onChange={(e) => onRename(item.id, e.target.value)}
          className={className}
          aria-label={`Rename ${item.file.name}`}
        />
      </TooltipTrigger>
      <TooltipContent>{item.file.name}</TooltipContent>
    </Tooltip>
  );
}

export function FileGrid({
  items,
  onRemove,
  onRename,
  onCompare,
  livePreviewSize,
}: FileGridProps) {
  if (items.length === 0) return null;

  if (items.length === 1) {
    const item = items[0];
    return (
      <Card className="w-full overflow-hidden">
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="relative w-full sm:w-64 sm:shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.previewUrl}
              alt={item.file.name}
              className="h-64 w-full rounded-md object-cover"
            />
            <ItemActions item={item} onCompare={onCompare} onRemove={onRemove} />
          </div>

          <div className="flex flex-1 flex-col gap-3">
            <RenameField item={item} onRename={onRename} />

            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                {formatBytes(item.file.size)}{" "}
                {sizeLabel(item, livePreviewSize)}
              </span>
              <StatusBadge item={item} />
            </div>

            {item.status === "error" && item.errorMsg && (
              <p className="text-xs text-destructive">{item.errorMsg}</p>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <Card key={item.id} className="overflow-hidden">
          <CardContent className="flex flex-col gap-3">
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.previewUrl}
                alt={item.file.name}
                className="h-40 w-full rounded-md object-cover"
              />
              <ItemActions item={item} onCompare={onCompare} onRemove={onRemove} />
            </div>

            <RenameField item={item} onRename={onRename} className="text-sm" />

            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {formatBytes(item.file.size)} {sizeLabel(item)}
              </span>
              <StatusBadge item={item} />
            </div>

            {item.status === "error" && item.errorMsg && (
              <p className="text-xs text-destructive">{item.errorMsg}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
