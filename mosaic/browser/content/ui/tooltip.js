// @ts-check
/**
 * @file
 * Draws a button's hint. The main process says what it is; this lays it out
 * and reports its size, so the view can be made just big enough and placed
 * under (or over) the button, and then shows it.
 */

const tip = document.getElementById('tip');
const LONG = 160; // characters past which it's wider, to be fewer lines

hint.onShow((text, keys, below, after, direction) => {
  tip.classList.add('hidden');
  tip.classList.toggle('notice', Boolean(after));
  tip.setAttribute('role', after ? 'status' : 'tooltip');
  tip.classList.toggle('long', !after && text.length > LONG);
  const words = /** @type {HTMLElement} */ (tip.querySelector('.text'));
  words.textContent = text;
  words.dir = direction;
  tip.querySelector('.keys').textContent = keys;
  tip.querySelector('.after').textContent = after;
  // It slides in from the button's side.
  tip.style.setProperty('--from', below ? '-3px' : '3px');
  tip.style.setProperty('--origin', below ? 'top center' : 'bottom center');
  // (Hidden, it's drawn a little smaller, to come in from: its size is without that.)
  tip.style.setProperty('transform', 'none');
  const r = tip.getBoundingClientRect();
  tip.style.removeProperty('transform');
  hint.setSize(Math.ceil(r.width), Math.ceil(r.height));
});

hint.onReveal(() => {
  // A frame for the view to be in place before the fade starts.
  requestAnimationFrame(() => tip.classList.remove('hidden'));
});

hint.onHide(() => tip.classList.add('hidden'));
