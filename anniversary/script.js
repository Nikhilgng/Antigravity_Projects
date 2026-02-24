/* ══════════════════════════════════════════════════════════════════════
   ANNIVERSARY WEBSITE — FULL SCRIPT
   Handles: Screens, Audio, Particles, Hearts, Petals, Confetti,
            SVG Avatars, Typewriter, Timeline, Final Reveal,
            HOME SCREEN: Panda Game, Name Ticks, Title Animation
══════════════════════════════════════════════════════════════════════ */

'use strict';

/* ── GLOBALS ─────────────────────────────────────────────────────── */
let G_name1 = '', G_name2 = '', G_date = null;
let audioCtx = null, gainNode = null;
let confettiRunning = false;
let pandaGamePassed = false;   // becomes true after YES is clicked

/* ══════════════════════════════════════════════════════════════════
   1. PARTICLE CANVAS – Soft blush sparkles
══════════════════════════════════════════════════════════════════ */
(function initParticles() {
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * W;
            this.y = Math.random() * H;
            this.r = Math.random() * 2.5 + 0.5;
            this.vx = (Math.random() - 0.5) * 0.3;
            this.vy = (Math.random() - 0.5) * 0.3;
            this.a = Math.random() * 0.6 + 0.1;
            this.da = (Math.random() * 0.005 + 0.002) * (Math.random() < 0.5 ? 1 : -1);
            const t = Math.random();
            // Deep rose + warm pink visible on light bg
            const colors = [
                `rgba(220,80,130,${this.a * 0.5})`,
                `rgba(200,60,110,${this.a * 0.45})`,
                `rgba(232,119,154,${this.a * 0.4})`,
                `rgba(180,80,130,${this.a * 0.55})`,
                `rgba(255,160,200,${this.a * 0.5})`,
            ];
            this.color = colors[Math.floor(Math.random() * colors.length)];
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.a += this.da;
            if (this.a <= 0.05 || this.a >= 0.8) this.da *= -1;
            if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }

    resize();
    for (let i = 0; i < 120; i++) particles.push(new Particle());
    window.addEventListener('resize', resize);

    (function loop() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(loop);
    })();
})();

/* ══════════════════════════════════════════════════════════════════
   2. FLOATING HEARTS
══════════════════════════════════════════════════════════════════ */
(function initFloatingHearts() {
    const layer = document.getElementById('floatingHearts');
    const emojis = ['❤️', '🤍', '💕', '🩷', '💗', '💖', '✨'];
    const count = 18;

    for (let i = 0; i < count; i++) {
        const el = document.createElement('span');
        el.className = 'fheart';
        const size = Math.random() * 1.4 + 0.6;
        const dur = Math.random() * 7 + 7;
        const delay = Math.random() * 10;
        const left = Math.random() * 100;
        el.style.cssText = `
      --size: ${size}rem;
      --dur:  ${dur}s;
      --delay: ${delay}s;
      left: ${left}%;
    `;
        el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        layer.appendChild(el);
    }
})();

/* ══════════════════════════════════════════════════════════════════
   3. WEB AUDIO – Ambient Romantic Tone
══════════════════════════════════════════════════════════════════ */
function initAudio() {
    if (audioCtx) return;
    try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        gainNode = audioCtx.createGain();
        gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
        gainNode.connect(audioCtx.destination);

        // Layered drone: base note + harmonics
        const notes = [220, 277.18, 329.63, 440, 523.25, 659.25];
        notes.forEach((freq, i) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = i % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            gain.gain.setValueAtTime(i === 0 ? 0.5 : 0.15 / (i + 1), audioCtx.currentTime);
            osc.connect(gain);
            gain.connect(gainNode);
            osc.start();
            // Gentle vibrato
            const lfo = audioCtx.createOscillator();
            const lfoGain = audioCtx.createGain();
            lfo.frequency.setValueAtTime(0.3 + i * 0.05, audioCtx.currentTime);
            lfoGain.gain.setValueAtTime(2, audioCtx.currentTime);
            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);
            lfo.start();
        });

        showMusicToast();
    } catch (e) { /* browser blocked */ }
}

function setMusicVolume(v, duration = 2) {
    if (!gainNode) return;
    gainNode.gain.setTargetAtTime(v, audioCtx.currentTime, duration);
}

