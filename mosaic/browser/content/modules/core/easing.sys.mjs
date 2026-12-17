// @ts-check
/**
 * @file
 * CSS-style cubic-bezier easing, for animations driven from code that must
 * keep pace with a CSS transition using the same curve. Engine-neutral.
 */

/**
 * The easing a CSS cubic-bezier(x1, y1, x2, y2) gives: progress (0 to 1)
 * for a time (0 to 1).
 *
 * @param {number} x1
 * @param {number} y1
 * @param {number} x2
 * @param {number} y2
 * @returns {(x: number) => number}
 */
function cubicBezier(x1, y1, x2, y2) {
  /**
   * @param {number} a
   * @param {number} b
   * @param {number} t
   */
  const curve = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 24; i++) {
      const v = curve(x1, x2, t);
      if (Math.abs(v - x) < 1e-4) break;
      if (v < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return curve(y1, y2, t);
  };
}

export { cubicBezier };
