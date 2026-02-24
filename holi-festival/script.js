/* ═══════════════════════════════════════════════════════════
   HOLI FESTIVAL – MAIN SCRIPT v2.0
═══════════════════════════════════════════════════════════ */

'use strict';

// ── STATE ─────────────────────────────────────────────────
let userName = '';
let currentSection = 'section-input';
let inputParticleRaf = null;
let inputParticleRunning = false;

// ── UTILITY ────────────────────────────────────────────────
function showSection(id) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    const el = document.getElementById(id);
    if (el) { el.classList.add('active'); currentSection = id; }
}

// ════════════════════════════════════════════════════════════
// SECTION 1: RICH PARTICLE SYSTEM
// ════════════════════════════════════════════════════════════
(function initInputParticles() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const COLORS = ['#FF3CAC', '#00C9FF', '#F7B731', '#26de81', '#FF5B5B', '#8B2FC9', '#FF9F43', '#fd79a8'];
    let particles = [];
    let W, H;

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }

    // Particle types: circle, star, puff (rang powder), drop
    function createParticle() {
        const type = Math.random();
        const color = COLORS[Math.floor(Math.random() * COLORS.length)];
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.25 + Math.random() * 0.9;
        const r = 2 + Math.random() * 6;

        let shape;
        if (type < 0.35) shape = 'circle';
        else if (type < 0.55) shape = 'star';
        else if (type < 0.75) shape = 'puff';
        else if (type < 0.88) shape = 'drop';
        else shape = 'rect';

        return {
            x: Math.random() * W,
            y: shape === 'puff' ? (H * 0.3 + Math.random() * H * 0.7) : Math.random() * H,
            r,
            color,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - (shape === 'puff' ? 0.6 : 0.35),
            alpha: 0.15 + Math.random() * 0.7,
            life: 0,
            maxLife: 100 + Math.random() * 200,
            shape,
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.05,
            wobble: Math.random() * Math.PI * 2,
            wobbleAmp: 0.3 + Math.random() * 1.2,
        };
    }

    function drawStar(ctx, x, y, r, alpha, color, angle) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.shadowColor = color; ctx.shadowBlur = 6;
        ctx.translate(x, y); ctx.rotate(angle);
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
            i === 0
                ? ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
                : ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill();
        ctx.restore();
    }

    function drawPuff(ctx, x, y, r, alpha, color) {
        // Powder puff cloud – multiple overlapping circles
        ctx.save();
        ctx.globalAlpha = alpha * 0.6;
        ctx.fillStyle = color;
        ctx.shadowColor = color; ctx.shadowBlur = 20;
        for (let i = 0; i < 5; i++) {
            const ox = Math.sin(i * 1.26) * r * 0.7;
            const oy = Math.cos(i * 1.26) * r * 0.5;
            ctx.beginPath();
            ctx.arc(x + ox, y + oy, r * (0.6 + Math.random() * 0.5), 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    function drawDrop(ctx, x, y, r, alpha, color, angle) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.shadowColor = color; ctx.shadowBlur = 8;
        ctx.translate(x, y); ctx.rotate(angle);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.moveTo(0, -r);
        ctx.quadraticCurveTo(r * 0.8, -r * 0.5, 0, r * 2);
        ctx.quadraticCurveTo(-r * 0.8, -r * 0.5, 0, -r);
        ctx.fill();
        ctx.restore();
    }

    function drawRect(ctx, x, y, r, alpha, color, angle) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.translate(x, y); ctx.rotate(angle);
        ctx.fillRect(-r, -r * 0.5, r * 2, r);
        ctx.restore();
    }

    function tick() {
        if (!inputParticleRunning) return;
        ctx.clearRect(0, 0, W, H);

        // Spawn
        if (particles.length < 100) particles.push(createParticle());

        particles = particles.filter(p => p.life < p.maxLife && p.y > -50);

        for (const p of particles) {
            p.wobble += 0.02;
            p.x += p.vx + Math.sin(p.wobble) * p.wobbleAmp;
            p.y += p.vy;
            p.vy -= p.shape === 'puff' ? 0.008 : 0.004;
            p.angle += p.spin;
            p.life++;

            const progress = p.life / p.maxLife;
            const fadeIn = progress < 0.1 ? progress / 0.1 : 1;
            const fadeOut = progress > 0.75 ? (1 - progress) / 0.25 : 1;
            const alpha = p.alpha * fadeIn * fadeOut;

            switch (p.shape) {
                case 'circle':
                    ctx.save();
                    ctx.globalAlpha = alpha;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fillStyle = p.color;
                    ctx.shadowColor = p.color; ctx.shadowBlur = 10;
                    ctx.fill();
                    ctx.restore();
                    break;
                case 'star':
                    drawStar(ctx, p.x, p.y, p.r, alpha, p.color, p.angle);
                    break;
                case 'puff':
                    drawPuff(ctx, p.x, p.y, p.r * 2.5, alpha, p.color);
                    break;
                case 'drop':
                    drawDrop(ctx, p.x, p.y, p.r, alpha, p.color, p.angle);
                    break;
                case 'rect':
                    drawRect(ctx, p.x, p.y, p.r, alpha, p.color, p.angle);
                    break;
            }
        }

        inputParticleRaf = requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener('resize', resize);
    inputParticleRunning = true;
    tick();
})();

