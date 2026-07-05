import { useCallback, useEffect, useRef, useState } from "react";
import { imageConvert } from "../ImageConverter/convertImage";
import { createZipFromResults } from "../ImageConverter/createZip";
import { isImage } from "../ImageConverter/isImage";
import { runWithConcurrency } from "../ImageConverter/runWithConcurrency";
import { ConvertibleItem, ImageFormat } from "../ImageConverter/types";

const CONVERT_CONCURRENCY = 3;

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function useImageConverter() {
  const [items, setItems] = useState<ConvertibleItem[]>([]);
  const [quality, setQualityState] = useState([0.6]);
  const [format, setFormatState] = useState<ImageFormat>("webp");
  const [errorMsg, setErrorMsg] = useState("");
  const [zipName, setZipName] = useState("converted-images");
  const [zipping, setZipping] = useState(false);

  const objectUrlsRef = useRef<Map<string, string>>(new Map());
  const itemsRef = useRef<ConvertibleItem[]>(items);
  itemsRef.current = items;

  useEffect(() => {
    if (!errorMsg) return;
    const timer = setTimeout(() => setErrorMsg(""), 7000);
    return () => clearTimeout(timer);
  }, [errorMsg]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const revokeItemUrls = useCallback((item: ConvertibleItem) => {
    URL.revokeObjectURL(item.previewUrl);
    objectUrlsRef.current.delete(item.previewUrl);
    if (item.result) {
      URL.revokeObjectURL(item.result.url);
      objectUrlsRef.current.delete(item.result.url);
    }
  }, []);

  const selectFiles = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    const nextItems: ConvertibleItem[] = [];
    for (const file of fileArray) {
      try {
        await isImage(file, { maxSize: 10 });
      } catch (error) {
        setErrorMsg((error as Error).message);
        continue;
      }
      const previewUrl = URL.createObjectURL(file);
      objectUrlsRef.current.set(previewUrl, previewUrl);
      nextItems.push({
        id: makeId(),
        file,
        previewUrl,
        status: "idle",
      });
    }

    if (nextItems.length > 0) {
      setItems((prev) => [...prev, ...nextItems]);
      setErrorMsg("");
    }
  }, []);

  const removeItem = useCallback(
    (id: string) => {
      setItems((prev) => {
        const item = prev.find((i) => i.id === id);
        if (item) revokeItemUrls(item);
        return prev.filter((i) => i.id !== id);
      });
    },
    [revokeItemUrls],
  );

  const clearAll = useCallback(() => {
    setItems((prev) => {
      prev.forEach(revokeItemUrls);
      return [];
    });
  }, [revokeItemUrls]);

  const renameItem = useCallback((id: string, newBaseName: string) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, customName: newBaseName } : i)),
    );
  }, []);

  const convertOne = useCallback(
    async (id: string) => {
      const item = itemsRef.current.find((i) => i.id === id);
      if (!item) return;

      setItems((prev) =>
        prev.map((i) =>
          i.id === id ? { ...i, status: "converting", errorMsg: undefined } : i,
        ),
      );

      try {
        const { blob, anchorTag } = await imageConvert({
          file: item.file,
          convertTo: format,
          quality: quality[0],
          createAnchorTag: true,
          customName: item.customName,
        });
        const url = anchorTag!.href;
        objectUrlsRef.current.set(url, url);
        setItems((prev) =>
          prev.map((i) =>
            i.id === id
              ? {
                  ...i,
                  status: "done",
                  result: { url, blob, filename: anchorTag!.download },
                }
              : i,
          ),
        );
      } catch (error) {
        setItems((prev) =>
          prev.map((i) =>
            i.id === id
              ? { ...i, status: "error", errorMsg: (error as Error).message }
              : i,
          ),
        );
      }
    },
    [format, quality],
  );

  const convertAll = useCallback(async () => {
    setErrorMsg("");
    const currentItems = items;
    await runWithConcurrency(currentItems, CONVERT_CONCURRENCY, async (item) => {
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id
            ? { ...i, status: "converting", errorMsg: undefined }
            : i,
        ),
      );
      try {
        const { blob, anchorTag } = await imageConvert({
          file: item.file,
          convertTo: format,
          quality: quality[0],
          createAnchorTag: true,
          customName: item.customName,
        });
        const url = anchorTag!.href;
        objectUrlsRef.current.set(url, url);
        setItems((prev) =>
          prev.map((i) =>
            i.id === item.id
              ? {
                  ...i,
                  status: "done",
                  result: { url, blob, filename: anchorTag!.download },
                }
              : i,
          ),
        );
      } catch (error) {
        setItems((prev) =>
          prev.map((i) =>
            i.id === item.id
              ? { ...i, status: "error", errorMsg: (error as Error).message }
              : i,
          ),
        );
      }
    });
  }, [items, format, quality]);

  const converting = items.some((i) => i.status === "converting");

  const setFormat = useCallback((next: ImageFormat) => {
    setFormatState(next);
    setItems((prev) =>
      prev.map((i) => ({ ...i, status: "idle", result: undefined })),
    );
  }, []);

  const setQuality = useCallback((next: number[]) => {
    setQualityState(next);
    setItems((prev) =>
      prev.map((i) => ({ ...i, status: "idle", result: undefined })),
    );
  }, []);

  const download = useCallback(() => {
    const item = items[0];
    if (!item?.result) return;
    const link = document.createElement("a");
    link.href = item.result.url;
    link.download = item.result.filename;
    link.click();
  }, [items]);

  const downloadAll = useCallback(async () => {
    const doneItems = items.filter((i) => i.status === "done" && i.result);
    if (doneItems.length === 0) return;

    if (doneItems.length === 1) {
      const link = document.createElement("a");
      link.href = doneItems[0].result!.url;
      link.download = doneItems[0].result!.filename;
      link.click();
      return;
    }

    setZipping(true);
    try {
      const zipBlob = await createZipFromResults(
        doneItems.map((i) => ({
          filename: i.result!.filename,
          blob: i.result!.blob,
        })),
      );
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${zipName || "converted-images"}.zip`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setErrorMsg((error as Error).message);
    } finally {
      setZipping(false);
    }
  }, [items, zipName]);

  return {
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
    convertOne,
    convertAll,
    download,
    downloadAll,
  };
}
