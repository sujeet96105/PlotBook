import RNFS from 'react-native-fs';
import {
  OpenCV,
  ObjectType,
  ColorConversionCodes,
  DataTypes,
  RetrievalModes,
  ContourApproximationModes,
  AdaptiveThresholdTypes,
  ThresholdTypes,
  BorderTypes,
  MorphShapes,
  MorphTypes,
  FloodFillFlags,
} from 'react-native-fast-opencv';

export interface ExtractedPlot {
  plotNumber: string;
  length: string;
  width: string;
  unit: 'feet' | 'meter';
  boundaryCoordinates: { x: number; y: number }[];
}

function buildPointVector(coords: { x: number; y: number }[]) {
  const pv = OpenCV.createObject(ObjectType.PointVector);
  for (const c of coords) {
    const p = OpenCV.createObject(ObjectType.Point, Math.round(c.x), Math.round(c.y));
    OpenCV.addObjectToVector(pv, p);
  }
  return pv;
}

type RectPx = { x: number; y: number; w: number; h: number };

function rectIoU(a: RectPx, b: RectPx): number {
  const ax2 = a.x + a.w;
  const ay2 = a.y + a.h;
  const bx2 = b.x + b.w;
  const by2 = b.y + b.h;

  const ix1 = Math.max(a.x, b.x);
  const iy1 = Math.max(a.y, b.y);
  const ix2 = Math.min(ax2, bx2);
  const iy2 = Math.min(ay2, by2);

  const iw = Math.max(0, ix2 - ix1);
  const ih = Math.max(0, iy2 - iy1);
  const inter = iw * ih;
  if (inter <= 0) return 0;

  const union = a.w * a.h + b.w * b.h - inter;
  return union <= 0 ? 0 : inter / union;
}

/**
 * Detects closed regions on a colony map using OpenCV (adaptive threshold + contours).
 * Dimensions are approximate (bounding box in map pixel space); users should verify before saving.
 */