function showMusicToast() {
    const toast = document.createElement('div');
    toast.id = 'musicToast';
    toast.innerHTML = `<span>🎵</span><span>Ambient music playing</span><span style="margin-left:8px;opacity:.6;font-size:.75rem">tap to toggle</span>`;
    document.body.appendChild(toast);
    let muted = false;
    toast.addEventListener('click', () => {
        muted = !muted;
        setMusicVolume(muted ? 0 : 0.04, 0.5);
        toast.querySelector('span').textContent = muted ? '🔇' : '🎵';
    });
    setTimeout(() => toast.classList.add('hide'), 6000);
}

/* ══════════════════════════════════════════════════════════════════
   4. SCREEN NAVIGATION
══════════════════════════════════════════════════════════════════ */
function transition(fromId, toId, callback) {
    const overlay = document.getElementById('transitionOverlay');
    overlay.classList.add('show');
    setTimeout(() => {
        document.getElementById(fromId).classList.remove('active');
        if (callback) callback();
        document.getElementById(toId).classList.add('active');
        setTimeout(() => overlay.classList.remove('show'), 100);
    }, 500);
}

function goToScreen2() {
    const n1 = document.getElementById('name1').value.trim();
    const n2 = document.getElementById('name2').value.trim();
    if (!n1 || !n2) {
        showError('errorMsg');
        return;
    }
    if (!pandaGamePassed) {
        // Nudge panda section
        const pCard = document.getElementById('pandaSection');
        pCard.style.transform = 'scale(1.03)';
        pCard.style.boxShadow = '0 0 0 3px rgba(232,119,154,0.5)';
        setTimeout(() => { pCard.style.transform = ''; pCard.style.boxShadow = ''; }, 600);
        document.getElementById('bubbleText').textContent = '🐼 First answer me… Do you still love me? 💕';
        return;
    }
    G_name1 = n1; G_name2 = n2;
    initAudio();
    transition('screen1', 'screen2');
}

function goToScreen3() {
    const d = document.getElementById('weddingDate').value;
    if (!d) { showError('dateError'); return; }
    G_date = new Date(d);
    document.getElementById('coupleNameDisplay').textContent =
        `${G_name1} & ${G_name2}`;
    transition('screen2', 'screen3', buildTimeline);
}

function goToFinal() {
    transition('screen3', 'screen4', buildFinalReveal);
}

function goBackTo(n) {
    const current = document.querySelector('.screen.active');
    if (!current) return;
    const from = current.id;
    const to = 'screen' + n;
    if (from === to) return;
    transition(from, to);
}

function showError(id) {
    const el = document.getElementById(id);
    el.classList.remove('hidden');
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
    setTimeout(() => el.classList.add('hidden'), 3000);
}

/* ══════════════════════════════════════════════════════════════════
   5. SVG AVATAR BUILDER
══════════════════════════════════════════════════════════════════ */

// Shared avatar palette
const AP = {
    skin: '#f5cba7',
    skinD: '#e8b087',
    hair: '#3d2010',
    rose: '#e8779a',
    gold: '#e8c97a',
    white: '#ffffff',
    suit: '#2c1a3e',
    dress: '#e8779a',
    blushR: 'rgba(232,119,154,0.5)',
};

function makeMaleSVG(opts = {}) {
    const { x = 0, extra = '', cls = '' } = opts;
    return `
  <svg width="80" height="120" viewBox="0 0 80 120" class="${cls}" style="transform:translateX(${x}px)">
    <!-- Body -->
    <rect x="20" y="65" width="40" height="50" rx="8" fill="${AP.suit}"/>
    <!-- Shirt/tie -->
    <rect x="34" y="65" width="12" height="50" rx="3" fill="white" opacity=".9"/>
    <polygon points="40,72 37,80 43,80" fill="${AP.rose}"/>
    <!-- Neck -->
    <rect x="33" y="57" width="14" height="12" rx="4" fill="${AP.skin}"/>
    <!-- Head -->
    <ellipse cx="40" cy="44" rx="20" ry="22" fill="${AP.skin}"/>
    <!-- Hair -->
    <ellipse cx="40" cy="27" rx="20" ry="12" fill="${AP.hair}"/>
    <!-- Eyes -->
    <circle cx="33" cy="43" r="3" fill="#fff"/>
    <circle cx="47" cy="43" r="3" fill="#fff"/>
    <circle cx="34" cy="43" r="1.5" fill="#3d2010"/>
    <circle cx="48" cy="43" r="1.5" fill="#3d2010"/>
    <!-- Blush -->
    <ellipse cx="29" cy="49" rx="4" ry="2.5" fill="${AP.blushR}"/>
    <ellipse cx="51" cy="49" rx="4" ry="2.5" fill="${AP.blushR}"/>
    <!-- Smile -->
    <path d="M34 52 Q40 57 46 52" stroke="#c0446e" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${extra}
  </svg>`;
}

