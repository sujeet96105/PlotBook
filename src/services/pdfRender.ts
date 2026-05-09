import PdfPageImage from 'react-native-pdf-page-image';

export type RenderedPdfPage = {
  imageUri: string;
  width: number;
  height: number;
};

/**
 * Render a single PDF page to an image on-device.
 *
 * Notes:
 * - OpenCV needs pixels (PNG/JPEG), not the PDF itself.
 * - For map/grid detection you generally want a higher `scale` (e.g. 2-4).
 * - `page` is 0-based.
 */
export async function renderPdfPageToImage(options: {
  pdfUri: string;
  page?: number;
  scale?: number;
}): Promise<RenderedPdfPage> {
  const { pdfUri, page = 0, scale = 3 } = options;

  // Some native implementations cache temp files and benefit from open/close.
  await PdfPageImage.open(pdfUri);
  const img = await PdfPageImage.generate(pdfUri, page, scale);
  return { imageUri: img.uri, width: img.width, height: img.height };
}

