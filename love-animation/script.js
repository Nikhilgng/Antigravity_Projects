/**
 * Love Animation — script.js  (Enhanced v2)
 *
 * Features:
 *  1. Animated dark-purple/black gradient background (bgCanvas)
 *  2. 3 200 heart particles with pseudo-3D depth (size by z-axis)
 *  3. Subtle heart "3D tilt" driven by mouse X/Y
 *  4. Radial-gradient glow per particle → cinematic bloom overlay
 *  5. Real heartbeat pulse (easeInOutSine) every 1.2 s
 *  6. Magical entry morph with easeInOutCubic over 3 s
 *  7. Click: explode → "You Are My Universe ❤️" → reform after 2 s
 *  8. Floating mini-hearts (DOM) – continuous upward loop
 *  9. Optional heartbeat tick sound via Web Audio API (post-interaction)
 * 10. Fully responsive, 60 fps via requestAnimationFrame
 */

'use strict';

// ─── Canvas / context ────────────────────────────────────────────────────────
const bgCanvas = document.getElementById('bgCanvas');
const bgCtx = bgCanvas.getContext('2d');

const canvas = document.getElementById('heartCanvas');
const ctx = canvas.getContext('2d');

const bloomCanvas = document.getElementById('bloomCanvas');
const bCtx = bloomCanvas.getContext('2d');

// ─── Global dimensions ───────────────────────────────────────────────────────
let W = 0, H = 0, cx = 0, cy = 0;

// ─── Mouse / tilt state ──────────────────────────────────────────────────────
const mouse = { x: 0, y: 0 };
let tiltX = 0, tiltY = 0;   // current smooth tilt (−1 … 1)

// ─── Config ──────────────────────────────────────────────────────────────────
const CFG = {
    PARTICLE_COUNT: 3200,
    ENTRY_DURATION: 3.0,     // seconds for initial morph
    BASE_SCALE_K: 0.038,   // heart size relative to min(W,H)
    LERP_NORMAL: 0.050,   // lerp speed (normal flight)
    LERP_REFORM: 0.060,   // lerp speed (reform after explosion)
    MOUSE_RADIUS: 140,     // px – attraction radius
    MOUSE_STRENGTH: 0.016,
    TILT_STRENGTH: 0.28,    // how much mouse tilts the 3-D heart
    TILT_SMOOTH: 0.06,    // inertia of tilt
    PULSE_INTERVAL: 1200,    // ms between heartbeats
    PULSE_AMOUNT: 0.12,    // scale ± on pulse
    PULSE_DURATION: 500,     // ms per beat easing
    BG_SPEED: 0.0004,  // background gradient shift speed
    GLOW_RADIUS: 6,       // base glow radius multiplier for bloom
    FLOAT_COUNT: 22,      // number of floating mini-hearts
};

// ─── Easing helpers ──────────────────────────────────────────────────────────
const easeInOutCubic = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeInOutSine = t => -(Math.cos(Math.PI * t) - 1) / 2;
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

// ─── Heartbeat pulse state ───────────────────────────────────────────────────
let pulseScale = 1;       // current pulse scale (applied to heart)
let pulseStartTime = null;    // timestamp of last pulse start
let pulseActive = false;

function startPulse() {
    pulseStartTime = performance.now();
    pulseActive = true;
    playHeartbeatTick();
}

function updatePulse(now) {
    if (!pulseActive) return;
    const t = Math.min((now - pulseStartTime) / CFG.PULSE_DURATION, 1);
    // double-bump: 0→peak→0→small-peak→0
    const bump = Math.abs(Math.sin(t * Math.PI * 2));
    pulseScale = 1 + bump * CFG.PULSE_AMOUNT;
    if (t >= 1) { pulseActive = false; pulseScale = 1; }
}

setInterval(startPulse, CFG.PULSE_INTERVAL);

// ─── Heart parametric (unit, 16-unit bounding box) ───────────────────────────
function heartXY(t, scale) {
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    return { x: cx + x * scale, y: cy + y * scale };
}