function makeFemaleSVG(opts = {}) {
    const { x = 0, extra = '', cls = '', dressColor = AP.dress } = opts;
    return `
  <svg width="80" height="120" viewBox="0 0 80 120" class="${cls}" style="transform:translateX(${x}px)">
    <!-- Dress skirt -->
    <path d="M15 80 Q20 115 40 118 Q60 115 65 80 Z" fill="${dressColor}"/>
    <!-- Body top -->
    <rect x="22" y="62" width="36" height="22" rx="8" fill="${dressColor}"/>
    <!-- Neck -->
    <rect x="33" y="55" width="14" height="12" rx="4" fill="${AP.skin}"/>
    <!-- Head -->
    <ellipse cx="40" cy="42" rx="20" ry="22" fill="${AP.skin}"/>
    <!-- Hair long -->
    <ellipse cx="40" cy="28" rx="20" ry="13" fill="${AP.hair}"/>
    <rect x="20" y="30" width="6" height="40" rx="3" fill="${AP.hair}"/>
    <rect x="54" y="30" width="6" height="40" rx="3" fill="${AP.hair}"/>
    <!-- Hair flower -->
    <circle cx="55" cy="26" r="5" fill="${AP.rose}" opacity=".8"/>
    <circle cx="55" cy="26" r="2" fill="${AP.gold}"/>
    <!-- Eyes -->
    <circle cx="33" cy="41" r="3" fill="#fff"/>
    <circle cx="47" cy="41" r="3" fill="#fff"/>
    <circle cx="34" cy="41" r="1.5" fill="#3d2010"/>
    <circle cx="48" cy="41" r="1.5" fill="#3d2010"/>
    <!-- Lashes -->
    <line x1="31" y1="38" x2="30" y2="36" stroke="#3d2010" stroke-width="1"/>
    <line x1="33" y1="37" x2="33" y2="35" stroke="#3d2010" stroke-width="1"/>
    <line x1="35" y1="38" x2="36" y2="36" stroke="#3d2010" stroke-width="1"/>
    <line x1="45" y1="38" x2="44" y2="36" stroke="#3d2010" stroke-width="1"/>
    <line x1="47" y1="37" x2="47" y2="35" stroke="#3d2010" stroke-width="1"/>
    <line x1="49" y1="38" x2="50" y2="36" stroke="#3d2010" stroke-width="1"/>
    <!-- Blush -->
    <ellipse cx="29" cy="47" rx="4" ry="2.5" fill="${AP.blushR}"/>
    <ellipse cx="51" cy="47" rx="4" ry="2.5" fill="${AP.blushR}"/>
    <!-- Smile -->
    <path d="M34 50 Q40 55 46 50" stroke="#c0446e" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${extra}
  </svg>`;
}

/* ── Heart pop animation SVG ── */
function heartPopSVG() {
    return `
  <svg width="40" height="40" viewBox="0 0 40 40" style="position:absolute;top:-10px;left:50%;transform:translateX(-50%);overflow:visible">
    <defs>
      <style>
        .hpop { animation: heartPop 1.2s ease infinite; transform-origin:20px 20px; }
        @keyframes heartPop {
          0%,100% { transform:scale(0.8); opacity:0.6; }
          50%      { transform:scale(1.3); opacity:1; }
        }
      </style>
    </defs>
    <text x="8" y="28" font-size="24" class="hpop">❤️</text>
  </svg>`;
}

/* ── Ring sparkle extra ── */
function ringSparkle() {
    return `
    <g class="ring-sparkle">
      <text x="54" y="20" font-size="14" style="animation:ringSpark 1s ease-in-out infinite alternate">💍</text>
    </g>
    <style>
      @keyframes ringSpark {
        from { transform: scale(1) rotate(-10deg); opacity:0.7; }
        to   { transform: scale(1.3) rotate(10deg); opacity:1; }
      }
    </style>`;
}

/* ── Wedding groom top hat ── */
function groomHat() {
    return `
    <rect x="25" y="8" width="30" height="5" rx="2" fill="#1a0a10"/>
    <rect x="30" y="-8" width="20" height="18" rx="3" fill="#1a0a10"/>`;
}

