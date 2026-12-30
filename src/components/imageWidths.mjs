// Keep generated variants and source candidates identical, even for small originals.
export function imageWidths(width) {
  const candidates = width <= 720 ? [160, 240, 320, 400, 480, 640] : [400, 640, 800, 960, 1200, 1600, 1920];
  return [...candidates.filter(size => size < width), width];
}