// ════════════════════════════════════════════════════════════
// SECTION 1 → 2: startHoli
// ════════════════════════════════════════════════════════════
function startHoli() {
    const input = document.getElementById('name-input');
    const raw = input.value.trim();

    if (!raw) {
        input.style.borderColor = '#FF5B5B';
        input.style.boxShadow = '0 0 0 4px rgba(255,91,91,0.3)';
        input.animate(
            [{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' },
            { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' },
            { transform: 'translateX(0)' }],
            { duration: 450, easing: 'ease-in-out' }
        );
        input.placeholder = 'Naam toh batao! 😅';
        setTimeout(() => {
            input.style.borderColor = '';
            input.style.boxShadow = '';
            input.placeholder = 'Apna Naam Likho...';
        }, 2200);
        return;
    }

    userName = raw.charAt(0).toUpperCase() + raw.slice(1);
    document.getElementById('speech-name').textContent = userName;
    document.getElementById('final-name').textContent = userName;

    // Stop particles
    inputParticleRunning = false;
    if (inputParticleRaf) cancelAnimationFrame(inputParticleRaf);

    // Fade out
    const inputSection = document.getElementById('section-input');
    inputSection.style.transition = 'opacity 0.65s ease';
    inputSection.style.opacity = '0';

    setTimeout(() => {
        inputSection.classList.remove('active');
        // NEW: go to video section first
        if (typeof startVideoSection === 'function') {
            startVideoSection(userName);
        } else {
            startAvatarScene();
        }
    }, 650);
}

// Allow Enter key
document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('name-input');
    if (input) input.addEventListener('keydown', e => { if (e.key === 'Enter') startHoli(); });
});

// ════════════════════════════════════════════════════════════
// SECTION 2: AVATAR CINEMATICS (now called after video ends)
// ════════════════════════════════════════════════════════════
function startAvatarScene() {
    showSection('section-avatar');

    const avatarContainer = document.getElementById('avatar-container');
    const speechBubble = document.getElementById('speech-bubble');
    const sceneHud = document.getElementById('scene-hud');

    avatarContainer.classList.remove('zoomed-in');
    speechBubble.classList.remove('visible');

    sceneHud.querySelector('.hud-tag').textContent = `🎯 ${userName} … Sambhalo!`;

    // Trigger rang clouds to appear in avatar scene
    document.querySelectorAll('.avatar-rang').forEach((el, i) => {
        setTimeout(() => {
            el.style.animationPlayState = 'running';
        }, i * 300);
    });

    setTimeout(() => {
        avatarContainer.classList.add('zoomed-in');

        setTimeout(() => {
            speechBubble.classList.add('visible');

            // Update HUD with dramatic text
            sceneHud.querySelector('.hud-tag').textContent = `😈 Pakad ${userName}!`;

            // Trigger balloon scatter + jumpscare
            setTimeout(() => {
                triggerJumpscare();
            }, 1500);
        }, 2400);
    }, 500);
}

