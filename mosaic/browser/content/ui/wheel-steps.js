// @ts-check
/**
 * @file
 * The mouse wheel turned over something that goes up and down in steps (a
 * tab's volume, over its sound icon): how many steps, up (+1) or down (-1),
 * or none yet. A wheel's notch is a step; a touchpad's small movements add up
 * to one. Shared by the tab strip and the pane bars.
 */
const WheelSteps = (() => {
  const NOTCH = 40; // px of scrolling that make a step
  const PAUSE = 400; // ms without scrolling after which small movements start adding up afresh
  let rest = 0;
  let restAt = -Infinity;

  /**
   * How many steps the wheel's turning at `e` makes.
   *
   * @param {WheelEvent} e
   * @returns {number} 1 (up), -1 (down), or 0 (none yet)
   */
  return (e) => {
    const unit = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 40 : e.deltaMode === WheelEvent.DOM_DELTA_PAGE ? 800 : 1;
    const delta = e.deltaY * unit;
    if (!delta) return 0;
    if (Math.abs(delta) >= NOTCH) {
      rest = 0;
      return delta < 0 ? 1 : -1;
    }
    if (e.timeStamp - restAt > PAUSE || Math.sign(rest) !== Math.sign(delta)) rest = 0;
    restAt = e.timeStamp;
    rest += delta;
    if (Math.abs(rest) < NOTCH) return 0;
    const step = rest < 0 ? 1 : -1;
    rest = 0;
    return step;
  };
})();