/* ── Bride veil ── */
function brideVeil() {
    return `
    <path d="M20,20 Q40,5 60,20 L65,70 Q50,60 40,80 Q30,60 15,70 Z"
          fill="white" opacity="0.55"/>`;
}

/* ── Flower shower ── */
function spawnFlowers(container) {
    const flowers = ['🌸', '🌼', '🌺', '✿', '🏵'];
    setInterval(() => {
        const f = document.createElement('span');
        f.className = 'flower';
        f.textContent = flowers[Math.floor(Math.random() * flowers.length)];
        f.style.cssText = `left:${Math.random() * 100}%;animation-duration:${Math.random() * 2 + 2}s;animation-delay:${Math.random() * 0.5}s;font-size:${Math.random() * 0.8 + 0.8}rem`;
        container.appendChild(f);
        setTimeout(() => f.remove(), 4000);
    }, 350);
}

/* ══════════════════════════════════════════════════════════════════
   6. BUILD TIMELINE SCENES
══════════════════════════════════════════════════════════════════ */
function buildTimeline() {
    // Scene 1 – First Meet
    const s1 = document.getElementById('scene-meet');
    s1.style.position = 'relative';
    s1.innerHTML =
        makeMaleSVG({ cls: 'av-bounce', x: -5 }) +
        heartPopSVG() +
        makeFemaleSVG({ cls: 'av-bounce', x: 5 });

    // Scene 2 – Engagement
    const s2 = document.getElementById('scene-engagement');
    s2.innerHTML =
        makeMaleSVG({ cls: 'av-glow', extra: ringSparkle(), x: -5 }) +
        makeFemaleSVG({ cls: 'av-glow', x: 5 });

    // Scene 3 – Wedding Day
    const s3 = document.getElementById('scene-wedding');
    s3.style.position = 'relative';
    s3.innerHTML =
        makeMaleSVG({ cls: 'av-glow', extra: groomHat(), x: -5 }) +
        makeFemaleSVG({ cls: 'av-glow', extra: brideVeil(), dressColor: '#fff8f3', x: 5 });
    spawnFlowers(s3);

    // Scene 4 – Today
    const s4 = document.getElementById('scene-today');
    s4.innerHTML =
        makeMaleSVG({ cls: 'av-bounce', x: 0 }) +
        makeFemaleSVG({ cls: 'av-bounce', x: -10 });

    // Trigger timeline animation
    setTimeout(animateTimeline, 300);
}

/* ══════════════════════════════════════════════════════════════════
   7. TIMELINE SCROLL / AUTO ANIMATION
══════════════════════════════════════════════════════════════════ */
function animateTimeline() {
    const events = document.querySelectorAll('.timeline-event');

    // Use IntersectionObserver for scroll-based reveal
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    el.classList.add('visible');
                    startTypewriter(el.querySelector('.typewriter'));
                    io.unobserve(el);
                }
            });
        }, { threshold: 0.25 });
        events.forEach(e => io.observe(e));
    } else {
        // Fallback: stagger
        events.forEach((e, i) => {
            setTimeout(() => {
                e.classList.add('visible');
                startTypewriter(e.querySelector('.typewriter'));
            }, i * 600);
        });
    }
}

/* ══════════════════════════════════════════════════════════════════
   8. TYPEWRITER EFFECT
══════════════════════════════════════════════════════════════════ */
function startTypewriter(el) {
    if (!el || el.dataset.typed) return;
    el.dataset.typed = '1';
    const text = el.dataset.text || '';
    el.textContent = '';
    let i = 0;
    const iv = setInterval(() => {
        el.textContent += text[i++];
        if (i >= text.length) clearInterval(iv);
    }, 50);
}

/* ══════════════════════════════════════════════════════════════════
   9. FINAL REVEAL BUILD
══════════════════════════════════════════════════════════════════ */
function buildFinalReveal() {
    // Names
    document.getElementById('finalNames').textContent = `${G_name1} & ${G_name2}`;

    // Calculate years
    let yearsText = '';
    if (G_date) {
        const now = new Date();
        const diffMs = now - G_date;
        const years = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365.25));
        const months = Math.floor((diffMs % (1000 * 60 * 60 * 24 * 365.25)) / (1000 * 60 * 60 * 24 * 30.44));
        if (years > 0) {
            yearsText = `Celebrating ${years} Beautiful Year${years !== 1 ? 's' : ''} Together 🌹`;
        } else if (months > 0) {
            yearsText = `Celebrating ${months} Beautiful Month${months !== 1 ? 's' : ''} Together 🌹`;
        } else {
            yearsText = 'Every Day is a Beautiful Chapter Together 🌹';
        }
    }
    document.getElementById('finalYears').textContent = yearsText;

    // Music volume increase
    setMusicVolume(0.12, 3);

    // Rose petals
    startRosePetals();

    // Confetti burst
    setTimeout(startConfetti, 800);
}