// Build array of {x,y,z} target positions (z ∈ −1…1 for depth)
function buildTargets(scale) {
    const tgt = [];
    for (let i = 0; i < CFG.PARTICLE_COUNT; i++) {
        const t = (i / CFG.PARTICLE_COUNT) * Math.PI * 2;
        const p = heartXY(t, scale);
        // z: particles near the "equator" of the heart appear closer
        const z = Math.sin(t * 2) * 0.5 + (Math.random() - 0.5) * 0.3;
        tgt.push({ x: p.x, y: p.y, z });
    }
    return tgt;
}

// ─── Particle class ───────────────────────────────────────────────────────────
class Particle {
    constructor(i, target) {
        // Start scattered randomly on screen
        this.x = Math.random() * W;
        this.y = Math.random() * H;
        this.z = target.z;

        this.tx = target.x;
        this.ty = target.y;

        this.vx = 0; this.vy = 0;  // explosion velocity

        // Colour: hue 335-365 (pink-red spectrum)
        this.hue = 335 + Math.random() * 30;
        this.sat = 80 + Math.random() * 20;   // %
        this.lit = 58 + Math.random() * 28;   // %
        this.baseAlpha = 0.55 + Math.random() * 0.45;
        this.alpha = 0;   // fade in during entry

        // Size varies with z (pseudo-depth)  z range: −1 … 1
        this.baseSize = 0.9 + (this.z + 1) * 0.85;

        // Random jitter on pulse
        this.vibPhase = Math.random() * Math.PI * 2;
    }

    setTarget(tx, ty) { this.tx = tx; this.ty = ty; }

    explode() {
        const angle = Math.random() * Math.PI * 2;
        const speed = 5 + Math.random() * 14;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
    }

    vibrate(strength) {
        this.x += Math.cos(this.vibPhase) * strength;
        this.y += Math.sin(this.vibPhase) * strength;
    }

    update(state, entryProgress, now) {
        if (state === 'ENTRY') {
            // ── Smooth morph from random into heart ─────────────────────────
            const ease = easeInOutCubic(entryProgress);
            this.x += (this.tx - this.x) * (CFG.LERP_NORMAL * ease * 3.5);
            this.y += (this.ty - this.y) * (CFG.LERP_NORMAL * ease * 3.5);
            this.alpha = ease * this.baseAlpha;

        } else if (state === 'EXPLODE') {
            // ── Ballistic flight ────────────────────────────────────────────
            this.vx *= 0.96;
            this.vy *= 0.96;
            this.x += this.vx;
            this.y += this.vy;
            this.alpha = this.baseAlpha;

        } else {
            // ── Normal heart orbit (with tilt, mouse attract, pulse vib) ────
            // 3D tilt: shift targets by tiltX / tiltY
            const depth = (this.z + 1) * 0.5;  // 0…1
            const tiltDX = tiltX * CFG.TILT_STRENGTH * depth * 60;
            const tiltDY = tiltY * CFG.TILT_STRENGTH * depth * 40;
            const adjustedTX = this.tx + tiltDX;
            const adjustedTY = this.ty + tiltDY;

            // Mouse attraction
            const mdx = mouse.x - this.x;
            const mdy = mouse.y - this.y;
            const mdist = mdx * mdx + mdy * mdy;
            const mrad = CFG.MOUSE_RADIUS * CFG.MOUSE_RADIUS;
            if (mdist < mrad && mdist > 0) {
                const str = CFG.MOUSE_STRENGTH * (1 - mdist / mrad);
                this.x += mdx * str;
                this.y += mdy * str;
            }

            const lerpF = state === 'REFORM' ? CFG.LERP_REFORM : CFG.LERP_NORMAL;
            this.x += (adjustedTX - this.x) * lerpF;
            this.y += (adjustedTY - this.y) * lerpF;
            this.alpha = this.baseAlpha;

            // Tiny vibration on pulse
            if (pulseActive) {
                const vibStr = pulseScale * 0.6;
                this.vibrate(vibStr);
            }
        }
    }

