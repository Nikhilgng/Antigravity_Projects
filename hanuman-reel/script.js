/* ══════════════════════════════════════════════════
   script.js — JAI BAJRANGBALI REEL ENGINE v2
   Video BG + Real Images + Audio + Particles
   ══════════════════════════════════════════════════ */
"use strict";

// ── Config ──────────────────────────────────────────
const SCENE_DURATIONS = [5500, 5500, 6000, 7000, 6000, 9000]; // ms
const TOTAL_TIME = SCENE_DURATIONS.reduce((a, b) => a + b, 0);
const HOOK_DELAY = 3700; // ms before scene 1 starts

// ── State ────────────────────────────────────────────
let currentScene = -1;
let sceneTimer = null;
let progressTimer = null;
let progressTime = 0;
let isMuted = false;

// ── DOM ──────────────────────────────────────────────
const sceneEls = document.querySelectorAll('.scene');
const progressFill = document.getElementById('progress-fill');
const replayBtn = document.getElementById('replay-btn');
const bgVideo = document.getElementById('bg-video');
const muteBtn = document.getElementById('mute-btn');
const dots = document.querySelectorAll('.dot');

// ── Audio Engine (Web Audio API) ─────────────────────
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function makeGain(val) {
    const g = audioCtx.createGain();
    g.gain.value = val;
    g.connect(audioCtx.destination);
    return g;
}

function playTone(freq, duration, type = 'sine', gainVal = 0.3, attack = 0.05, decay = 0.1) {
    if (isMuted) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(gainVal, audioCtx.currentTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + duration);
}

function playDhol() {
    if (isMuted) return;
    const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.9, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
        const t = i / audioCtx.sampleRate;
        const e = Math.exp(-t * 8);
        data[i] = e * (Math.sin(2 * Math.PI * 85 * t) * 0.7 +
            Math.sin(2 * Math.PI * 130 * t) * 0.2 +
            (Math.random() * 2 - 1) * 0.05);
    }
    const src = audioCtx.createBufferSource();
    const gain = audioCtx.createGain();
    src.buffer = buf; gain.gain.value = 0.75;
    src.connect(gain); gain.connect(audioCtx.destination);
    src.start();
}

function playShankh() {
    if (isMuted) return;
    [520, 260].forEach((f, i) => {
        setTimeout(() => {
            playTone(f, 2, 'sine', 0.35, 0.1, 0.3);
            playTone(f * 1.5, 2, 'sine', 0.12, 0.2, 0.4);
        }, i * 180);
    });
}

function playBell() {
    if (isMuted) return;
    [880, 1320, 1760].forEach((f, i) => {
        setTimeout(() => playTone(f, 2.5, 'sine', 0.3 / (i + 1), 0.02, 0.08), i * 80);
    });
}

function playOm() {
    if (isMuted) return;
    [136.1, 272.2, 408.3].forEach((f, i) => {
        playTone(f, 3, 'sine', 0.15 / (i + 1), 0.5, 0.8);
    });
}

function playVictory() {
    if (isMuted) return;
    [261, 329, 392, 523, 659].forEach((f, i) => {
        setTimeout(() => playTone(f, 2.5, 'sine', 0.13, 0.1, 0.4), i * 100);
    });
}

function playRumble() {
    if (isMuted) return;
    playTone(55, 2, 'sawtooth', 0.18, 0.4, 0.8);
    playTone(110, 1.5, 'sawtooth', 0.08, 0.5, 0.9);
}

const SOUNDS = [
    () => { playDhol(); setTimeout(playShankh, 500); },                    // scene 1
    () => { playRumble(); setTimeout(playDhol, 400); setTimeout(playDhol, 900); }, // scene 2
    () => { playOm(); setTimeout(playShankh, 600); },                       // scene 3
    () => { playBell(); setTimeout(playVictory, 250); playDhol(); },        // scene 4
    () => { playOm(); setTimeout(playBell, 700); },                         // scene 5
    () => { playVictory(); setTimeout(playBell, 400); setTimeout(playShankh, 900); } // scene 6
];

function resumeAudio() {
    if (audioCtx.state === 'suspended') audioCtx.resume();
}

// ── Mute ─────────────────────────────────────────────
function toggleMute() {
    isMuted = !isMuted;
    bgVideo.muted = true; // video always muted (no audio track needed)
    muteBtn.textContent = isMuted ? '🔇' : '🔊';
}

// ── Particle System ───────────────────────────────────
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let rafId;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

class Particle {
    constructor(type) {
        this.type = type;
        this.reset();
    }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.7;
        this.vy = (Math.random() - 0.5) * 0.7;
        this.size = Math.random() * 2.2 + 0.5;
        this.life = Math.random();
        this.decay = Math.random() * 0.004 + 0.001;

        switch (this.type) {
            case 'gold':
                this.color = `hsl(${Math.random() * 30 + 38},100%,${60 + Math.random() * 30}%)`;
                break;
            case 'red':
                this.color = `hsl(${Math.random() * 15},100%,${45 + Math.random() * 20}%)`;
                break;
            case 'petal':
                const ps = ['🌸', '🌺', '🌼', '🌻', '✨', '🌷', '🌹', '🍀'];
                this.emoji = ps[Math.floor(Math.random() * ps.length)];
                this.y = -20;
                this.vy = Math.random() * 1.2 + 0.4;
                this.vx = (Math.random() - 0.5) * 1.5;
                this.color = null;
                break;
            default:
                const l = 65 + Math.random() * 35;
                this.color = `hsl(40,80%,${l}%)`;
        }
    }
    update() {
        this.x += this.vx; this.y += this.vy;
        this.life -= this.decay;
        if (this.life <= 0 || this.y > canvas.height + 50) { this.reset(); this.life = 1; }
    }
    draw() {
        if (this.emoji) {
            ctx.globalAlpha = Math.min(this.life, 0.9);
            ctx.font = `${14 + this.size * 4}px serif`;
            ctx.fillText(this.emoji, this.x, this.y);
        } else if (this.color) {
            ctx.globalAlpha = this.life * 0.8;
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }
}

