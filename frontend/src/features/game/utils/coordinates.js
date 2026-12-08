export function getNormalizedCoordinates(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  const rawX = ((e.clientX - rect.left) / rect.width) * 100;
  const rawY = ((e.clientY - rect.top) / rect.height) * 100;

  const x = Number(Math.min(100, Math.max(0, rawX)).toFixed(2));
  const y = Number(Math.min(100, Math.max(0, rawY)).toFixed(2));
    console.log(typeof x);
    console.log(typeof y);
    
  return { x, y };
}