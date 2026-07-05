import { imageConvert } from "../ImageConverter/convertImage";
import { ImageFormat } from "../ImageConverter/types";

export async function handleFile(
  file: File,
  quality: number,
  convertTo: ImageFormat,
) {
  const converted = await imageConvert({
    file,
    convertTo,
    quality,
    createAnchorTag: true,
  });

  return converted;
}
