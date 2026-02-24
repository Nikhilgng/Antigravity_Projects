/* ═══════════════════════════════════
   INDIA T20 PREDICTION SITE – app.js
   All scenes, animations, countdown,
   fire canvas, tricolor confetti
═══════════════════════════════════ */

'use strict';

// ─── Scene Management ──────────────────────────────────────────
const scenes = document.querySelectorAll('.scene');
const dots = document.querySelectorAll('.dot');
let currentScene = 1;
let audioEnabled = false;

function goToScene(n) {
  const prev = document.getElementById(`scene${currentScene}`);
  const next = document.getElementById(`scene${n}`);
  if (!next || n === currentScene) return;

  prev.classList.remove('active');
  next.classList.add('active');
  currentScene = n;

  dots.forEach(d => d.classList.remove('active'));
  dots[n - 1]?.classList.add('active');

  // Run scene-specific entrance
  if (n === 2) enterScene2();
  if (n === 3) enterScene3();
  if (n === 4) enterScene4();
  if (n === 5) enterScene5();
}

// Dot navigation
document.querySelectorAll('.dot').forEach(dot => {
  dot.addEventListener('click', () => goToScene(+dot.dataset.scene));
});

// ─── Scene 1 Setup ─────────────────────────────────────────────
(function setupScene1() {
  const video = document.getElementById('heroVideo');
  const fallback = document.getElementById('videoFallback');

  // If video loads fine, apply cinematic slow-mo filter
  video.addEventListener('loadeddata', () => {
    video.playbackRate = 0.6; // Slow motion effect
    video.style.display = 'block';
    fallback.style.display = 'none';
  });

  // If video fails (file missing / unsupported), show canvas fallback
  video.addEventListener('error', () => {
    video.style.display = 'none';
    fallback.style.display = 'flex';
    drawCatchCanvas();
  });

  // Also draw canvas in fallback if no src ever fires loadeddata
  if (video.readyState >= 2) {
    video.playbackRate = 0.6;
  } else if (!video.currentSrc) {
    fallback.style.display = 'flex';
    drawCatchCanvas();
  }

  spawnParticles('particles1', 30, ['#FF9933', '#FFD700', '#fff', '#00C6FF', '#138808']);
})();