// ════════════════════════════════════════════════════════════
// REPLAY
// ════════════════════════════════════════════════════════════
function replayHoli() {
    const inputSection = document.getElementById('section-input');
    inputSection.style.opacity = '';
    inputSection.style.transition = '';

    const input = document.getElementById('name-input');
    if (input) input.value = '';

    document.getElementById('final-content')?.classList.remove('reveal');
    document.dispatchEvent(new CustomEvent('stopConfetti'));
    document.querySelectorAll('.burst-ring').forEach(r => r.classList.remove('burst-animate'));

    // Reset mini balloons
    document.querySelectorAll('.mini-balloon').forEach(m => m.classList.remove('scatter'));

    // Reset video
    const vid = document.getElementById('holi-video');
    if (vid) { vid.pause(); vid.currentTime = 0; vid.muted = true; }
    document.getElementById('vid-progress-bar') && (document.getElementById('vid-progress-bar').style.width = '0%');
    const so = document.getElementById('sound-overlay');
    if (so) so.classList.remove('hidden');
    const sb = document.getElementById('sound-btn');
    if (sb) { sb.querySelector('.sound-icon').textContent = '🔊'; sb.querySelector('.sound-label').textContent = 'Play with Sound'; }

    showSection('section-input');

    setTimeout(() => {
        inputSection.style.opacity = '1';
        inputParticleRunning = true;
        startParticlesAgain();
    }, 100);
}

function startParticlesAgain() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const COLORS = ['#FF3CAC', '#00C9FF', '#F7B731', '#26de81', '#FF5B5B', '#8B2FC9'];
    let particles = [];
    const W = canvas.width = window.innerWidth;
    const H = canvas.height = window.innerHeight;

    function tick() {
        if (!inputParticleRunning) return;
        ctx.clearRect(0, 0, W, H);
        if (particles.length < 80) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.25 + Math.random() * 0.8;
            particles.push({
                x: Math.random() * W, y: Math.random() * H,
                r: 2 + Math.random() * 6,
                color: COLORS[Math.floor(Math.random() * COLORS.length)],
                vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 0.35,
                alpha: 0.15 + Math.random() * 0.65,
                life: 0, maxLife: 120 + Math.random() * 180,
                angle: Math.random() * Math.PI * 2,
                spin: (Math.random() - 0.5) * 0.05,
                wobble: Math.random() * Math.PI * 2,
                wobbleAmp: 0.3 + Math.random() * 1,
            });
        }
        particles = particles.filter(p => p.life < p.maxLife);
        for (const p of particles) {
            p.wobble += 0.02; p.x += p.vx + Math.sin(p.wobble) * p.wobbleAmp;
            p.y += p.vy; p.life++;
            const pr = p.life / p.maxLife;
            const alpha = p.alpha * (pr < 0.1 ? pr / 0.1 : pr > 0.75 ? (1 - pr) / 0.25 : 1);
            ctx.save();
            ctx.globalAlpha = Math.max(0, alpha);
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 8;
            ctx.fill(); ctx.restore();
        }
        inputParticleRaf = requestAnimationFrame(tick);
    }
    tick();
}

// ════════════════════════════════════════════════════════════
// SHARE
// ════════════════════════════════════════════════════════════
function shareHoli() {
    const text = `Happy Holi, ${userName}! 🌈🎨 Bura Na Mano Holi Hai 😜\nRangon ki tarah zindagi mein khushiyan bhari rahe!`;
    if (navigator.share) {
        navigator.share({ title: 'Happy Holi! 🎨', text, url: window.location.href })
            .catch(() => { });
    } else if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
            const btn = document.getElementById('share-btn');
            if (!btn) return;
            const orig = btn.textContent;
            btn.textContent = '✅ Copied to Clipboard!';
            btn.style.background = 'rgba(38,222,129,0.2)';
            btn.style.borderColor = '#26de81';
            setTimeout(() => {
                btn.textContent = orig;
                btn.style.background = '';
                btn.style.borderColor = '';
            }, 2500);
        });
    }
}