/* ══════════════════════════════════════════════════════════════════
   10. ROSE PETALS
══════════════════════════════════════════════════════════════════ */
function startRosePetals() {
    const layer = document.getElementById('rosePetals');
    layer.classList.remove('hidden');
    const petals = ['🌹', '🌺', '🌸', '🏵️', '✿'];
    for (let i = 0; i < 30; i++) {
        const p = document.createElement('span');
        p.className = 'petal';
        const size = Math.random() * 1.5 + 0.8;
        const dur = Math.random() * 4 + 4;
        const delay = Math.random() * 6;
        const left = Math.random() * 110 - 5;
        const swing = (Math.random() - 0.5) * 80;
        p.style.cssText = `--psize:${size}rem;--pdur:${dur}s;--pdelay:${delay}s;--swing:${swing}px;left:${left}%`;
        p.textContent = petals[Math.floor(Math.random() * petals.length)];
        layer.appendChild(p);
    }
}

/* ══════════════════════════════════════════════════════════════════
   11. CONFETTI
══════════════════════════════════════════════════════════════════ */
function startConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    canvas.classList.remove('hidden');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#e8779a', '#e8c97a', '#f5cba7', '#fde8e8', '#c0446e', '#b8933a', '#fff'];
    const pieces = [];
    const shapes = ['rect', 'circle', 'heart'];

    class Piece {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = -10;
            this.w = Math.random() * 10 + 6;
            this.h = Math.random() * 6 + 4;
            this.r = Math.random() * Math.PI * 2;
            this.dr = (Math.random() - 0.5) * 0.15;
            this.vx = (Math.random() - 0.5) * 3;
            this.vy = Math.random() * 3 + 2;
            this.c = colors[Math.floor(Math.random() * colors.length)];
            this.s = shapes[Math.floor(Math.random() * shapes.length)];
            this.a = 1;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            this.r += this.dr;
            if (this.y > canvas.height) this.a = 0;
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = this.a;
            ctx.translate(this.x, this.y);
            ctx.rotate(this.r);
            ctx.fillStyle = this.c;
            if (this.s === 'rect') {
                ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
            } else if (this.s === 'circle') {
                ctx.beginPath();
                ctx.arc(0, 0, this.w / 2, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // heart
                ctx.beginPath();
                ctx.moveTo(0, -this.w / 4);
                ctx.bezierCurveTo(this.w / 2, -this.w, this.w, 0, 0, this.w / 2);
                ctx.bezierCurveTo(-this.w, 0, -this.w / 2, -this.w, 0, -this.w / 4);
                ctx.fill();
            }
            ctx.restore();
        }
    }

    // Burst: add 200 pieces
    for (let i = 0; i < 200; i++) pieces.push(new Piece());

    confettiRunning = true;
    let tick = 0;

    function loop() {
        tick++;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = pieces.length - 1; i >= 0; i--) {
            pieces[i].update();
            pieces[i].draw();
            if (pieces[i].a <= 0) pieces.splice(i, 1);
        }
        // Trickle more pieces for 5 seconds
        if (tick < 150 && tick % 3 === 0) pieces.push(new Piece());
        if (pieces.length > 0) requestAnimationFrame(loop);
        else {
            confettiRunning = false;
            canvas.classList.add('hidden');
        }
    }
    loop();
}

/* ══════════════════════════════════════════════════════════════════
   12. SPARKLE EFFECT ON BUTTON HOVER (Mouse trail)
══════════════════════════════════════════════════════════════════ */
document.addEventListener('mousemove', (e) => {
    if (Math.random() > 0.85) {
        const spark = document.createElement('span');
        spark.textContent = ['✨', '💫', '⭐', '✦'][Math.floor(Math.random() * 4)];
        spark.style.cssText = `
      position:fixed;left:${e.clientX}px;top:${e.clientY}px;
      pointer-events:none;z-index:9999;font-size:${Math.random() * 0.8 + 0.6}rem;
      animation:sparkFade 0.8s ease forwards;transform:translate(-50%,-50%)`;
        document.body.appendChild(spark);
        setTimeout(() => spark.remove(), 800);
    }
});

