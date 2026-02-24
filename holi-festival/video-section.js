/* ═══════════════════════════════════════════════════════════
   HOLI FESTIVAL – VIDEO SECTION ENGINE
   video-section.js
═══════════════════════════════════════════════════════════ */

'use strict';

// ── STATE ─────────────────────────────────────────────────
let videoParticleRaf = null;
let videoParticleRunning = false;
let videoSectionActive = false;

// ════════════════════════════════════════════════════════════
// ENTRY POINT: called after name entry
// ════════════════════════════════════════════════════════════
function startVideoSection(name) {
    // Update name in header
    const nameSpan = document.getElementById('vid-name-span');
    if (nameSpan) nameSpan.textContent = name || '';

    // Switch section
    showSection('section-video');

    // Start background particles
    startVideoParticles();

    // Set up and autoplay video
    const video = document.getElementById('holi-video');
    if (!video) return;

    video.currentTime = 0;
    video.muted = true;

    // Play immediately (autoplay on mobile needs muted)
    const playPromise = video.play();
    if (playPromise) {
        playPromise.catch(() => {
            // Autoplay blocked – keep overlay visible so user can click
        });
    }

    // Progress bar update loop
    video.addEventListener('timeupdate', onVideoTimeUpdate);

    // When video ends → trigger the surprise
    video.addEventListener('ended', onVideoEnded, { once: true });

    videoSectionActive = true;
}

// ════════════════════════════════════════════════════════════
// SOUND TOGGLE
// ════════════════════════════════════════════════════════════
function toggleVideoSound() {
    const video = document.getElementById('holi-video');
    const overlay = document.getElementById('sound-overlay');
    const icon = document.querySelector('#sound-btn .sound-icon');
    const label = document.querySelector('#sound-btn .sound-label');

    if (!video) return;

    // Un-mute and make sure it's playing
    video.muted = false;
    if (video.paused) video.play();

    // Hide overlay with a smooth fade
    if (overlay) overlay.classList.add('hidden');

    // Button feedback (quick flash)
    if (icon) icon.textContent = '🔔';
    if (label) label.textContent = 'Sound ON!';

    // Launch a quick color-burst to celebrate
    videoBurstEffect();
}

// ════════════════════════════════════════════════════════════
// SKIP VIDEO
// ════════════════════════════════════════════════════════════
function skipVideo() {
    const video = document.getElementById('holi-video');
    if (video) {
        video.removeEventListener('timeupdate', onVideoTimeUpdate);
        video.pause();
    }
    onVideoEnded();
}

// ════════════════════════════════════════════════════════════
// VIDEO TIME UPDATE → progress bar
// ════════════════════════════════════════════════════════════
function onVideoTimeUpdate() {
    const video = document.getElementById('holi-video');
    const bar = document.getElementById('vid-progress-bar');
    if (!video || !bar || !video.duration) return;
    const pct = (video.currentTime / video.duration) * 100;
    bar.style.width = pct + '%';
}

// ════════════════════════════════════════════════════════════
// VIDEO ENDED → powder explosion → avatar scene
// ════════════════════════════════════════════════════════════
function onVideoEnded() {
    if (!videoSectionActive) return;
    videoSectionActive = false;

    const video = document.getElementById('holi-video');
    if (video) {
        video.removeEventListener('timeupdate', onVideoTimeUpdate);
        video.pause();
    }

    // Stop bg particles
    videoParticleRunning = false;
    if (videoParticleRaf) cancelAnimationFrame(videoParticleRaf);

    // Powder explosion overlay
    triggerVideoEndExplosion(() => {
        // After explosion → fade out video section → avatar
        const sec = document.getElementById('section-video');
        if (sec) {
            sec.style.transition = 'opacity 0.5s ease';
            sec.style.opacity = '0';
        }
        setTimeout(() => {
            if (sec) { sec.style.opacity = ''; sec.style.transition = ''; }
            startAvatarScene();
        }, 500);
    });
}

