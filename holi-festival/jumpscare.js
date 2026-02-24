/* ═══════════════════════════════════════════════════════════
   HOLI FESTIVAL – JUMPSCARE ENGINE v2.0
   jumpscare.js
═══════════════════════════════════════════════════════════ */

'use strict';

// ════════════════════════════════════════════════════════════
// TRIGGER JUMPSCARE
// ════════════════════════════════════════════════════════════
function triggerJumpscare() {
    const jumpSection = document.getElementById('section-jumpscare');
    const balloon = document.getElementById('balloon-projectile');
    const splash = document.getElementById('splash-overlay');
    const flashEl = document.getElementById('flash-overlay');

    // Activate overlay (transparent passthrough section)
    jumpSection.classList.add('active');
    jumpSection.style.zIndex = '200';

    // Reset
    balloon.classList.remove('fly');
    splash.classList.remove('explode');
    flashEl.classList.remove('flash');
    balloon.style.opacity = '0';

    document.querySelectorAll('.mini-balloon').forEach(m => m.classList.remove('scatter'));

    // Pre-launch subtle pulse on screen
    document.body.classList.add('pre-launch-pulse');
    setTimeout(() => document.body.classList.remove('pre-launch-pulse'), 900);

    // Small delay then THROW
    setTimeout(() => {
        balloon.style.opacity = '1';
        balloon.classList.add('fly');

        // Mini balloons scatter simultaneously
        setTimeout(() => {
            document.querySelectorAll('.mini-balloon').forEach(m => m.classList.add('scatter'));
        }, 300);

        // Spawn pichkari water spray streaks
        spawnWaterStreaks();

        // EXPLODE on hit
        setTimeout(() => {
            triggerSplashExplosion();
        }, 820);

    }, 150);
}

// ════════════════════════════════════════════════════════════
// WATER STREAK EFFECTS (pichkari spray before balloon hits)
// ════════════════════════════════════════════════════════════
function spawnWaterStreaks() {
    const js = document.getElementById('section-jumpscare');
    const CX = window.innerWidth / 2;
    const CY = window.innerHeight / 2;

    const streakColors = ['#00C9FF', '#26de81', '#F7B731', '#FF3CAC', '#ffffff'];
    const COUNT = 12;

    for (let i = 0; i < COUNT; i++) {
        setTimeout(() => {
            const angle = Math.random() * Math.PI * 2;
            const len = 40 + Math.random() * 80;
            const streak = document.createElement('div');

            streak.style.cssText = `
        position:absolute;
        width:${len}px; height:${3 + Math.random() * 4}px;
        background:${streakColors[i % streakColors.length]};
        border-radius:100px;
        left:${CX}px; top:${CY}px;
        transform:rotate(${angle * 180 / Math.PI}deg);
        transform-origin:left center;
        opacity:0;
        filter:blur(1px);
        z-index:115;
        pointer-events:none;
        animation:streakAnimate 0.5s ease-out forwards;
      `;

            const styleEl = document.createElement('style');
            styleEl.textContent = `
        @keyframes streakAnimate {
          0%   { opacity:0; transform:rotate(${angle * 180 / Math.PI}deg) scaleX(0); }
          30%  { opacity:0.9; transform:rotate(${angle * 180 / Math.PI}deg) scaleX(1); }
          100% { opacity:0; transform:rotate(${angle * 180 / Math.PI}deg) scaleX(1) translateX(${20 + Math.random() * 40}px); }
        }
      `;
            document.head.appendChild(styleEl);
            js.appendChild(streak);

            setTimeout(() => { streak.remove(); styleEl.remove(); }, 600);
        }, i * 30);
    }
}

// ════════════════════════════════════════════════════════════
// SPLASH EXPLOSION
// ════════════════════════════════════════════════════════════
function triggerSplashExplosion() {
    const splash = document.getElementById('splash-overlay');
    const flashEl = document.getElementById('flash-overlay');
    const balloon = document.getElementById('balloon-projectile');
    const canvas = document.getElementById('splash-canvas');

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Draw static canvas splash
    drawSplashExplosion(canvas);

    // Spawn animated splat dots
    spawnSplatDots();

    // Show splash
    splash.classList.add('explode');

    // Flash
    setTimeout(() => flashEl.classList.add('flash'), 25);

    // Screen shake
    document.body.classList.add('shake');
    setTimeout(() => document.body.classList.remove('shake'), 560);

    // Web Audio impact sound
    playSplashSound();

    balloon.style.opacity = '0';

    // Transition to final section
    setTimeout(() => {
        document.getElementById('section-jumpscare').classList.remove('active');
        document.getElementById('section-jumpscare').style.zIndex = '';
        showFinalSection();
    }, 1900);
}

