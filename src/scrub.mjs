// Written by Thomas Conway.
// Picks the film frame whose center is closest to the pointer.
// The strip is one row of equal frames, so the math stays on the width.

export function indexFromPointer(clientX, rectLeft, rectWidth, count) {
  if (count <= 0 || rectWidth <= 0) return 0;
  const x = Math.min(rectWidth, Math.max(0, clientX - rectLeft));
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < count; i += 1) {
    const center = ((i + 0.5) / count) * rectWidth;
    const dist = Math.abs(x - center);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }
  return best;
}