// ════════════════════════════════════════════════════════════
// POWDER EXPLOSION at video end
// ════════════════════════════════════════════════════════════
function triggerVideoEndExplosion(callback) {
    const sec = document.getElementById('section-video');
    if (!sec) { callback(); return; }

    // Screen shake
    document.body.classList.add('shake');
    setTimeout(() => document.body.classList.remove('shake'), 560);

    // Spawn lots of color blobs
    const COLS = ['#FF3CAC', '#00C9FF', '#F7B731', '#26de81', '#FF5B5B', '#8B2FC9', '#FF9F43'];
    const CX = window.innerWidth / 2, CY = window.innerHeight / 2;
    const COUNT = 40;

    for (let i = 0; i < COUNT; i++) {
        const angle = (i / COUNT) * Math.PI * 2 + Math.random() * 0.5;
        const dist = 100 + Math.random() * Math.min(CX, CY) * 1.4;
        const size = 14 + Math.random() * 40;
        const col = COLS[i % COLS.length];
        const delay = Math.random() * 120;

        const blob = document.createElement('div');
        blob.style.cssText = `
            position:fixed;
            width:${size}px; height:${size}px;
            border-radius:50%;
            background:${col};
            left:${CX - size / 2}px; top:${CY - size / 2}px;
            opacity:0;
            z-index:300;
            pointer-events:none;
            box-shadow:0 0 ${size}px ${col};
        `;

        const uid = `vexp${i}${Date.now()}`;
        const sx = Math.cos(angle) * dist;
        const sy = Math.sin(angle) * dist;
        const keyframes = `
            @keyframes vexp_${uid} {
                0%   { opacity:0; transform:translate(0,0) scale(0.1); }
                25%  { opacity:1; transform:translate(${sx * 0.4}px,${sy * 0.4}px) scale(1.2); }
                70%  { opacity:0.8; transform:translate(${sx * 0.85}px,${sy * 0.85}px) scale(0.9); }
                100% { opacity:0; transform:translate(${sx}px,${sy}px) scale(0.4); }
            }
        `;
        const sEl = document.createElement('style');
        sEl.textContent = keyframes;
        document.head.appendChild(sEl);
        blob.style.animation = `vexp_${uid} 1s cubic-bezier(0.22,1,0.36,1) ${delay}ms forwards`;

        document.body.appendChild(blob);
        setTimeout(() => { blob.remove(); sEl.remove(); }, 1200 + delay);
    }

    // White flash
    const flash = document.createElement('div');
    flash.style.cssText = `
        position:fixed; inset:0;
        background:white;
        z-index:400;
        pointer-events:none;
        animation:videoFlash 0.35s ease-out forwards;
    `;
    const fStyle = document.createElement('style');
    fStyle.textContent = `@keyframes videoFlash { 0%{opacity:0.9} 100%{opacity:0} }`;
    document.head.appendChild(fStyle);
    document.body.appendChild(flash);
    setTimeout(() => { flash.remove(); fStyle.remove(); }, 400);

    // Callback after explosion
    setTimeout(callback, 1300);
}

// ════════════════════════════════════════════════════════════
// QUICK COLOR BURST (when sound is turned on)
// ════════════════════════════════════════════════════════════
function videoBurstEffect() {
    const container = document.getElementById('vid-container');
    if (!container) return;

    const COLS = ['#FF3CAC', '#F7B731', '#00C9FF', '#26de81', '#8B2FC9'];
    const rect = container.getBoundingClientRect();
    const CX = rect.left + rect.width / 2;
    const CY = rect.top + rect.height / 2;

    for (let i = 0; i < 20; i++) {
        const angle = (i / 20) * Math.PI * 2;
        const dist = 50 + Math.random() * 120;
        const size = 8 + Math.random() * 18;
        const col = COLS[i % COLS.length];
        const sx = Math.cos(angle) * dist;
        const sy = Math.sin(angle) * dist;
        const uid = `vb${i}${Date.now()}`;

        const p = document.createElement('div');
        p.style.cssText = `
            position:fixed;
            width:${size}px; height:${size}px;
            border-radius:50%;
            background:${col};
            left:${CX - size / 2}px; top:${CY - size / 2}px;
            z-index:350; pointer-events:none;
            box-shadow:0 0 ${size * 0.7}px ${col};
        `;
        const sEl = document.createElement('style');
        sEl.textContent = `
            @keyframes vb_${uid} {
                0%   { opacity:0; transform:translate(0,0) scale(0.2); }
                40%  { opacity:1; transform:translate(${sx * 0.6}px,${sy * 0.6}px) scale(1); }
                100% { opacity:0; transform:translate(${sx}px,${sy}px) scale(0.5); }
            }
        `;
        document.head.appendChild(sEl);
        p.style.animation = `vb_${uid} 0.7s ease-out ${i * 20}ms forwards`;
        document.body.appendChild(p);
        setTimeout(() => { p.remove(); sEl.remove(); }, 800 + i * 20);
    }
}