// ════════════════════════════════════════════════════════════
// SPLAT DOTS – animated color blobs flying outward
// ════════════════════════════════════════════════════════════
function spawnSplatDots() {
    const js = document.getElementById('section-jumpscare');
    const CX = window.innerWidth / 2;
    const CY = window.innerHeight / 2;
    const COLS = ['#FF3CAC', '#00C9FF', '#F7B731', '#26de81', '#FF5B5B', '#8B2FC9', '#FF9F43'];
    const COUNT = 24;

    for (let i = 0; i < COUNT; i++) {
        const angle = (i / COUNT) * Math.PI * 2 + Math.random() * 0.5;
        const dist = 120 + Math.random() * 250;
        const size = 12 + Math.random() * 35;
        const color = COLS[i % COLS.length];
        const sx = Math.cos(angle) * dist;
        const sy = Math.sin(angle) * dist;
        const delay = Math.random() * 80;

        const dot = document.createElement('div');
        dot.style.cssText = `
      position:absolute;
      width:${size}px; height:${size}px;
      background:${color};
      border-radius:50%;
      left:${CX - size / 2}px; top:${CY - size / 2}px;
      z-index:126;
      pointer-events:none;
      box-shadow:0 0 ${size * 0.8}px ${color};
      animation:splatDotFly 0.9s cubic-bezier(0.22,1,0.36,1) ${delay}ms forwards;
      --tx:${sx}px; --ty:${sy}px;
    `;

        const style = document.createElement('style');
        const uid = `sd${i}${Date.now()}`;
        style.textContent = `
      @keyframes splatDotFly_${uid} {
        0%   { opacity:1; transform:translate(0,0) scale(0.2); }
        60%  { opacity:1; transform:translate(${sx * 0.8}px, ${sy * 0.8}px) scale(1); }
        100% { opacity:0; transform:translate(${sx}px, ${sy}px) scale(0.6); }
      }
    `;
        dot.style.animation = `splatDotFly_${uid} 0.9s cubic-bezier(0.22,1,0.36,1) ${delay}ms forwards`;
        document.head.appendChild(style);
        js.appendChild(dot);

        setTimeout(() => { dot.remove(); style.remove(); }, 1100);
    }
}