// Animated fallback catch canvas
function drawCatchCanvas() {
  const canvas = document.getElementById('catchCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;
  const stars = [];
  const BALL = { x: 0, y: 0, vx: 3, vy: -4, r: 10 };

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    BALL.x = W * 0.25;
    BALL.y = H * 0.7;
    stars.length = 0;
    for (let i = 0; i < 200; i++) {
      stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.5 + 0.3, a: Math.random() });
    }
  }

  resize();
  window.addEventListener('resize', resize);

  // Crowd silhouettes
  const crowd = [];
  function buildCrowd() {
    crowd.length = 0;
    for (let i = 0; i < Math.ceil(W / 20); i++) {
      crowd.push({
        x: i * 20 + Math.random() * 10,
        h: 30 + Math.random() * 40,
        w: 14 + Math.random() * 8,
      });
    }
  }
  buildCrowd();

  let t = 0;

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0a0030');
    sky.addColorStop(0.5, '#1a0050');
    sky.addColorStop(1, '#0d0020');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Stars
    stars.forEach(s => {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.7 * Math.abs(Math.sin(t * 0.02 + s.a * 10))})`;
      ctx.fill();
    });

    // Stadium lights (halo)
    [0.2, 0.8].forEach(fx => {
      const grd = ctx.createRadialGradient(W * fx, H * 0.15, 0, W * fx, H * 0.15, H * 0.4);
      grd.addColorStop(0, 'rgba(255,230,150,0.18)');
      grd.addColorStop(1, 'transparent');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
    });

    // Crowd silhouettes
    const crowdY = H * 0.78;
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    crowd.forEach(p => {
      // body
      ctx.beginPath();
      ctx.ellipse(p.x, crowdY - p.h / 2, p.w / 2, p.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      // head
      ctx.beginPath();
      ctx.arc(p.x, crowdY - p.h - 6, 7, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.8)';
    });

    // Field
    const field = ctx.createLinearGradient(0, H * 0.75, 0, H);
    field.addColorStop(0, '#0a3d0a');
    field.addColorStop(1, '#062206');
    ctx.fillStyle = field;
    ctx.fillRect(0, H * 0.75, W, H);

    // Pitch
    ctx.fillStyle = 'rgba(255,220,120,0.15)';
    const pw = 40, ph = H * 0.2;
    ctx.fillRect(W / 2 - pw / 2, H * 0.75, pw, ph);

    // Ball trajectory arc
    ctx.beginPath();
    ctx.setLineDash([6, 8]);
    ctx.strokeStyle = 'rgba(255,200,50,0.4)';
    ctx.lineWidth = 2;
    ctx.moveTo(W * 0.1, H * 0.75);
    ctx.bezierCurveTo(W * 0.3, H * 0.1, W * 0.7, H * 0.05, W * 0.9, H * 0.25);
    ctx.stroke();
    ctx.setLineDash([]);

    // Animated cricket ball along the arc
    const tNorm = (Math.sin(t * 0.018) + 1) / 2;
    const bx = cubicBezierX(0.1, 0.3, 0.7, 0.9, tNorm) * W;
    const by = cubicBezierY(0.75, 0.1, 0.05, 0.25, tNorm) * H;

    // Ball glow
    const bgrd = ctx.createRadialGradient(bx, by, 0, bx, by, 25);
    bgrd.addColorStop(0, 'rgba(255,80,50,0.9)');
    bgrd.addColorStop(0.5, 'rgba(255,80,50,0.3)');
    bgrd.addColorStop(1, 'transparent');
    ctx.fillStyle = bgrd;
    ctx.beginPath();
    ctx.arc(bx, by, 25, 0, Math.PI * 2);
    ctx.fill();

    // Ball core
    ctx.beginPath();
    ctx.arc(bx, by, 10, 0, Math.PI * 2);
    const ballGrad = ctx.createRadialGradient(bx - 3, by - 3, 1, bx, by, 10);
    ballGrad.addColorStop(0, '#ff6060');
    ballGrad.addColorStop(1, '#8B0000');
    ctx.fillStyle = ballGrad;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 0.5;
    ctx.stroke();

    // SKY text – "SURYAKUMAR" floating watermark
    ctx.save();
    ctx.globalAlpha = 0.06 + 0.04 * Math.sin(t * 0.03);
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${clamp(28, W * 0.06, 70)}px 'Bebas Neue', sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('SURYAKUMAR YADAV', W / 2, H * 0.45);
    ctx.restore();

    t++;
    requestAnimationFrame(draw);
  }

  draw();
}

function cubicBezierX(x0, x1, x2, x3, t) {
  return (1 - t) ** 3 * x0 + 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t ** 2 * x2 + t ** 3 * x3;
}
function cubicBezierY(y0, y1, y2, y3, t) {
  return (1 - t) ** 3 * y0 + 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t ** 2 * y2 + t ** 3 * y3;
}
function clamp(min, val, max) { return Math.max(min, Math.min(max, val)); }

// Button to go scene 1 → 2
document.getElementById('btn1to2').addEventListener('click', () => goToScene(2));

// ─── Scene 2 ───────────────────────────────────────────────────
function enterScene2() {
  spawnParticles('particles2', 25, ['#FF9933', '#fff', '#138808']);

  const el = (id) => document.getElementById(id);

  // Animate in
  animDelay(el('flag1'), 0);
  animDelay(el('flag2'), 200);
  animDelay(el('finalLabel'), 400);
  animDelay(el('subLabel'), 600);
  animDelay(el('heartbeatCard'), 800);
  animDelay(el('skyText'), 1000);
}

function animDelay(el, ms) {
  if (!el) return;
  el.style.opacity = '0';
  el.style.transform = 'translateY(25px)';
  el.style.transition = `opacity 0.6s ease, transform 0.6s ease`;
  setTimeout(() => {
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
  }, ms + 50);
}

document.getElementById('btn2to3').addEventListener('click', () => goToScene(3));

// ─── Scene 3 ───────────────────────────────────────────────────
function enterScene3() {
  spawnParticles('particles3', 20, ['#FF4500', '#FF8C00', '#FFD700', '#fff']);
  startFireCanvas();

  const transText = document.getElementById('transText');
  const super8Badge = document.getElementById('super8Badge');
  const hypeText = document.getElementById('hypeText');
  const before7 = document.querySelector('.before7');
  const before7sub = document.querySelector('.before7-sub');
  const shakeContainer = document.getElementById('shakeContainer');

  transText.style.opacity = '0';
  super8Badge.style.opacity = '0';
  super8Badge.style.transform = 'scale(0.5)';
  hypeText.style.opacity = '0';
  before7.style.opacity = '0';
  before7sub.style.opacity = '0';

  setTimeout(() => {
    transText.style.opacity = '1';
    transText.style.transform = 'translateY(0)';
  }, 200);

  setTimeout(() => {
    super8Badge.style.opacity = '1';
    super8Badge.style.transform = 'scale(1)';
  }, 800);

  setTimeout(() => {
    hypeText.style.opacity = '1';
  }, 1400);

  setTimeout(() => {
    before7.style.opacity = '1';
    before7sub.style.opacity = '1';
  }, 2000);

  setTimeout(() => {
    shakeContainer.classList.add('shaking');
  }, 2200);
}

document.getElementById('btn3to4').addEventListener('click', () => goToScene(4));

// Fire canvas
function startFireCanvas() {
  const canvas = document.getElementById('fireCanvas');
  if (!canvas || canvas._running) return;
  canvas._running = true;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const particles = [];

  function spawnFire() {
    const x = Math.random() * canvas.width;
    particles.push({
      x, y: canvas.height * 0.85 + Math.random() * 40,
      vx: (Math.random() - 0.5) * 1.5,
      vy: -(2 + Math.random() * 3),
      life: 1,
      decay: 0.008 + Math.random() * 0.01,
      size: 5 + Math.random() * 20,
    });
  }

  function drawFire() {
    if (!document.getElementById('scene3').classList.contains('active')) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 6; i++) spawnFire();

    particles.forEach((p, i) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      p.vy *= 0.99;
      p.size *= 0.99;

      if (p.life <= 0) { particles.splice(i, 1); return; }

      const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
      const r = Math.floor(255);
      const g = Math.floor(p.life * 180);
      grd.addColorStop(0, `rgba(${r},${g},0,${p.life})`);
      grd.addColorStop(1, `rgba(${r},0,0,0)`);
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });

    requestAnimationFrame(drawFire);
  }
  drawFire();
}

// ─── Scene 4 ───────────────────────────────────────────────────
function enterScene4() {
  spawnParticles('particles4', 15, ['#0052D4', '#00C6FF', '#FFD700']);
  startCountdown();

  // Slider
  const slider = document.getElementById('scoreSlider');
  const display = document.getElementById('scoreDisplay');

  function updateSlider() {
    const val = slider.value;
    const pct = ((val - 100) / (220 - 100)) * 100;
    slider.style.setProperty('--val', pct + '%');
    slider.style.background = `linear-gradient(to right, var(--sky) 0%, var(--sky) ${pct}%, rgba(255,255,255,0.2) ${pct}%)`;
    display.textContent = val;
    display.classList.add('bump');
    setTimeout(() => display.classList.remove('bump'), 150);
  }

  updateSlider();
  slider.addEventListener('input', updateSlider);
}

document.getElementById('btnPredict').addEventListener('click', () => {
  const score = document.getElementById('scoreDisplay').textContent;
  const name = document.getElementById('nameInput').value.trim();

  // Store for scene 5
  document.getElementById('finalScore').textContent = score;

  // Tricolor flash
  const flash = document.createElement('div');
  flash.className = 'tricolor-flash';
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 2000);

  setTimeout(() => goToScene(5), 500);
});

// ─── Countdown Timer ───────────────────────────────────────────
function startCountdown() {
  function getTargetTime() {
    const now = new Date();
    const target = new Date(now);
    target.setHours(19, 0, 0, 0); // 7 PM today
    if (now >= target) target.setDate(target.getDate() + 1); // Next day if past
    return target;
  }

  function tick() {
    const now = new Date();
    const target = getTargetTime();
    let diff = Math.max(0, Math.floor((target - now) / 1000));

    const h = Math.floor(diff / 3600);
    diff %= 3600;
    const m = Math.floor(diff / 60);
    const s = diff % 60;

    const chEl = document.getElementById('ch');
    const cmEl = document.getElementById('cm');
    const csEl = document.getElementById('cs');

    if (!chEl) return;

    setAndAnimate(chEl, String(h).padStart(2, '0'));
    setAndAnimate(cmEl, String(m).padStart(2, '0'));
    setAndAnimate(csEl, String(s).padStart(2, '0'));
  }

  function setAndAnimate(el, val) {
    if (el.textContent !== val) {
      el.textContent = val;
      el.classList.add('tick');
      setTimeout(() => el.classList.remove('tick'), 200);
    }
  }

  tick();
  setInterval(tick, 1000);
}

// ─── Scene 5 ───────────────────────────────────────────────────
function enterScene5() {
  launchTricolorConfetti();
  playFireworks();
}

function launchTricolorConfetti() {
  const canvas = document.getElementById('tricolorCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();

  const colors = [
    '#FF9933', '#FF9933',
    '#FFFFFF', '#FFFFFF',
    '#138808', '#138808',
    '#000080', '#FFD700',
  ];

  const confetti = Array.from({ length: 150 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height - canvas.height,
    w: 6 + Math.random() * 10,
    h: 3 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    vy: 2 + Math.random() * 4,
    vx: (Math.random() - 0.5) * 2,
    rot: Math.random() * Math.PI * 2,
    rotV: (Math.random() - 0.5) * 0.15,
    wave: Math.random() * Math.PI * 2,
    waveA: 1 + Math.random() * 2,
  }));

  let running = true;
  let frame = 0;

  function draw() {
    if (!document.getElementById('scene5').classList.contains('active')) {
      running = false; return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    confetti.forEach(c => {
      c.y += c.vy;
      c.x += c.vx + Math.sin(frame * 0.03 + c.wave) * c.waveA;
      c.rot += c.rotV;

      if (c.y > canvas.height + 20) {
        c.y = -20;
        c.x = Math.random() * canvas.width;
      }

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    });

    frame++;
    requestAnimationFrame(draw);
  }
  draw();
}

function playFireworks() {
  const canvas = document.getElementById('tricolorCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const bursts = [];
  const colors = ['#FF9933', '#FFD700', '#FFFFFF', '#138808', '#00C6FF'];

  function spawnBurst() {
    const x = canvas.width * (0.2 + Math.random() * 0.6);
    const y = canvas.height * (0.1 + Math.random() * 0.4);
    const color = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 30; i++) {
      const angle = (Math.PI * 2 / 30) * i;
      bursts.push({
        x, y,
        vx: Math.cos(angle) * (2 + Math.random() * 5),
        vy: Math.sin(angle) * (2 + Math.random() * 5),
        life: 1,
        decay: 0.015 + Math.random() * 0.01,
        color, r: 3 + Math.random() * 2,
      });
    }
  }

  let spawnCount = 0;
  const spawnInterval = setInterval(() => {
    if (!document.getElementById('scene5').classList.contains('active')) {
      clearInterval(spawnInterval); return;
    }
    spawnBurst();
    if (++spawnCount >= 6) clearInterval(spawnInterval);
  }, 350);
}

// ─── Share Button ───────────────────────────────────────────────
document.getElementById('btnShare').addEventListener('click', () => {
  const score = document.getElementById('finalScore').textContent;
  const text = `🏏 I predict India will score ${score} in the 1st innings! 🇮🇳🔥 Can you beat my prediction? Drop yours before 7 PM! #T20WorldCup #IndiaCricket #SuperEight`;
  if (navigator.share) {
    navigator.share({ title: 'India T20 – My Prediction', text })
      .catch(() => copyToClipboard(text));
  } else {
    copyToClipboard(text);
    alert('Prediction copied to clipboard! Paste it anywhere 🏏');
  }
});