// Inject sparkle fade keyframe
const sparkStyle = document.createElement('style');
sparkStyle.textContent = `
  @keyframes sparkFade {
    0%   { opacity:1; transform: translate(-50%,-50%) scale(1) translateY(0); }
    100% { opacity:0; transform: translate(-50%,-50%) scale(0.3) translateY(-20px); }
  }`;
document.head.appendChild(sparkStyle);

/* ══════════════════════════════════════════════════════════════════
   13. PARALLAX BACKGROUND
══════════════════════════════════════════════════════════════════ */
document.addEventListener('mousemove', (e) => {
    const mx = (e.clientX / window.innerWidth - 0.5) * 20;
    const my = (e.clientY / window.innerHeight - 0.5) * 20;
    document.body.style.backgroundPositionX = `calc(50% + ${mx}px)`;
    document.body.style.backgroundPositionY = `calc(50% + ${my}px)`;
});

/* ══════════════════════════════════════════════════════════════════
   14. HANDLE WINDOW RESIZE
══════════════════════════════════════════════════════════════════ */
window.addEventListener('resize', () => {
    const confCanvas = document.getElementById('confettiCanvas');
    if (!confCanvas.classList.contains('hidden')) {
        confCanvas.width = window.innerWidth;
        confCanvas.height = window.innerHeight;
    }
});

/* ══════════════════════════════════════════════════════════════════
   15. KEYBOARD: Enter to advance
══════════════════════════════════════════════════════════════════ */
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const s = document.querySelector('.screen.active');
    if (!s) return;
    if (s.id === 'screen1') goToScreen2();
    if (s.id === 'screen2') goToScreen3();
});

/* ══════════════════════════════════════════════════════════════════
   16. INIT – Trigger audio on first touch (mobile)
══════════════════════════════════════════════════════════════════ */
document.addEventListener('touchstart', () => { initAudio(); }, { once: true });
document.addEventListener('click', () => { initAudio(); }, { once: true });

/* ══════════════════════════════════════════════════════════════════
   17. HOME SCREEN – Title Typewriter
══════════════════════════════════════════════════════════════════ */
(function initHomeTitle() {
    const el = document.getElementById('homeTitle');
    if (!el) return;
    const text = 'From First Meet\nto Forever 💍';
    let i = 0;
    const iv = setInterval(() => {
        const ch = text[i];
        if (ch === '\n') {
            el.innerHTML += '<br/>';
        } else {
            el.innerHTML += ch;
        }
        i++;
        if (i >= text.length) {
            clearInterval(iv);
            el.classList.add('done'); // hides cursor
        }
    }, 70);
})();

/* ══════════════════════════════════════════════════════════════════
   18. NAME INPUT – Live validation ticks & preview
══════════════════════════════════════════════════════════════════ */
function onNameInput(n) {
    const input = document.getElementById('name' + n);
    const tick = document.getElementById('tick' + n);
    const val = input.value.trim();
    const filled = val.length > 0;

    tick.classList.toggle('show', filled);
    input.classList.toggle('valid', filled);

    // Update heart-between
    const n1 = document.getElementById('name1').value.trim();
    const n2 = document.getElementById('name2').value.trim();
    const hb = document.getElementById('heartBetween');
    hb.textContent = (n1 && n2) ? '❤️' : '🤍';
    hb.classList.toggle('lit', !!(n1 && n2));

    // Update name preview banner
    const preview = document.getElementById('namePreview');
    const previewText = document.getElementById('previewText');
    if (n1 && n2) {
        previewText.textContent = `✨ ${n1}  &  ${n2} ✨`;
        preview.classList.add('visible');
    } else if (n1 || n2) {
        previewText.textContent = val ? `🌸 ${val}` : '';
        preview.classList.add('visible');
    } else {
        preview.classList.remove('visible');
        previewText.textContent = '';
    }
}