// ════════════════════════════════════════════════════════════
// CANVAS SPLASH (static rich image)
// ════════════════════════════════════════════════════════════
function drawSplashExplosion(canvas) {
    const ctx = canvas.getContext('2d');
    const CX = canvas.width / 2;
    const CY = canvas.height / 2;

    const COLORS = ['#FF3CAC', '#00C9FF', '#F7B731', '#26de81', '#FF5B5B', '#8B2FC9', '#FF9F43', '#fd79a8', '#ffffff'];

    // Very dark near-black base
    ctx.fillStyle = '#080210';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // ── Radiating color blobs ──
    for (let ring = 0; ring < 7; ring++) {
        const numBlobs = 8 + ring * 4;
        const baseRadius = 50 + ring * 85;

        for (let i = 0; i < numBlobs; i++) {
            const angle = (i / numBlobs) * Math.PI * 2 + ring * 0.25 + Math.random() * 0.3;
            const dist = baseRadius * (0.65 + Math.random() * 0.7);
            const x = CX + Math.cos(angle) * dist;
            const y = CY + Math.sin(angle) * dist;
            const r = Math.max(5, 35 + Math.random() * 90 - ring * 5);
            const color = COLORS[(i + ring * 3) % COLORS.length];

            const g = ctx.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, color + 'FF');
            g.addColorStop(0.45, color + 'BB');
            g.addColorStop(1, color + '00');

            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fillStyle = g;
            ctx.fill();
        }
    }

    // ── Splash drip strokes ──
    for (let d = 0; d < 30; d++) {
        const angle = Math.random() * Math.PI * 2;
        const lenMin = 80, lenMax = 280;
        const len = lenMin + Math.random() * (lenMax - lenMin);
        const sx = CX + Math.cos(angle) * 40;
        const sy = CY + Math.sin(angle) * 40;
        const ex = CX + Math.cos(angle) * len;
        const ey = CY + Math.sin(angle) * len;
        const cx1 = sx + (Math.random() - 0.5) * 100;
        const cy1 = sy + (Math.random() - 0.5) * 100;
        const color = COLORS[Math.floor(Math.random() * COLORS.length)];

        // Stroke
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(cx1, cy1, ex, ey);
        ctx.lineWidth = 6 + Math.random() * 14;
        ctx.strokeStyle = color + 'CC';
        ctx.lineCap = 'round';
        ctx.stroke();

        // Droplet clusters at end
        for (let c = 0; c < 3; c++) {
            const dropR = 5 + Math.random() * 18;
            const ox = (Math.random() - 0.5) * 30;
            const oy = (Math.random() - 0.5) * 30;
            const dg = ctx.createRadialGradient(ex + ox, ey + oy, 0, ex + ox, ey + oy, dropR);
            dg.addColorStop(0, color);
            dg.addColorStop(1, color + '00');
            ctx.beginPath();
            ctx.arc(ex + ox, ey + oy, dropR, 0, Math.PI * 2);
            ctx.fillStyle = dg;
            ctx.fill();
        }
    }

    // ── Bright explosion center ──
    const coreG = ctx.createRadialGradient(CX, CY, 0, CX, CY, 220);
    coreG.addColorStop(0, '#FFFFFF');
    coreG.addColorStop(0.1, '#ffe0f0');
    coreG.addColorStop(0.25, '#FF3CAC');
    coreG.addColorStop(0.5, '#8B2FC9AA');
    coreG.addColorStop(1, 'transparent');
    ctx.beginPath();
    ctx.arc(CX, CY, 220, 0, Math.PI * 2);
    ctx.fillStyle = coreG;
    ctx.fill();

    // ── Pichkari spray rays ──
    for (let ray = 0; ray < 8; ray++) {
        const angle = (ray / 8) * Math.PI * 2;
        const len = 200 + Math.random() * 300;
        const color = COLORS[ray % COLORS.length];

        ctx.save();
        ctx.strokeStyle = color + '88';
        ctx.lineWidth = 8 + Math.random() * 12;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(CX, CY);
        const cp1x = CX + Math.cos(angle + 0.3) * len * 0.5;
        const cp1y = CY + Math.sin(angle + 0.3) * len * 0.5;
        ctx.quadraticCurveTo(cp1x, cp1y,
            CX + Math.cos(angle) * len,
            CY + Math.sin(angle) * len
        );
        ctx.stroke();
        ctx.restore();
    }

    // ── Powder dust ring ──
    const dustG = ctx.createRadialGradient(CX, CY, 180, CX, CY, 500);
    dustG.addColorStop(0, 'rgba(255,255,255,0)');
    dustG.addColorStop(0.3, 'rgba(255,255,255,0.18)');
    dustG.addColorStop(0.6, 'rgba(255,200,220,0.10)');
    dustG.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.beginPath();
    ctx.arc(CX, CY, 500, 0, Math.PI * 2);
    ctx.fillStyle = dustG;
    ctx.fill();

    // ── Rang text overlay ──
    ctx.save();
    ctx.font = 'bold 48px "Baloo 2", cursive';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    const msgs = ['HOLI HAI!', 'RANG!', '💥', 'BURA NA MANO'];
    const msg = msgs[Math.floor(Math.random() * msgs.length)];
    ctx.fillText(msg, CX, CY + 250);
    ctx.restore();
}