export async function extractPlotsFromBlueprint(
  imagePath: string,
  targetWidth: number,
  targetHeight: number,
  options?: { debug?: boolean; debugDir?: string },
): Promise<ExtractedPlot[]> {
  const b64 = await RNFS.readFile(imagePath, 'base64');
  const src = OpenCV.base64ToMat(b64);

  try {
    const meta = OpenCV.toJSValue(src);
    const rows = meta.rows;
    const cols = meta.cols;
    const imageArea = rows * cols;
    // These maps are grid-heavy; plots are relatively small vs whole image.
    const minArea = Math.max(imageArea * 0.00015, 250); // allow small plots
    const maxArea = imageArea * 0.02; // avoid selecting the whole layout region

    const gray = OpenCV.createObject(ObjectType.Mat, rows, cols, DataTypes.CV_8UC1);
    OpenCV.invoke('cvtColor', src, gray, ColorConversionCodes.COLOR_BGR2GRAY);

    const blurred = OpenCV.createObject(ObjectType.Mat, rows, cols, DataTypes.CV_8UC1);
    OpenCV.invoke('medianBlur', gray, blurred, 3);

    // 1) Convert to binary where dark ink (grid + text) becomes white.
    // Using Otsu is important for scanned/varied lighting.
    const ink = OpenCV.createObject(ObjectType.Mat, rows, cols, DataTypes.CV_8UC1);
    OpenCV.invoke(
      'threshold',
      blurred,
      ink,
      0,
      255,
      ThresholdTypes.THRESH_BINARY_INV + ThresholdTypes.THRESH_OTSU,
    );

    // 2) Extract long horizontal & vertical lines (suppresses small text like 30', 60').
    // If these are too small, broken grid lines won't be repaired and plots merge into one region.
    // If too large, slanted/short boundary segments near edges can be lost.
    const hLen = Math.max(18, Math.min(120, Math.floor(cols / 22)));
    const vLen = Math.max(18, Math.min(120, Math.floor(rows / 22)));

    const hKernel = OpenCV.invoke(
      'getStructuringElement',
      MorphShapes.MORPH_RECT,
      OpenCV.createObject(ObjectType.Size, hLen, 1),
    );
    const vKernel = OpenCV.invoke(
      'getStructuringElement',
      MorphShapes.MORPH_RECT,
      OpenCV.createObject(ObjectType.Size, 1, vLen),
    );

    const anchor = OpenCV.createObject(ObjectType.Point, -1, -1);
    const borderVal = OpenCV.invoke('morphologyDefaultBorderValue');

    const hLines = OpenCV.createObject(ObjectType.Mat, rows, cols, DataTypes.CV_8UC1);
    const vLines = OpenCV.createObject(ObjectType.Mat, rows, cols, DataTypes.CV_8UC1);

    // Open = erode then dilate with line kernels.
    OpenCV.invoke(
      'morphologyEx',
      ink,
      hLines,
      MorphTypes.MORPH_OPEN,
      hKernel,
      anchor,
      1,
      BorderTypes.BORDER_CONSTANT,
      borderVal,
    );
    OpenCV.invoke(
      'morphologyEx',
      ink,
      vLines,
      MorphTypes.MORPH_OPEN,
      vKernel,
      anchor,
      1,
      BorderTypes.BORDER_CONSTANT,
      borderVal,
    );

    // Repair small breaks in lines (common even on "clear" maps due to compression/scanning).
    const joinKernel = OpenCV.invoke(
      'getStructuringElement',
      MorphShapes.MORPH_RECT,
      OpenCV.createObject(ObjectType.Size, 3, 3),
    );
    const hJoined = OpenCV.createObject(ObjectType.Mat, rows, cols, DataTypes.CV_8UC1);
    const vJoined = OpenCV.createObject(ObjectType.Mat, rows, cols, DataTypes.CV_8UC1);
    OpenCV.invoke(
      'morphologyEx',
      hLines,
      hJoined,
      MorphTypes.MORPH_CLOSE,
      joinKernel,
      anchor,
      1,
      BorderTypes.BORDER_CONSTANT,
      borderVal,
    );
    OpenCV.invoke(
      'morphologyEx',
      vLines,
      vJoined,
      MorphTypes.MORPH_CLOSE,
      joinKernel,
      anchor,
      1,
      BorderTypes.BORDER_CONSTANT,
      borderVal,
    );

    // 3) Combine into a grid mask.
    const grid = OpenCV.createObject(ObjectType.Mat, rows, cols, DataTypes.CV_8UC1);
    OpenCV.invoke('bitwise_or', hJoined, vJoined, grid);

    // Make the grid a bit thicker so cells become properly closed shapes.
    const gridThick = OpenCV.createObject(ObjectType.Mat, rows, cols, DataTypes.CV_8UC1);
    OpenCV.invoke(
      'morphologyEx',
      grid,
      gridThick,
      MorphTypes.MORPH_DILATE,
      joinKernel,
      anchor,
      1,
      BorderTypes.BORDER_CONSTANT,
      borderVal,
    );

    // 4) Invert grid to get plot-cells as white blobs.
    const cells = OpenCV.createObject(ObjectType.Mat, rows, cols, DataTypes.CV_8UC1);
    OpenCV.invoke('bitwise_not', gridThick, cells);

    // 5) Remove outside background (huge connected component) via flood fill from (0,0).
    // After this, only enclosed cells remain white.
    const floodMask = OpenCV.createObject(
      ObjectType.Mat,
      rows + 2,
      cols + 2,
      DataTypes.CV_8UC1,
    );
    const seed = OpenCV.createObject(ObjectType.Point, 0, 0);
    const rectOut = OpenCV.createObject(ObjectType.Rect, 0, 0, 0, 0);
    const zero = OpenCV.createObject(ObjectType.Scalar, 0, 0, 0, 0);
    OpenCV.invoke(
      'floodFill',
      cells,
      floodMask,
      seed,
      zero,
      rectOut,
      zero,
      zero,
      FloodFillFlags.FLOODFILL_FIXED_RANGE + 4,
    );

    // 6) Clean cell blobs a bit (reduce merged blobs from minor gaps).
    const smallKernel = joinKernel;
    const cleaned = OpenCV.createObject(ObjectType.Mat, rows, cols, DataTypes.CV_8UC1);
    OpenCV.invoke(
      'morphologyEx',
      cells,
      cleaned,
      MorphTypes.MORPH_OPEN,
      smallKernel,
      anchor,
      1,
      BorderTypes.BORDER_CONSTANT,
      borderVal,
    );

    if (options?.debug) {
      const dir = options.debugDir ?? `${RNFS.DocumentDirectoryPath}/opencv_debug`;
      await RNFS.mkdir(dir);
      // Save intermediates so we can see exactly which stage is failing.
      OpenCV.saveMatToFile(ink, `${dir}/01_ink.png`, 'png', 1);
      OpenCV.saveMatToFile(hJoined, `${dir}/02_h.png`, 'png', 1);
      OpenCV.saveMatToFile(vJoined, `${dir}/03_v.png`, 'png', 1);
      OpenCV.saveMatToFile(gridThick, `${dir}/04_grid.png`, 'png', 1);
      OpenCV.saveMatToFile(cells, `${dir}/05_cells.png`, 'png', 1);
      OpenCV.saveMatToFile(cleaned, `${dir}/06_cleaned.png`, 'png', 1);
    }

    const contours = OpenCV.createObject(ObjectType.PointVectorOfVectors);
    OpenCV.invoke(
      'findContours',
      cleaned,
      contours,
      RetrievalModes.RETR_EXTERNAL,
      ContourApproximationModes.CHAIN_APPROX_SIMPLE,
    );

    const { array: contourList } = OpenCV.toJSValue(contours);
    const scaleX = targetWidth / cols;
    const scaleY = targetHeight / rows;

    const candidates: {
      area: number;
      rect: RectPx;
      corners: { x: number; y: number }[];
    }[] = [];

    for (const pts of contourList) {
      if (pts.length < 3) {
        continue;
      }
      const pv = buildPointVector(pts);

      const { value: area } = OpenCV.invoke('contourArea', pv, false);
      if (area < minArea || area > maxArea) {
        continue;
      }

      const rect = OpenCV.toJSValue(OpenCV.invoke('boundingRect', pv));
      if (rect.width < 10 || rect.height < 10) {
        continue;
      }

      const ratio = rect.width / rect.height;
      const ratioInv = rect.height / rect.width;
      if (ratio > 12 || ratioInv > 12) {
        continue;
      }

      const rectPx: RectPx = { x: rect.x, y: rect.y, w: rect.width, h: rect.height };

      // De-dup: skip boxes that heavily overlap a larger one.
      let overlaps = false;
      for (const prev of candidates) {
        if (rectIoU(prev.rect, rectPx) > 0.9) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) {
        continue;
      }

      const x0 = rectPx.x;
      const y0 = rectPx.y;
      const x1 = rectPx.x + rectPx.w;
      const y1 = rectPx.y + rectPx.h;

      candidates.push({
        area,
        rect: rectPx,
        corners: [
          { x: x0 * scaleX, y: y0 * scaleY },
          { x: x1 * scaleX, y: y0 * scaleY },
          { x: x1 * scaleX, y: y1 * scaleY },
          { x: x0 * scaleX, y: y1 * scaleY },
        ],
      });
    }

    candidates.sort((a, b) => b.area - a.area);
    const maxPlots = 150;
    const selected = candidates.slice(0, maxPlots);

    return selected.map((c, i) => ({
      plotNumber: `Plot ${i + 1}`,
      length: String(Math.max(1, Math.round(c.rect.w * scaleX))),
      width: String(Math.max(1, Math.round(c.rect.h * scaleY))),
      unit: 'feet' as const,
      boundaryCoordinates: c.corners,
    }));
  } finally {
    OpenCV.clearBuffers();
  }
}