/* ══════════════════════════════════════════════════════════════════
   19. PANDA SVG BUILDER
══════════════════════════════════════════════════════════════════ */
function makePandaSVG(flipped = false, expression = 'normal') {
    const mouth = expression === 'happy'
        ? `<path d="M34 58 Q40 65 46 58" stroke="#333" stroke-width="2.5" fill="none" stroke-linecap="round"/>
           <text x="34" y="70" font-size="10">💕</text>`
        : expression === 'sad'
            ? `<path d="M34 62 Q40 58 46 62" stroke="#333" stroke-width="2" fill="none" stroke-linecap="round"/>`
            : `<path d="M34 60 Q40 64 46 60" stroke="#333" stroke-width="2" fill="none" stroke-linecap="round"/>`;

    const flip = flipped ? 'transform="scale(-1,1) translate(-120,0)"' : '';

    return `
    <svg width="120" height="150" viewBox="0 0 120 150" class="panda-svg">
      <g ${flip}>
        <!-- Body -->
        <ellipse cx="60" cy="110" rx="38" ry="42" fill="white" stroke="#e0e0e0" stroke-width="1.5"/>
        <!-- Belly circle -->
        <ellipse cx="60" cy="115" rx="22" ry="26" fill="#f8f8f8"/>
        <!-- Arms -->
        <ellipse cx="22" cy="100" rx="16" ry="10" fill="#222" transform="rotate(-30 22 100)"/>
        <ellipse cx="98" cy="100" rx="16" ry="10" fill="#222" transform="rotate(30 98 100)"/>
        <!-- Legs -->
        <ellipse cx="42" cy="145" rx="14" ry="9"  fill="#222"/>
        <ellipse cx="78" cy="145" rx="14" ry="9"  fill="#222"/>
        <!-- Head -->
        <circle cx="60" cy="52" r="38" fill="white" stroke="#e0e0e0" stroke-width="1"/>
        <!-- Ear patches -->
        <circle cx="28" cy="22" r="15" fill="#222"/>
        <circle cx="92" cy="22" r="15" fill="#222"/>
        <circle cx="28" cy="22" r="8"  fill="#444"/>
        <circle cx="92" cy="22" r="8"  fill="#444"/>
        <!-- Eye patches -->
        <ellipse cx="43" cy="48" rx="12" ry="13" fill="#222"/>
        <ellipse cx="77" cy="48" rx="12" ry="13" fill="#222"/>
        <!-- Eyes -->
        <circle cx="43" cy="48" r="6"  fill="white"/>
        <circle cx="77" cy="48" r="6"  fill="white"/>
        <circle cx="44" cy="48" r="3"  fill="#111"/>
        <circle cx="78" cy="48" r="3"  fill="#111"/>
        <!-- Eye shine -->
        <circle cx="46" cy="46" r="1.5" fill="white"/>
        <circle cx="80" cy="46" r="1.5" fill="white"/>
        <!-- Nose -->
        <ellipse cx="60" cy="58" rx="6" ry="4" fill="#e8779a"/>
        <!-- Mouth -->
        ${mouth}
        <!-- Blush -->
        <ellipse cx="36" cy="62" rx="8" ry="5" fill="rgba(232,119,154,0.35)"/>
        <ellipse cx="84" cy="62" rx="8" ry="5" fill="rgba(232,119,154,0.35)"/>
      </g>
    </svg>`;
}

/* ══════════════════════════════════════════════════════════════════
   20. INIT PANDAS on page load
══════════════════════════════════════════════════════════════════ */
(function initPandas() {
    const left = document.getElementById('pandaLeft');
    const right = document.getElementById('pandaRight');
    if (!left || !right) return;
    left.innerHTML = makePandaSVG(false, 'normal');
    right.innerHTML = makePandaSVG(true, 'normal');

    // Bouncy idle animations
    const svgs = document.querySelectorAll('.panda-svg');
    svgs.forEach((svg, i) => {
        svg.style.cssText = `
            animation: pandaIdle ${2 + i * 0.3}s ease-in-out infinite;
            filter: drop-shadow(0 6px 16px rgba(200,100,150,0.2));
            display: block;
        `;
    });

    // Inject panda idle keyframe
    if (!document.getElementById('pandaKeyframes')) {
        const s = document.createElement('style');
        s.id = 'pandaKeyframes';
        s.textContent = `
            @keyframes pandaIdle {
                0%,100% { transform: translateY(0) rotate(-2deg); }
                50%      { transform: translateY(-8px) rotate(2deg); }
            }
            @keyframes pandaHappy {
                0%   { transform: scale(1) rotate(0); }
                25%  { transform: scale(1.12) rotate(-5deg); }
                50%  { transform: scale(1.18) rotate(5deg); }
                75%  { transform: scale(1.12) rotate(-3deg); }
                100% { transform: scale(1) rotate(0); }
            }
            @keyframes pandaSad {
                0%,100% { transform: translateY(0); }
                50%      { transform: translateY(4px); }
            }`;
        document.head.appendChild(s);
    }
})();

