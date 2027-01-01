// CSS translate keeps the pixel art independent of GSAP's entrance transform.
const byte = document.querySelector(".byte");
const hero = byte.closest(".hero");
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
let left, right, drag;
let x = 0, anchor = 0, offset = 0, frame = 0, last = 0;
// Directly served HTML cannot resolve npm imports. Keep the same easing there.
let damp = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));
import("three/src/math/MathUtils.js")
  .then((math) => { damp = math.damp; })
  .catch(() => { /* Standalone fallback above. */ });

byte.tabIndex = 0;
byte.setAttribute("role", "slider");
byte.setAttribute("aria-label", "Posição do Byte no terraço");
byte.title = "Arraste o Byte ou use as setas. Esc para voltar.";

function clamp(value) {
  return Math.max(left, Math.min(value, right));
}

function draw(value) {
  x = value;
  byte.style.translate = x + "px";
}

function tick(now) {
  frame = 0;
  const target = clamp(anchor + offset);
  const dt = Math.min((now - last) / 1000, 0.06);
  last = now;
  if (!motion.matches || Math.abs(target - x) < 0.2) {
    draw(target);
    return;
  }
  draw(damp(x, target, 12, dt));
  frame = requestAnimationFrame(tick);
}

function move(value) {
  anchor = clamp(value);
  const percent = Math.round(100 * (anchor - left) / Math.max(1, right - left));
  byte.setAttribute("aria-valuenow", String(percent));
  cancelAnimationFrame(frame);
  frame = 0;
  if (drag || !motion.matches) draw(clamp(anchor + offset));
  else {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}

function resize() {
  const width = hero.clientWidth;
  const size = byte.offsetWidth;
  const start = byte.offsetLeft;
  // Stay clear of the headline on wide screens and the viewport on mobile.
  const copy = hero.querySelector(".copy");
  const boundary = innerWidth > 800 ? copy.offsetWidth + 8 : 0;
  left = Math.min(0, boundary - start);
  const gutter = (document.documentElement.clientWidth - width) / 2;
  right = Math.max(0, width - start - size + Math.min(size * 0.18, gutter - 4));
  offset = 0;
  move(anchor);
}
resize();
const observer = new ResizeObserver(resize);
observer.observe(hero);
observer.observe(hero.querySelector(".copy"));
window.addEventListener("resize", resize);

motion.addEventListener("change", () => {
  offset = 0;
  move(anchor);
});

hero.addEventListener("pointermove", (event) => {
  if (drag || event.pointerType !== "mouse" || !motion.matches) return;
  const bounds = hero.getBoundingClientRect();
  offset = ((event.clientX - bounds.left) / bounds.width - 0.5) * 64;
  if (!frame) move(anchor);
});
hero.addEventListener("pointerleave", () => {
  offset = 0;
  if (!drag) move(anchor);
});
byte.addEventListener("pointerdown", (event) => {
  if (drag || !event.isPrimary || event.button !== 0) return;
  byte.setPointerCapture(event.pointerId);
  drag = { id: event.pointerId, start: event.clientX, origin: x };
  offset = 0;
  move(x);
});
byte.addEventListener("pointermove", (event) => {
  if (event.pointerId === drag?.id) move(drag.origin + event.clientX - drag.start);
});
byte.addEventListener("lostpointercapture", () => { drag = undefined; });
byte.addEventListener("keydown", (event) => {
  const step = (right - left) / 10;
  const targets = {
    ArrowLeft: anchor - step, ArrowRight: anchor + step,
    ArrowDown: anchor - step, ArrowUp: anchor + step,
    Home: left, End: right, Escape: 0,
  };
  if (!Object.hasOwn(targets, event.key)) return;
  event.preventDefault();
  offset = 0;
  move(targets[event.key]);
});