    draw(state) {
        if (this.alpha <= 0.01) return;

        // Size: base × z-depth × pulse × a bit of random shimmer
        const shimmer = 0.85 + 0.3 * Math.abs(Math.sin(performance.now() * 0.002 + this.vibPhase));
        const sz = this.baseSize * pulseScale * shimmer;

        // ── Radial gradient per particle for bloom glow ─────────────────
        const r = sz * CFG.GLOW_RADIUS;
        const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, r);
        const colour = `hsl(${this.hue}, ${this.sat}%, ${this.lit}%)`;
        grad.addColorStop(0, `hsla(${this.hue}, ${this.sat}%, 95%, ${this.alpha})`);
        grad.addColorStop(0.25, `hsla(${this.hue}, ${this.sat}%, ${this.lit}%, ${this.alpha * 0.9})`);
        grad.addColorStop(1, `hsla(${this.hue}, ${this.sat}%, ${this.lit}%, 0)`);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';   // additive blending = bloom
        ctx.beginPath();
        ctx.arc(this.x, this.y, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();

        // ── Solid core dot ───────────────────────────────────────────────
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = `hsl(${this.hue}, ${this.sat}%, 92%)`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, sz, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// ─── Simulation state machine ─────────────────────────────────────────────────
// States: 'ENTRY' → 'HEART' → 'EXPLODE' → 'REFORM' → 'HEART'
let simState = 'ENTRY';
let entryStart = null;     // performance.now() when entry begins
let particles = [];
let targets = [];

function initParticles() {
    const scale = heartScale();
    targets = buildTargets(scale);
    particles = targets.map((t, i) => new Particle(i, t));
}

function refreshTargets() {
    const scale = heartScale();
    targets = buildTargets(scale);
    particles.forEach((p, i) => p.setTarget(targets[i].x, targets[i].y));
}

function heartScale() {
    return Math.min(W, H) * CFG.BASE_SCALE_K * pulseScale;
}

// ─── Background canvas — animated gradient ────────────────────────────────────
let bgTime = 0;

function drawBackground() {
    bgTime += CFG.BG_SPEED;

    // Shift hue slowly between dark-purple zone (260°) and deep-blue (230°)
    const hue1 = 260 + Math.sin(bgTime) * 20;      // 240–280
    const hue2 = 230 + Math.cos(bgTime * 0.7) * 15; // 215–245

    const grad = bgCtx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.75);
    grad.addColorStop(0, `hsl(${hue1}, 55%, 8%)`);
    grad.addColorStop(0.5, `hsl(${hue2}, 40%, 4%)`);
    grad.addColorStop(1, '#000000');

    bgCtx.fillStyle = grad;
    bgCtx.fillRect(0, 0, W, H);
}

// ─── Bloom overlay ────────────────────────────────────────────────────────────
function drawBloomOverlay() {
    // We copy the main canvas into bloom canvas with a heavy blur to simulate bloom
    bCtx.clearRect(0, 0, W, H);
    bCtx.filter = 'blur(18px)';
    bCtx.drawImage(canvas, 0, 0);
    bCtx.filter = 'none';
}

// ─── Main animation loop ──────────────────────────────────────────────────────
function animate(now) {
    requestAnimationFrame(animate);

    // ── Background
    drawBackground();

    // ── Trail fade on particle canvas for motion-blur feel
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, 0, W, H);

    // ── Pulse update
    updatePulse(now);

    // ── Entry progress
    let entryProgress = 1;
    if (simState === 'ENTRY') {
        if (!entryStart) entryStart = now;
        entryProgress = Math.min((now - entryStart) / (CFG.ENTRY_DURATION * 1000), 1);
        if (entryProgress >= 1) {
            simState = 'HEART';
            showInitialText();
        }
    }

    // ── Smooth tilt toward mouse
    const normX = (mouse.x / W) * 2 - 1;   // −1 … 1
    const normY = (mouse.y / H) * 2 - 1;
    tiltX += (normX - tiltX) * CFG.TILT_SMOOTH;
    tiltY += (normY - tiltY) * CFG.TILT_SMOOTH;

    // ── Keep targets fresh (pulse changes scale every frame)
    if (simState === 'HEART' || simState === 'REFORM') {
        refreshTargets();
    }

    // ── Reform detection
    if (simState === 'REFORM') {
        let settled = true;
        for (const p of particles) {
            const dx = p.tx - p.x, dy = p.ty - p.y;
            if (dx * dx + dy * dy > 9) { settled = false; break; }
        }
        if (settled) simState = 'HEART';
    }

    // ── Draw particles
    for (const p of particles) {
        p.update(simState, entryProgress, now);
        p.draw(simState);
    }

    // ── Bloom overlay (cinematic)
    drawBloomOverlay();
}

