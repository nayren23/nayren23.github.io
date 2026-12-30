import { landRows } from '../data/globe-land';

const radians = Math.PI / 180;
const startLongitude = 9 * radians;
const tilt = 27 * radians;
const sinTilt = Math.sin(tilt);
const cosTilt = Math.cos(tilt);
const revolutionMs = 60_000;
const frameMs = 1000 / 24;

type Point = readonly [number, number, number];
function point(latitude: number, longitude: number): Point {
  const phi = latitude * radians;
  const lambda = longitude * radians;
  return [Math.cos(phi) * Math.cos(lambda), Math.cos(phi) * Math.sin(lambda), Math.sin(phi)];
}

const land = landRows.flatMap(([latitude, ...longitudes]) =>
  longitudes.map(longitude => point(latitude, longitude))
);
const paris = point(48.8566, 2.3522);

function initializeGlobe(canvas: HTMLCanvasElement, toggle: HTMLButtonElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const context = ctx;
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pauseIcon = toggle.querySelector<HTMLElement>('[data-globe-pause]');
  const playIcon = toggle.querySelector<HTMLElement>('[data-globe-play]');
  let longitude = startLongitude;
  let frame = 0;
  let lastFrame: number | undefined;
  let visible = !('IntersectionObserver' in window);
  let paused = false;
  let size = 0;
  let scale = 1;

  function draw() {
    if (!size) return;
    const dark = root.classList.contains('dark');
    const center = size / 2;
    const radius = center - 5;
    const cosLongitude = Math.cos(longitude);
    const sinLongitude = Math.sin(longitude);

    function project([x, y, z]: Point) {
      const along = x * cosLongitude + y * sinLongitude;
      const east = y * cosLongitude - x * sinLongitude;
      return {
        x: center + east * radius,
        y: center - (z * cosTilt - along * sinTilt) * radius,
        depth: along * cosTilt + z * sinTilt,
      };
    }

    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, size, size);
    context.beginPath();
    context.arc(center, center, radius, 0, Math.PI * 2);
    context.fillStyle = dark ? '#18181b' : '#fafafa';
    context.fill();
    context.strokeStyle = dark ? '#3f3f46' : '#d4d4d8';
    context.lineWidth = 0.9;
    context.stroke();
    context.save();
    context.clip();

    // Group visibility bands into three paths rather than changing style per dot.
    const positions = land.map(project).filter(p => p.depth > 0);
    const tones = dark ? ['#47474e', '#696971', '#a1a1aa'] : ['#d4d4d8', '#a1a1aa', '#71717a'];
    for (let band = 0; band < tones.length; band++) {
      context.fillStyle = tones[band];
      context.beginPath();
      for (const p of positions) {
        if (Math.min(2, Math.floor(p.depth * 3)) !== band) continue;
        const r = 0.62 + p.depth * 0.28;
        context.moveTo(p.x + r, p.y);
        context.arc(p.x, p.y, r, 0, Math.PI * 2);
      }
      context.fill();
    }

    const marker = project(paris);
    if (marker.depth > 0) {
      context.beginPath();
      context.arc(marker.x, marker.y, 3.2, 0, Math.PI * 2);
      context.fillStyle = dark ? '#fb7185' : '#9f1239';
      context.fill();
      context.strokeStyle = dark ? '#18181b' : '#fafafa';
      context.lineWidth = 1.2;
      context.stroke();
    }
    context.restore();
  }

  function resize() {
    const nextSize = Math.round(canvas.getBoundingClientRect().width);
    if (!nextSize) return;
    scale = Math.min(window.devicePixelRatio || 1, 2);
    size = nextSize;
    canvas.width = Math.round(size * scale);
    canvas.height = Math.round(size * scale);
    draw();
  }

  function canAnimate() {
    return visible && !document.hidden && !paused && !reducedMotion.matches;
  }

  function tick(now: number) {
    frame = 0;
    if (!canAnimate()) return;
    if (lastFrame === undefined) lastFrame = now;
    if (now - lastFrame >= frameMs) {
      longitude = (longitude + (now - lastFrame) * 2 * Math.PI / revolutionMs) % (2 * Math.PI);
      lastFrame = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastFrame = undefined;
    toggle.hidden = reducedMotion.matches;
    const label = paused ? toggle.dataset.playLabel : toggle.dataset.pauseLabel;
    if (label) {
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
    }
    if (pauseIcon) pauseIcon.hidden = paused;
    if (playIcon) playIcon.hidden = !paused;
    if (reducedMotion.matches) longitude = startLongitude;
    draw();
    if (canAnimate()) frame = requestAnimationFrame(tick);
  }

  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  reducedMotion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['class'] });
  if (typeof ResizeObserver === 'function') new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);
  }
  resize();
  sync();
}

const canvas = document.querySelector<HTMLCanvasElement>('#location-globe');
const toggle = document.querySelector<HTMLButtonElement>('#globe-toggle');
if (canvas && toggle) initializeGlobe(canvas, toggle);