// ════════════════════════════════════════════════════════════
// BACKGROUND PARTICLE SYSTEM (video section)
// ════════════════════════════════════════════════════════════
function startVideoParticles() {
    const canvas = document.getElementById('video-particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const COLORS = [
        '#FF3CAC', '#00C9FF', '#F7B731', '#26de81',
        '#FF5B5B', '#8B2FC9', '#FF9F43', '#fd79a8'
    ];

    let W, H;
    let particles = [];
    videoParticleRunning = true;

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function spawn() {
        const color = COLORS[Math.floor(Math.random() * COLORS.length)];
        const type = Math.random();
        const side = Math.floor(Math.random() * 4); // 0:top 1:right 2:bottom 3:left
        let x, y;

        if (side === 0) { x = Math.random() * W; y = -20; }
        else if (side === 1) { x = W + 20; y = Math.random() * H; }
        else if (side === 2) { x = Math.random() * W; y = H + 20; }
        else { x = -20; y = Math.random() * H; }

        const toX = W / 2 + (Math.random() - 0.5) * W * 0.4;
        const toY = H / 2 + (Math.random() - 0.5) * H * 0.4;
        const dx = toX - x, dy = toY - y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const spd = 0.4 + Math.random() * 0.9;

        return {
            x, y,
            vx: (dx / dist) * spd,
            vy: (dy / dist) * spd,
            r: 3 + Math.random() * 7,
            color,
            alpha: 0,
            life: 0,
            maxLife: 150 + Math.random() * 200,
            shape: type < 0.45 ? 'circle' : type < 0.7 ? 'puff' : 'star',
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.04,
            wave: Math.random() * Math.PI * 2,
            waveAmp: 0.2 + Math.random() * 0.8,
        };
    }

    function drawStar(x, y, r, angle, alpha, color) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.shadowColor = color; ctx.shadowBlur = 8;
        ctx.translate(x, y); ctx.rotate(angle);
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const a = (i * 4 * Math.PI / 5) - Math.PI / 2;
            i === 0
                ? ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
                : ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill();
        ctx.restore();
    }

    function drawPuff(x, y, r, alpha, color) {
        ctx.save();
        ctx.globalAlpha = alpha * 0.6;
        ctx.fillStyle = color;
        ctx.shadowColor = color; ctx.shadowBlur = 20;
        for (let i = 0; i < 5; i++) {
            const ox = Math.sin(i * 1.26) * r * 0.6;
            const oy = Math.cos(i * 1.26) * r * 0.45;
            ctx.beginPath();
            ctx.arc(x + ox, y + oy, r * 0.7, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    function tick() {
        if (!videoParticleRunning) return;
        ctx.clearRect(0, 0, W, H);

        if (particles.length < 80) particles.push(spawn());
        particles = particles.filter(p => p.life < p.maxLife);

        for (const p of particles) {
            p.wave += 0.015;
            p.x += p.vx + Math.sin(p.wave) * p.waveAmp;
            p.y += p.vy;
            p.angle += p.spin;
            p.life++;

            const prog = p.life / p.maxLife;
            const fadeIn = prog < 0.1 ? prog / 0.1 : 1;
            const fadeOut = prog > 0.75 ? (1 - prog) / 0.25 : 1;
            const alpha = 0.3 * fadeIn * fadeOut;

            switch (p.shape) {
                case 'circle':
                    ctx.save();
                    ctx.globalAlpha = alpha;
                    ctx.fillStyle = p.color;
                    ctx.shadowColor = p.color; ctx.shadowBlur = 12;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                    break;
                case 'star':
                    drawStar(p.x, p.y, p.r, p.angle, alpha, p.color);
                    break;
                case 'puff':
                    drawPuff(p.x, p.y, p.r * 2, alpha * 1.5, p.color);
                    break;
            }
        }

        videoParticleRaf = requestAnimationFrame(tick);
    }

    tick();
}
