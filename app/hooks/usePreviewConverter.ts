import { useEffect, useRef, useState } from "react";
import { imageConvertPreview } from "../ImageConverter/convertImage";
import { ImageFormat } from "../ImageConverter/types";

const DEBOUNCE_MS = 130;

type UsePreviewConverterOptions = {
  file: File | undefined;
  format: ImageFormat;
  quality: number;
};

export function usePreviewConverter({
  file,
  format,
  quality,
}: UsePreviewConverterOptions) {
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(undefined);
  const [previewBlob, setPreviewBlob] = useState<Blob | undefined>(undefined);
  const [isPreviewing, setIsPreviewing] = useState(false);

  const requestTokenRef = useRef(0);
  const previewUrlRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!file) return;

    const token = ++requestTokenRef.current;

    const timer = setTimeout(async () => {
      setIsPreviewing(true);
      try {
        // No maxDimension override — full resolution, so the live estimate
        // matches what the real export (imageConvert) would produce.
        const blob = await imageConvertPreview({
          file,
          convertTo: format,
          quality,
        });

        if (requestTokenRef.current !== token) return; // stale, superseded

        if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
        const url = URL.createObjectURL(blob);
        previewUrlRef.current = url;
        setPreviewUrl(url);
        setPreviewBlob(blob);
      } catch {
        // ignore transient preview failures — the real convert path surfaces errors
      } finally {
        if (requestTokenRef.current === token) setIsPreviewing(false);
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [file, format, quality]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  return {
    previewUrl: file ? previewUrl : undefined,
    previewBlob: file ? previewBlob : undefined,
    isPreviewing,
  };
}