/* ══════════════════════════════════════════════════════════════════
   21. PANDA GAME – YES/NO handlers
══════════════════════════════════════════════════════════════════ */
function pandaYes() {
    pandaGamePassed = true;
    const left = document.getElementById('pandaLeft');
    const right = document.getElementById('pandaRight');

    // Update pandas to happy face
    left.innerHTML = makePandaSVG(false, 'happy');
    right.innerHTML = makePandaSVG(true, 'happy');
    left.querySelector('.panda-svg').style.cssText = 'animation: pandaHappy 0.6s ease 3; display:block; filter: drop-shadow(0 6px 16px rgba(200,100,150,0.3));';
    right.querySelector('.panda-svg').style.cssText = 'animation: pandaHappy 0.6s ease 3 0.1s; display:block; filter: drop-shadow(0 6px 16px rgba(200,100,150,0.3));';

    // Speech bubble update
    document.getElementById('bubbleText').textContent = '🐼💕 Yaaayyy!! Let the journey begin! 🥰';

    // Hide YES/NO buttons
    document.getElementById('pandaBtns').style.opacity = '0';
    document.getElementById('pandaBtns').style.pointerEvents = 'none';

    // Burst hearts from the panda area
    burstPandaHearts();

    // Show begin button after delay
    setTimeout(() => {
        document.getElementById('beginWrap').classList.add('visible');
        // Scroll to it smoothly
        document.getElementById('beginWrap').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 1200);
}

function pandaNo() {
    // Sad pandas + funny message + the NO button runs away!
    const left = document.getElementById('pandaLeft');
    const right = document.getElementById('pandaRight');
    left.innerHTML = makePandaSVG(false, 'sad');
    right.innerHTML = makePandaSVG(true, 'sad');
    left.querySelector('.panda-svg').style.cssText = 'animation: pandaSad 1s ease infinite; display:block;';
    right.querySelector('.panda-svg').style.cssText = 'animation: pandaSad 1s ease infinite 0.2s; display:block;';

    document.getElementById('bubbleText').textContent = '😢 Nooo… try again, please! 🥺';

    // Make the NO button run to a random position
    const noBtn = document.getElementById('noBtn');
    const px = (Math.random() - 0.5) * 200;
    const py = (Math.random() - 0.5) * 100;
    noBtn.style.transform = `translate(${px}px, ${py}px) rotate(${(Math.random() - 0.5) * 30}deg)`;
    noBtn.style.transition = 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1)';

    // After 2s, recover pandas
    setTimeout(() => {
        left.innerHTML = makePandaSVG(false, 'normal');
        right.innerHTML = makePandaSVG(true, 'normal');
        document.getElementById('bubbleText').textContent = '🐼 Do you still love me?';
        noBtn.style.transform = '';
    }, 2000);
}

function burstPandaHearts() {
    const container = document.getElementById('pandaHearts');
    const emojis = ['❤️', '💕', '💗', '💖', '💓', '🩷', '✨'];
    for (let i = 0; i < 24; i++) {
        const h = document.createElement('span');
        h.className = 'ph';
        const ox = (Math.random() - 0.5) * 180;
        const oy = -(Math.random() * 120 + 40);
        const size = Math.random() * 1.2 + 0.7;
        const dur = Math.random() * 0.6 + 0.8;
        const hx = 30 + Math.random() * 40;
        const hy = 30 + Math.random() * 40;
        h.style.cssText = `--hs:${size}rem;--hd:${dur}s;--hx:${hx}%;--hy:${hy}%;--hox:${ox}px;--hoy:${oy}px;animation-delay:${i * 0.04}s`;
        h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        container.appendChild(h);
    }
    // Also fire full-screen sparkle rain for 1.5 seconds
    let rainCount = 0;
    const rainIv = setInterval(() => {
        rainCount++;
        if (rainCount > 30) { clearInterval(rainIv); return; }
        const s = document.createElement('span');
        s.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        s.style.cssText = `
            position:fixed;
            left:${Math.random() * 100}vw;
            top:${Math.random() * 60}vh;
            font-size:${Math.random() * 1.4 + 0.7}rem;
            pointer-events:none;
            z-index:9999;
            animation: sparkFade 1.2s ease forwards;
        `;
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 1200);
    }, 50);
}