function spawnParticles(type, count) {
    particles = [];
    for (let i = 0; i < count; i++) particles.push(new Particle(type));
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.shadowBlur = 0;
    particles.forEach(p => { p.update(); p.draw(); });
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    rafId = requestAnimationFrame(animateParticles);
}

// ── Petal Rain ────────────────────────────────────────
function spawnPetals() {
    const cont = document.getElementById('petals');
    if (!cont) return;
    cont.innerHTML = '';
    const syms = ['🌸', '🌺', '🌼', '🌻', '✨', '🌷', '🌹', '💛', '🍀'];
    let n = 0;
    const id = setInterval(() => {
        if (++n > 70) { clearInterval(id); return; }
        const el = document.createElement('span');
        el.className = 'petal';
        el.textContent = syms[Math.floor(Math.random() * syms.length)];
        el.style.cssText = `
      left: ${Math.random() * 100}vw;
      font-size: ${0.9 + Math.random() * 1.4}rem;
      animation-duration: ${4 + Math.random() * 5}s;
      animation-delay: ${Math.random() * 3}s;
    `;
        cont.appendChild(el);
        setTimeout(() => el.remove(), 10000);
    }, 200);
}

// ── Scene Visibility Helpers ──────────────────────────
function showTexts(sceneEl) {
    const items = sceneEl.querySelectorAll('.main-text, .sub-text, .pulse-badge, .fear-stats, .relate-text');
    items.forEach((el, i) => {
        setTimeout(() => el.classList.add('vis'), 300 + i * 200);
    });
    const powerItems = sceneEl.querySelectorAll('.power-item');
    powerItems.forEach((el, i) => {
        setTimeout(() => el.classList.add('vis'), 400 + i * 180);
    });
}

function updateDots(idx) {
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
}

// ── Scene Activation ──────────────────────────────────
function activateScene(index) {
    // Deactivate all
    sceneEls.forEach((s, i) => {
        s.classList.remove('active', 'exit');
        if (i < index) s.classList.add('exit');
        // Reset animated children
        s.querySelectorAll('.main-text,.sub-text,.pulse-badge,.fear-stats,.relate-text,.power-item').forEach(el => el.classList.remove('vis'));
    });

    const scene = sceneEls[index];
    scene.classList.add('active');
    updateDots(index);

    // Delayed text reveal
    setTimeout(() => showTexts(scene), 200);

    // Scene-specific extras
    switch (index) {
        case 0: spawnParticles('default', 50); break;
        case 1: spawnParticles('red', 80); break;
        case 2: spawnParticles('gold', 90); break;
        case 3: spawnParticles('gold', 110); break;
        case 4: spawnParticles('default', 60); break;
        case 5: spawnParticles('petal', 60); setTimeout(spawnPetals, 800); break;
    }

    // Audio
    resumeAudio();
    try { SOUNDS[index](); } catch (e) { }
}

// ── Sequencer ─────────────────────────────────────────
function runScene(index) {
    if (index >= sceneEls.length) {
        replayBtn.classList.add('show');
        return;
    }
    currentScene = index;
    activateScene(index);
    sceneTimer = setTimeout(() => runScene(index + 1), SCENE_DURATIONS[index]);
}

// ── Progress ──────────────────────────────────────────
function runProgress() {
    progressTime = 0;
    clearInterval(progressTimer);
    progressTimer = setInterval(() => {
        progressTime += 150;
        const pct = Math.min((progressTime / TOTAL_TIME) * 100, 100);
        progressFill.style.width = pct + '%';
        if (progressTime >= TOTAL_TIME) clearInterval(progressTimer);
    }, 150);
}

// ── Start / Replay ────────────────────────────────────
function startReel() {
    // Reset state
    replayBtn.classList.remove('show');
    progressFill.style.width = '0%';
    clearTimeout(sceneTimer);
    clearInterval(progressTimer);
    if (rafId) cancelAnimationFrame(rafId);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = [];

    sceneEls.forEach(s => {
        s.classList.remove('active', 'exit');
        s.querySelectorAll('.main-text,.sub-text,.pulse-badge,.fear-stats,.relate-text,.power-item').forEach(el => el.classList.remove('vis'));
    });
    dots.forEach(d => d.classList.remove('active'));

    // Start particle loop
    animateParticles();

    // Wait for hook then start
    setTimeout(() => {
        runProgress();
        runScene(0);
    }, HOOK_DELAY);
}

// ── Init ─────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
    // Ensure video plays
    bgVideo.play().catch(() => { });

    // Unlock audio on first tap (iOS)
    const unlock = () => { resumeAudio(); };
    document.addEventListener('touchstart', unlock, { once: true });
    document.addEventListener('click', unlock, { once: true });

    startReel();
});

// For HTML onclick
window.startReel = startReel;
window.toggleMute = toggleMute;
