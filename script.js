const canvas = document.getElementById('scene');
const button = document.getElementById('toggle');
const statusText = document.getElementById('status');

const ctx = canvas?.getContext('2d');
const DPR = Math.max(1, Math.min(2, window.devicePixelRatio || 1));

const state = {
  paused: false,
  t: 0,
  stars: [],
  comets: [
    { radius: 0.35, speed: 0.9, size: 7, color: '#3ab5ff', angle: 0 },
    { radius: 0.24, speed: -1.25, size: 6, color: '#ff4ec7', angle: 2.2 },
    { radius: 0.42, speed: 1.7, size: 8, color: '#a46dff', angle: -1.1 },
  ],
};

const resize = () => {
  if (!canvas || !ctx) {
    return;
  }
  const size = canvas.clientWidth;
  canvas.width = Math.floor(size * DPR);
  canvas.height = Math.floor(size * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  state.stars = Array.from({ length: 120 }, () => ({
    x: Math.random() * size,
    y: Math.random() * size,
    r: Math.random() * 1.5 + 0.2,
    a: Math.random() * Math.PI * 2,
  }));
};

const draw = (dt) => {
  if (!canvas || !ctx) {
    return;
  }
  const size = canvas.clientWidth;
  const center = size / 2;

  state.t += dt;

  ctx.clearRect(0, 0, size, size);

  const nebula = ctx.createRadialGradient(center, center, size * 0.05, center, center, size * 0.58);
  nebula.addColorStop(0, '#0f1748');
  nebula.addColorStop(1, '#060916');
  ctx.fillStyle = nebula;
  ctx.fillRect(0, 0, size, size);

  state.stars.forEach((star, i) => {
    const flicker = 0.45 + Math.sin(state.t * 0.0018 + star.a + i) * 0.35;
    ctx.fillStyle = `rgba(220,235,255,${Math.max(0.1, flicker)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.strokeStyle = 'rgba(92, 143, 255, 0.45)';
  ctx.lineWidth = 1.5;
  state.comets.forEach((comet) => {
    ctx.beginPath();
    ctx.arc(center, center, size * comet.radius, 0, Math.PI * 2);
    ctx.stroke();
  });

  state.comets.forEach((comet) => {
    comet.angle += comet.speed * dt * 0.0016;
    const x = center + Math.cos(comet.angle) * size * comet.radius;
    const y = center + Math.sin(comet.angle) * size * comet.radius;

    const tailX = x - Math.cos(comet.angle) * 28;
    const tailY = y - Math.sin(comet.angle) * 28;

    const tail = ctx.createLinearGradient(x, y, tailX, tailY);
    tail.addColorStop(0, comet.color + 'ee');
    tail.addColorStop(1, comet.color + '00');
    ctx.strokeStyle = tail;
    ctx.lineWidth = comet.size * 0.55;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();

    ctx.fillStyle = comet.color;
    ctx.shadowColor = comet.color;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(x, y, comet.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  });

  const pulse = 42 + Math.sin(state.t * 0.003) * 9;
  const core = ctx.createRadialGradient(center, center, 4, center, center, pulse);
  core.addColorStop(0, '#ffffff');
  core.addColorStop(0.45, '#d2dcff');
  core.addColorStop(1, '#6f87ff18');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(center, center, pulse, 0, Math.PI * 2);
  ctx.fill();
};

let last = performance.now();
const tick = (now) => {
  const dt = now - last;
  last = now;

  if (!state.paused) {
    draw(dt);
  }

  requestAnimationFrame(tick);
};

resize();
requestAnimationFrame(tick);
window.addEventListener('resize', resize);

if (button) {
  button.addEventListener('click', () => {
    state.paused = !state.paused;
    button.textContent = state.paused ? 'Resume Animation' : 'Pause Animation';
    if (statusText) {
      statusText.textContent = state.paused ? 'Paused' : 'Running';
    }
  });
}