// ════════════════════════════════════════════════════════════
// WEB AUDIO SPLASH SOUND
// ════════════════════════════════════════════════════════════
function playSplashSound() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const actx = new AudioCtx();

        // ── Whoosh noise ──
        const bufSize = Math.floor(actx.sampleRate * 0.45);
        const buf = actx.createBuffer(1, bufSize, actx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 1.4);
        }
        const src = actx.createBufferSource();
        src.buffer = buf;
        const bpf = actx.createBiquadFilter();
        bpf.type = 'bandpass';
        bpf.frequency.value = 1000;
        bpf.Q.value = 0.4;
        const whooshGain = actx.createGain();
        whooshGain.gain.setValueAtTime(1.8, actx.currentTime);
        whooshGain.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.45);
        src.connect(bpf); bpf.connect(whooshGain); whooshGain.connect(actx.destination);
        src.start();

        // ── Thud boom ──
        const thudBuf = actx.createBuffer(1, Math.floor(actx.sampleRate * 0.2), actx.sampleRate);
        const thudData = thudBuf.getChannelData(0);
        for (let i = 0; i < thudData.length; i++) {
            const t = i / actx.sampleRate;
            thudData[i] = Math.sin(2 * Math.PI * 60 * Math.exp(-t * 15)) * Math.exp(-t * 12);
        }
        const thudSrc = actx.createBufferSource();
        thudSrc.buffer = thudBuf;
        const thudGain = actx.createGain();
        thudGain.gain.value = 1.5;
        thudSrc.connect(thudGain); thudGain.connect(actx.destination);
        thudSrc.start();

        // ── Water splatter (high pops) ──
        for (let p = 0; p < 8; p++) {
            setTimeout(() => {
                const popBuf = actx.createBuffer(1, Math.floor(actx.sampleRate * 0.05), actx.sampleRate);
                const popData = popBuf.getChannelData(0);
                const freq = 300 + Math.random() * 800;
                for (let i = 0; i < popData.length; i++) {
                    const t = i / actx.sampleRate;
                    popData[i] = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 60);
                }
                const popSrc = actx.createBufferSource();
                popSrc.buffer = popBuf;
                const popGain = actx.createGain();
                popGain.gain.value = 0.4 + Math.random() * 0.3;
                popSrc.connect(popGain); popGain.connect(actx.destination);
                popSrc.start();
            }, p * 40);
        }

    } catch (e) {
        console.warn('Audio unavailable:', e);
    }
}

// ════════════════════════════════════════════════════════════
// SECTION 4: FINAL REVEAL
// ════════════════════════════════════════════════════════════
function showFinalSection() {
    showSection('section-final');

    // Burst rings staggered
    setTimeout(() => {
        document.querySelectorAll('.burst-ring').forEach((r, i) => {
            setTimeout(() => r.classList.add('burst-animate'), i * 70);
        });
    }, 80);

    // Reveal content
    setTimeout(() => {
        document.getElementById('final-content')?.classList.add('reveal');
    }, 280);

    // Launch rich confetti
    setTimeout(() => startConfetti(), 180);

    // Name pulse burst
    setTimeout(() => {
        const name = document.getElementById('final-name');
        if (name) name.animate(
            [{ transform: 'scale(1)' }, { transform: 'scale(1.25) rotate(-3deg)' },
            { transform: 'scale(0.95)' }, { transform: 'scale(1.15) rotate(2deg)' },
            { transform: 'scale(1)' }],
            { duration: 700, easing: 'cubic-bezier(0.34,1.56,0.64,1)', iterations: 2 }
        );
    }, 700);
}

// ════════════════════════════════════════════════════════════
// RICH CONFETTI ENGINE
// ════════════════════════════════════════════════════════════
let confettiRaf = null;
let confettiRunning = false;

function startConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const COLORS = [
        '#FF3CAC', '#00C9FF', '#F7B731', '#26de81',
        '#FF5B5B', '#8B2FC9', '#FF9F43', '#fd79a8', '#ffffff', '#a8ff3e'
    ];

    let pieces = [];
    confettiRunning = true;

    // Initial firework burst from center bottom
    const BURST_ORIGINS = [
        { x: canvas.width * 0.2, y: canvas.height },
        { x: canvas.width * 0.5, y: canvas.height },
        { x: canvas.width * 0.8, y: canvas.height },
    ];

    BURST_ORIGINS.forEach((origin, oi) => {
        setTimeout(() => {
            for (let i = 0; i < 80; i++) spawnPiece(true, origin, canvas);
        }, oi * 120);
    });

    function spawnPiece(burst = false, origin = null, cv = canvas) {
        const x = burst && origin ? origin.x : Math.random() * cv.width;
        const y = burst && origin ? origin.y : -20;
        const speed = burst ? (4 + Math.random() * 12) : (1.5 + Math.random() * 3.5);
        const angle = burst
            ? ((-70 - Math.random() * 110) * Math.PI / 180)
            : Math.PI / 2;

        const shape = ['rect', 'circle', 'triangle', 'star', 'puff', 'diamond'][
            Math.floor(Math.random() * 6)
        ];

        pieces.push({
            x, y,
            vx: Math.cos(angle + (Math.random() - 0.5) * 1.5) * speed,
            vy: Math.sin(angle) * speed,
            r: 5 + Math.random() * 10,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            spin: (Math.random() - 0.5) * 0.18,
            angle: Math.random() * Math.PI * 2,
            shape,
            aspect: 0.35 + Math.random() * 0.65,
            gravity: 0.08 + Math.random() * 0.12,
            life: 0,
            maxLife: 220 + Math.random() * 180,
            wave: Math.random() * Math.PI * 2,
            waveAmp: 0.4 + Math.random() * 2,
            trail: [],
        });
    }

    function drawPiece(p) {
        const progress = p.life / p.maxLife;
        const alpha = progress < 0.08
            ? progress / 0.08
            : progress > 0.8
                ? (1 - progress) / 0.2
                : 1;

        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;

        switch (p.shape) {
            case 'rect':
                ctx.fillRect(-p.r, -p.r * p.aspect, p.r * 2, p.r * 2 * p.aspect);
                break;

            case 'circle':
                ctx.beginPath();
                ctx.arc(0, 0, p.r, 0, Math.PI * 2);
                ctx.fill();
                break;

            case 'triangle':
                ctx.beginPath();
                ctx.moveTo(0, -p.r);
                ctx.lineTo(p.r, p.r);
                ctx.lineTo(-p.r, p.r);
                ctx.closePath(); ctx.fill();
                break;

            case 'star':
                ctx.beginPath();
                for (let i = 0; i < 5; i++) {
                    const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
                    const xa = Math.cos(a) * p.r;
                    const ya = Math.sin(a) * p.r;
                    i === 0 ? ctx.moveTo(xa, ya) : ctx.lineTo(xa, ya);
                }
                ctx.closePath(); ctx.fill();
                break;

            case 'puff':
                for (let c = 0; c < 4; c++) {
                    ctx.beginPath();
                    ctx.arc(Math.cos(c * 1.57) * p.r * 0.5, Math.sin(c * 1.57) * p.r * 0.5, p.r * 0.7, 0, Math.PI * 2);
                    ctx.fill();
                }
                break;

            case 'diamond':
                ctx.beginPath();
                ctx.moveTo(0, -p.r);
                ctx.lineTo(p.r * 0.6, 0);
                ctx.lineTo(0, p.r);
                ctx.lineTo(-p.r * 0.6, 0);
                ctx.closePath(); ctx.fill();
                break;
        }

        ctx.restore();
    }

    // Ripple/ring bursts at random intervals
    function spawnRing() {
        if (!confettiRunning) return;
        const cx = Math.random() * canvas.width;
        const cy = Math.random() * canvas.height * 0.6;
        const color = COLORS[Math.floor(Math.random() * COLORS.length)];
        let r = 0;
        let a = 0.8;

        const ring = { cx, cy, color, r, a, dead: false };

        function drawRing() {
            if (ring.dead || !confettiRunning) return;
            ctx.save();
            ctx.strokeStyle = ring.color;
            ctx.globalAlpha = ring.a;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(ring.cx, ring.cy, ring.r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            ring.r += 4;
            ring.a -= 0.04;
            if (ring.a <= 0) { ring.dead = true; return; }
            requestAnimationFrame(drawRing);
        }
        drawRing();
        setTimeout(spawnRing, 600 + Math.random() * 1200);
    }
    setTimeout(spawnRing, 800);

    function tick() {
        if (!confettiRunning) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Spawn trickle from top
        if (pieces.length < 200 && Math.random() < 0.4) {
            spawnPiece(false);
        }

        pieces = pieces.filter(p => p.life < p.maxLife && p.y < canvas.height + 40);

        for (const p of pieces) {
            p.wave += 0.04;
            p.x += p.vx + Math.sin(p.wave) * p.waveAmp;
            p.vy += p.gravity;
            p.y += p.vy;
            p.angle += p.spin;
            p.life++;
            drawPiece(p);
        }

        confettiRaf = requestAnimationFrame(tick);
    }

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });

    document.addEventListener('stopConfetti', () => {
        confettiRunning = false;
        if (confettiRaf) cancelAnimationFrame(confettiRaf);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pieces = [];
    });

    tick();
}
