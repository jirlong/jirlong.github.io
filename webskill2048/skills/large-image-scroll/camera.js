const track = document.querySelector('#camera-track');
const stage = track.querySelector('.camera-stage');
const viewport = track.querySelector('.camera-window');
const world = track.querySelector('.camera-world');
const route = document.querySelector('#camera-route');
const marker = document.querySelector('#camera-marker');
const control = document.querySelector('#camera-progress');
const label = document.querySelector('#camera-label');
const output = document.querySelector('#camera-percent');

const routeLength = route.getTotalLength();
const stops = [
  { distance: 0, name: '河岸公園' },
  { distance: 710, name: '街區市集' },
  { distance: 1100, name: '南側車站' },
  { distance: routeLength, name: '中央廣場' }
];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function trackPosition() {
  const stickyTop = parseFloat(getComputedStyle(stage).top);
  return { start: track.getBoundingClientRect().top - stickyTop, travel: track.offsetHeight - stage.offsetHeight };
}

let frame = 0;
function draw() {
  frame = 0;
  const { start, travel } = trackPosition();
  const progress = travel > 0 ? clamp(-start / travel, 0, 1) : 0;
  const length = progress * routeLength;
  const point = route.getPointAtLength(length);
  const [width, height] = [viewport.clientWidth, viewport.clientHeight];
  const scale = Math.max(.86, width / 1440, height / 960);
  const x = clamp(width / 2 - point.x * scale, width - 1440 * scale, 0);
  const y = clamp(height / 2 - point.y * scale, height - 960 * scale, 0);
  world.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
  marker.setAttribute('cx', point.x);
  marker.setAttribute('cy', point.y);

  const station = stops.reduce((nearest, stop) =>
    Math.abs(stop.distance - length) < Math.abs(nearest.distance - length) ? stop : nearest
  );
  const percent = `${Math.round(progress * 100)}%`;
  label.textContent = station.name;
  output.value = percent;
  control.value = Math.round(progress * 1000);
  control.setAttribute('aria-valuetext', percent);
}

function scheduleDraw() {
  if (!frame) frame = requestAnimationFrame(draw);
}

control.addEventListener('input', () => {
  const { start, travel } = trackPosition();
  window.scrollTo(0, Math.round(scrollY + start + travel * (Number(control.value) / 1000)));
  scheduleDraw();
});
addEventListener('scroll', scheduleDraw, { passive: true });
new ResizeObserver(scheduleDraw).observe(stage);
draw();
