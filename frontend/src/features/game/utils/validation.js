import { locations } from "../../data/mockTargets.js";

const DEFAULT_TOLERANCE_MARGIN = 5;

export function isWithinTolerance({
  clickPos,
  id,
  toleranceMargin = DEFAULT_TOLERANCE_MARGIN,
}) {
  if (
    typeof clickPos?.x !== "number" ||
    typeof clickPos?.y !== "number" ||
    id == null
  ) {
    return false;
  }

  const targetPos = locations.find((location) => location.id === id);
  if (!targetPos) {
    return false;
  }

  const horizontalGap = Math.abs(clickPos.x - targetPos.x);
  const verticalGap = Math.abs(clickPos.y - targetPos.y);

  return horizontalGap <= toleranceMargin && verticalGap <= toleranceMargin;
}