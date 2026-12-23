// The same painters run in a worker, or locally on context restoration
// and on browsers without transferable canvases.
export function textureSheet(width: number, height: number) {
  if (typeof document === "undefined")
    return new OffscreenCanvas(width, height);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function source(map: HTMLCanvasElement | OffscreenCanvas) {
  return "transferToImageBitmap" in map ? map.transferToImageBitmap() : map;
}