function copyToClipboard(text) {
  navigator.clipboard?.writeText(text).catch(() => {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  });
}

// Restart button
document.getElementById('btnRestart').addEventListener('click', () => {
  goToScene(1);
});

// ─── Particles Helper ──────────────────────────────────────────
function spawnParticles(containerId, count, palette) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = 2 + Math.random() * 5;
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      background: ${palette[Math.floor(Math.random() * palette.length)]};
      opacity: ${0.3 + Math.random() * 0.5};
      animation-duration: ${6 + Math.random() * 10}s;
      animation-delay: ${-Math.random() * 10}s;
    `;
    container.appendChild(p);
  }
}

// ─── Audio (crowd roar simulation with Web Audio) ──────────────
let audioCtx = null;

document.getElementById('audioBtn').addEventListener('click', () => {
  audioEnabled = !audioEnabled;
  document.getElementById('audioBtn').textContent = audioEnabled ? '🔊' : '🔇';
  if (audioEnabled) playCrowdRoar();
});

function playCrowdRoar() {
  if (!audioEnabled) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const bufSize = audioCtx.sampleRate * 2;
    const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.15;
    }
    const source = audioCtx.createBufferSource();
    source.buffer = buf;
    source.loop = true;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.6, audioCtx.currentTime + 1.5);
    gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 5);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    source.start();
    setTimeout(() => source.stop(), 5500);
  } catch (e) { /* Web Audio not available */ }
}

// ─── Keyboard navigation ────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') goToScene(Math.min(5, currentScene + 1));
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') goToScene(Math.max(1, currentScene - 1));
});

// ─── Touch/swipe navigation ─────────────────────────────────────
let touchStartY = 0;
document.addEventListener('touchstart', e => { touchStartY = e.touches[0].clientY; });
document.addEventListener('touchend', e => {
  const dy = touchStartY - e.changedTouches[0].clientY;
  if (Math.abs(dy) > 50) {
    if (dy > 0) goToScene(Math.min(5, currentScene + 1));
    else goToScene(Math.max(1, currentScene - 1));
  }
});

// ─── Video file drop support ────────────────────────────────────
document.addEventListener('dragover', e => e.preventDefault());
document.addEventListener('drop', e => {
  e.preventDefault();
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith('video/')) {
    const url = URL.createObjectURL(file);
    const video = document.getElementById('heroVideo');
    const fallback = document.getElementById('videoFallback');
    video.src = url;
    video.load();
    video.play();
    video.playbackRate = 0.6;
    fallback.style.display = 'none';
    video.style.display = 'block';
  }
});