// ─── Click / tap — Explode → reform ─────────────────────────────────────────
let explodeCooldown = false;

function handleClick() {
    if (simState === 'ENTRY' || explodeCooldown) return;

    explodeCooldown = true;
    simState = 'EXPLODE';

    // Change love text to "You Are My Universe"
    const loveLineEl = document.getElementById('loveLineEl');
    const loveText = document.getElementById('loveText');
    loveLineEl.textContent = 'You Are My Universe';
    loveText.classList.add('visible');

    // Kick each particle outward
    for (const p of particles) p.explode();

    // After 2 s, start reforming
    setTimeout(() => {
        simState = 'REFORM';
        refreshTargets();
        explodeCooldown = false;
    }, 2000);

    playHeartbeatTick();
}

window.addEventListener('click', handleClick);
window.addEventListener('touchstart', handleClick, { passive: true });

// ─── Text reveal ─────────────────────────────────────────────────────────────
function showInitialText() {
    const el = document.getElementById('loveText');
    const loveLineEl = document.getElementById('loveLineEl');
    loveLineEl.textContent = 'Made With Love';
    // Delay 2 s after entry completes (total ~5 s from start)
    setTimeout(() => el.classList.add('visible'), 2000);
}

// ─── Floating mini-hearts (DOM) ───────────────────────────────────────────────
function spawnFloatingHearts() {
    const container = document.getElementById('floatingHearts');
    const symbols = ['❤️', '🩷', '💕', '💗', '💖', '✨'];

    for (let i = 0; i < CFG.FLOAT_COUNT; i++) {
        const el = document.createElement('span');
        el.className = 'fheart';
        el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        el.setAttribute('aria-hidden', 'true');

        const dur = 7 + Math.random() * 10;        // 7–17 s per float cycle
        const delay = Math.random() * 12;             // stagger start
        const left = 5 + Math.random() * 90;         // % horizontal position
        const size = 0.7 + Math.random() * 0.8;      // rem

        el.style.setProperty('--dur', `${dur}s`);
        el.style.setProperty('--delay', `${delay}s`);
        el.style.left = `${left}%`;
        el.style.fontSize = `${size}rem`;

        container.appendChild(el);
    }
}

// ─── Web Audio — heartbeat tick ───────────────────────────────────────────────
let audioCtx = null;
let interacted = false;

function unlockAudio() {
    if (interacted) return;
    interacted = true;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    window.removeEventListener('pointerdown', unlockAudio);
}

window.addEventListener('pointerdown', unlockAudio, { once: true });

function playHeartbeatTick() {
    if (!audioCtx) return;
    try {
        // Double-thump (lub-dub)
        [0, 0.18].forEach(offset => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.type = 'sine';
            osc.frequency.setValueAtTime(55, audioCtx.currentTime + offset);
            gain.gain.setValueAtTime(0, audioCtx.currentTime + offset);
            gain.gain.linearRampToValueAtTime(0.35, audioCtx.currentTime + offset + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + offset + 0.25);
            osc.start(audioCtx.currentTime + offset);
            osc.stop(audioCtx.currentTime + offset + 0.28);
        });
    } catch (_) { /* silent fail */ }
}

// ─── Resize ───────────────────────────────────────────────────────────────────
function resize() {
    W = bgCanvas.width = canvas.width = bloomCanvas.width = window.innerWidth;
    H = bgCanvas.height = canvas.height = bloomCanvas.height = window.innerHeight;
    cx = W / 2;
    cy = H / 2;
    mouse.x = cx;   // default mouse to centre
    mouse.y = cy;
}

window.addEventListener('resize', () => {
    resize();
    if (simState !== 'EXPLODE') refreshTargets();
});

// ─── Mouse / touch tracking ───────────────────────────────────────────────────
window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
window.addEventListener('touchmove', e => {
    mouse.x = e.touches[0].clientX;
    mouse.y = e.touches[0].clientY;
}, { passive: true });
window.addEventListener('mouseleave', () => { mouse.x = cx; mouse.y = cy; });
window.addEventListener('touchend', () => { mouse.x = cx; mouse.y = cy; });

// ─── Boot ─────────────────────────────────────────────────────────────────────
(function boot() {
    resize();
    initParticles();
    spawnFloatingHearts();
    requestAnimationFrame(animate);
})();
