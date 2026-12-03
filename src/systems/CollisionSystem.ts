const TWO_PI = Math.PI * 2;

function shortestAngleDistance(a: number, b: number): number {
  let diff = (a - b) % TWO_PI;
  if (diff > Math.PI) {
    diff -= TWO_PI;
  } else if (diff < -Math.PI) {
    diff += TWO_PI;
  }
  return Math.abs(diff);
}

export function isAngleInArc(
  angle: number,
  arcCenter: number,
  arcWidth: number,
): boolean {
  return shortestAngleDistance(angle, arcCenter) <= arcWidth / 2;
}
