const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const canvas = document.getElementById("fireworks");

let noLocked = false;

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function moveNoButton() {
  if (noLocked) return;
  const wrap = document.querySelector(".wrap");
  const card = document.querySelector(".card");

  const wrapRect = wrap.getBoundingClientRect();
  const cardRect = card.getBoundingClientRect();

  // Move within the card area for a fun "dodging" effect
  const pad = 10;
  const maxX = cardRect.width - noBtn.offsetWidth - pad;
  const maxY = cardRect.height - noBtn.offsetHeight - pad;

  const x = randInt(0, Math.max(0, maxX));
  const y = randInt(0, Math.max(0, maxY));

  // Convert to absolute position relative to wrap
  const left = cardRect.left - wrapRect.left + x;
  const top = cardRect.top - wrapRect.top + y;

  noBtn.style.position = "absolute";
  noBtn.style.left = `${left}px`;
  noBtn.style.top = `${top}px`;
}

function lockNoButton() {
  noLocked = true;
  noBtn.disabled = true;
  noBtn.style.opacity = "0.6";
}

// Fireworks (canvas)
const ctx = canvas.getContext("2d");
let w, h;
let particles = [];
let lastTime = 0;
let running = false;

function resize() {
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
}

window.addEventListener("resize", () => {
  resize();
});

function hexToRgb(hex) {
  const m = hex.replace("#", "");
  const num = parseInt(m, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

const PALETTE = ["#ff4fb5", "#ff7ac8", "#ffb3dd", "#ffffff", "#ffd1ea"];

function spawnFireworkBurst(x, y) {
  const color = PALETTE[randInt(0, PALETTE.length - 1)];
  const { r, g, b } = hexToRgb(color);

  const count = randInt(70, 130);
  const baseSpeed = Math.random() * 2 + 3.5;

  for (let i = 0; i < count; i++) {
    const angle = Math.PI * 2 * (i / count) + Math.random() * 0.15;
    const speed = baseSpeed + Math.random() * 5;

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r,
      g,
      b,
      life: randInt(45, 85),
      age: 0,
      size: Math.random() * 2.2 + 1.2,
      drag: 0.985 - Math.random() * 0.01,
      gravity: 0.06 + Math.random() * 0.05,
      twinkle: Math.random() < 0.25,
    });
  }
}

function drawParticle(p) {
  const t = p.age / p.life;
  const alpha = Math.max(0, 1 - t);

  // twinkle effect
  if (p.twinkle && Math.random() < 0.35) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = `rgb(${p.r},${p.g},${p.b})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 1.6, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  ctx.globalAlpha = alpha;
  ctx.fillStyle = `rgb(${p.r},${p.g},${p.b})`;
  ctx.fillRect(p.x, p.y, p.size, p.size);
}

function step(ts) {
  if (!running) return;
  if (!lastTime) lastTime = ts;

  const dt = Math.min(32, ts - lastTime);
  lastTime = ts;

  // fade canvas for trails
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = "rgba(255,255,255,1)";
  ctx.fillRect(0, 0, w, h);

  ctx.globalAlpha = 1;

  // occasional bursts while running
  if (particles.length < 350) {
    // random burst locations
    const x = randInt(Math.floor(w * 0.15), Math.floor(w * 0.85));
    const y = randInt(Math.floor(h * 0.15), Math.floor(h * 0.55));
    spawnFireworkBurst(x, y);
  }

  particles.forEach((p) => {
    // physics
    p.vx *= p.drag;
    p.vy *= p.drag;
    p.vy += p.gravity * (dt / 16);
    p.x += p.vx * (dt / 16);
    p.y += p.vy * (dt / 16);
    p.age += 1;

    drawParticle(p);
  });

  particles = particles.filter(
    (p) => p.age < p.life && p.x >= -50 && p.x <= w + 50 && p.y <= h + 50,
  );

  if (particles.length === 0) {
    running = false;
    lastTime = 0;
    // keep final frame clean
    ctx.clearRect(0, 0, w, h);
    return;
  }

  requestAnimationFrame(step);
}

function startFireworks() {
  resize();
  // Start with a clean canvas
  ctx.clearRect(0, 0, w, h);
  running = true;
  particles = [];

  // Center burst
  const cx = w / 2;
  const cy = h * 0.35;
  for (let i = 0; i < 3; i++)
    spawnFireworkBurst(cx + randInt(-80, 80), cy + randInt(-60, 60));

  // Love text (simple overlay)
  const loveText = document.createElement("div");
  loveText.id = "loveTextOverlay";
  loveText.innerHTML =
    "💖".repeat(18) +
    '<br/><span style="font-size:34px; font-weight:900; color:#ff4fb5; text-shadow:0 8px 24px rgba(255,79,181,.25)">LOVE YOU!</span>';
  loveText.style.position = "fixed";
  loveText.style.left = "50%";
  loveText.style.top = "20%";
  loveText.style.transform = "translateX(-50%)";
  loveText.style.textAlign = "center";
  loveText.style.zIndex = "2";
  loveText.style.pointerEvents = "none";
  loveText.style.padding = "10px 16px";
  document.body.appendChild(loveText);

  // Remove overlay after a bit
  setTimeout(() => {
    loveText.remove();
  }, 5200);

  requestAnimationFrame(step);
}

// Initial button layout: keep NO in normal flow.
// When moved, we'll use absolute positioning.
noBtn.style.position = "static";

noBtn.addEventListener("mouseenter", () => {
  // Move a few times for effect, then lock
  if (!noLocked) {
    moveNoButton();
  }
});

noBtn.addEventListener("click", (e) => {
  e.preventDefault();
  if (noLocked) return;

  // Move it away and disable so it can't be pressed again
  moveNoButton();
  lockNoButton();
});

yesBtn.addEventListener("click", () => {
  // Lock both buttons after YES
  yesBtn.disabled = true;
  noBtn.disabled = true;

  startFireworks();
});
