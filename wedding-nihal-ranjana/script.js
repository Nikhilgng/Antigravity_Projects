/* =============================================
   GHAR KI PEHLI SHAADI – JavaScript
   Scene Director + All Animations
   ============================================= */

'use strict';

// ==============================================
// AUDIO ENGINE (Synthesized tones & Web Audio)
// ==============================================
let audioCtx = null;
let musicOn = false;
let bgMusicNodes = [];

function getAudioCtx() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
}

function playTone(freq, type, duration, volume = 0.3, startTime = 0) {
    try {
        const ctx = getAudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime);
        gain.gain.setValueAtTime(0, ctx.currentTime + startTime);
        gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + duration);
        osc.start(ctx.currentTime + startTime);
        osc.stop(ctx.currentTime + startTime + duration);
        return { osc, gain };
    } catch (e) { }
}

function playBassThud(time = 0) {
    try {
        const ctx = getAudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(60, ctx.currentTime + time);
        osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + time + 0.5);
        gain.gain.setValueAtTime(0.4, ctx.currentTime + time);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + time + 0.6);
        osc.start(ctx.currentTime + time);
        osc.stop(ctx.currentTime + time + 0.7);
    } catch (e) { }
}

function playHeartbeat() {
    playBassThud(0);
    playBassThud(0.5);
}

function playChime() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
        playTone(freq, 'sine', 0.8, 0.2, i * 0.15);
    });
}

function playDholBeat() {
    // Synthesized dhol pattern
    const beats = [0, 0.3, 0.5, 0.7, 1.0, 1.2, 1.4, 1.6];
    beats.forEach((t, i) => {
        const freq = i % 2 === 0 ? 80 : 120;
        playTone(freq, 'sawtooth', 0.2, 0.25, t);
        // high hit
        playTone(freq * 3, 'square', 0.05, 0.1, t);
    });
}

function playNotificationSound() {
    playTone(800, 'sine', 0.12, 0.2, 0);
    playTone(1000, 'sine', 0.12, 0.2, 0.15);
}

function startBgMusic() {
    if (!musicOn) return;
    // Gentle looping drone
    try {
        const ctx = getAudioCtx();
        const drone = ctx.createOscillator();
        const droneGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 400;
        drone.connect(filter);
        filter.connect(droneGain);
        droneGain.connect(ctx.destination);
        drone.type = 'sine';
        drone.frequency.value = 110;
        droneGain.gain.value = 0.06;
        drone.start();
        bgMusicNodes.push(drone, droneGain, filter);

        // Soft melody
        const melodyNotes = [
            { freq: 293.66, start: 0, dur: 1.5 },
            { freq: 329.63, start: 1.6, dur: 1.5 },
            { freq: 369.99, start: 3.2, dur: 2.0 },
            { freq: 329.63, start: 5.3, dur: 1.5 },
            { freq: 261.63, start: 6.9, dur: 2.0 },
        ];
        function playMelodyLoop() {
            if (!musicOn) return;
            melodyNotes.forEach(({ freq, start, dur }) => {
                try {
                    const o = ctx.createOscillator();
                    const g = ctx.createGain();
                    o.connect(g);
                    g.connect(ctx.destination);
                    o.type = 'sine';
                    o.frequency.value = freq;
                    g.gain.setValueAtTime(0, ctx.currentTime + start);
                    g.gain.linearRampToValueAtTime(0.08, ctx.currentTime + start + 0.1);
                    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
                    o.start(ctx.currentTime + start);
                    o.stop(ctx.currentTime + start + dur + 0.1);
                    bgMusicNodes.push(o, g);
                } catch (e) { }
            });
            setTimeout(playMelodyLoop, 9000);
        }
        playMelodyLoop();
    } catch (e) { }
}

function stopBgMusic() {
    bgMusicNodes.forEach(node => {
        try { node.stop && node.stop(); } catch (e) { }
        try { node.disconnect && node.disconnect(); } catch (e) { }
    });
    bgMusicNodes = [];
}

// ==============================================
// UTILITY
// ==============================================
function createFlashOverlay() {
    const el = document.createElement('div');
    el.id = 'flash-overlay';
    document.body.appendChild(el);
    return el;
}
const flashOverlay = createFlashOverlay();

function doFlash(cb) {
    flashOverlay.classList.remove('flash');
    void flashOverlay.offsetWidth;
    flashOverlay.classList.add('flash');
    setTimeout(() => {
        flashOverlay.classList.remove('flash');
        if (cb) cb();
    }, 500);
}

function doShake() {
    document.body.classList.add('shaking');
    setTimeout(() => document.body.classList.remove('shaking'), 500);
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ==============================================
// GOLDEN DUST PARTICLES (Scene 1)
// ==============================================
let dustAnimId = null;
function initDustParticles() {
    const canvas = document.getElementById('dust-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = Array.from({ length: 140 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2.5 + 0.5,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4 - 0.15,
        alpha: Math.random(),
        dAlpha: (Math.random() * 0.01 + 0.003) * (Math.random() > 0.5 ? 1 : -1),
        hue: Math.random() * 30 + 35,
    }));

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.alpha += p.dAlpha;
            if (p.alpha > 1 || p.alpha < 0) p.dAlpha *= -1;
            if (p.x < 0) p.x = canvas.width;
            if (p.x > canvas.width) p.x = 0;
            if (p.y < 0) p.y = canvas.height;
            if (p.y > canvas.height) p.y = 0;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${p.hue}, 80%, 65%, ${p.alpha})`;
            ctx.shadowBlur = 8;
            ctx.shadowColor = `hsla(${p.hue}, 80%, 65%, 0.8)`;
            ctx.fill();
        });
        dustAnimId = requestAnimationFrame(draw);
    }
    draw();
}

// ==============================================
// SPARKLE PARTICLES (Scene 3 + Final)
// ==============================================
function initSparkleCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const sparks = Array.from({ length: 80 }, () => createSpark(canvas));

    function createSpark(canvas) {
        return {
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 3 + 1,
            vx: (Math.random() - 0.5) * 1,
            vy: (Math.random() - 0.5) * 1 - 0.3,
            alpha: Math.random(),
            life: Math.random(),
            hue: Math.random() * 30 + 35,
            shape: Math.random() > 0.5 ? 'star' : 'circle',
        };
    }

    function drawStar(ctx, x, y, size, alpha, hue) {
        ctx.save();
        ctx.translate(x, y);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = `hsl(${hue}, 80%, 70%)`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = `hsl(${hue}, 80%, 70%)`;
        for (let i = 0; i < 4; i++) {
            ctx.fillRect(-size / 2, -size * 3, size, size * 6);
            ctx.rotate(Math.PI / 4);
        }
        ctx.restore();
    }

    let animId;
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        sparks.forEach((p, i) => {
            p.x += p.vx;
            p.y += p.vy;
            p.alpha = Math.sin(p.life * Math.PI);
            p.life += 0.008;
            if (p.life >= 1) {
                sparks[i] = createSpark(canvas);
                sparks[i].x = Math.random() * canvas.width;
                sparks[i].y = Math.random() * canvas.height;
                sparks[i].life = 0;
            }
            if (p.shape === 'star') {
                drawStar(ctx, p.x, p.y, p.size * 0.3, p.alpha * 0.7, p.hue);
            } else {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `hsla(${p.hue}, 80%, 70%, ${p.alpha})`;
                ctx.shadowBlur = 12;
                ctx.shadowColor = `hsla(${p.hue}, 80%, 70%, 0.8)`;
                ctx.fill();
            }
        });
        animId = requestAnimationFrame(draw);
    }
    draw();
    return animId;
}

// ==============================================
// CONFETTI BURST (Scene 5)
// ==============================================
let confettiPieces = [];
let confettiAnimId = null;

function initConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#C9A84C', '#FFD700', '#8B0000', '#CC1040', '#F5D061', '#ffffff', '#FF69B4', '#FF4500'];
    const shapes = ['rect', 'circle', 'triangle'];

    function createPiece() {
        return {
            x: Math.random() * canvas.width,
            y: -30,
            vx: (Math.random() - 0.5) * 5,
            vy: Math.random() * 4 + 2,
            vr: (Math.random() - 0.5) * 8,
            rot: Math.random() * 360,
            w: Math.random() * 14 + 6,
            h: Math.random() * 7 + 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            shape: shapes[Math.floor(Math.random() * shapes.length)],
            alpha: 1,
            gravity: 0.08,
        };
    }

    // Initial burst
    for (let i = 0; i < 180; i++) {
        const p = createPiece();
        p.x = canvas.width * 0.5 + (Math.random() - 0.5) * canvas.width;
        p.y = canvas.height * 0.3 + (Math.random() - 0.5) * 80;
        p.vy = (Math.random() - 0.5) * 15;
        p.vx = (Math.random() - 0.5) * 20;
        confettiPieces.push(p);
    }

    function drawPiece(ctx, p) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot * Math.PI / 180);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 4;
        ctx.shadowColor = p.color;
        if (p.shape === 'rect') {
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        } else if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.beginPath();
            ctx.moveTo(0, -p.h);
            ctx.lineTo(p.w / 2, p.h / 2);
            ctx.lineTo(-p.w / 2, p.h / 2);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    // Continuous spawn
    let spawnInterval = setInterval(() => {
        if (!document.getElementById('scene-5').classList.contains('active')) {
            clearInterval(spawnInterval);
            return;
        }
        for (let i = 0; i < 5; i++) confettiPieces.push(createPiece());
    }, 300);

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confettiPieces = confettiPieces.filter(p => p.alpha > 0.05 && p.y < canvas.height + 60);
        confettiPieces.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.vx *= 0.99;
            p.rot += p.vr;
            if (p.y > canvas.height * 0.8) p.alpha -= 0.008;
            drawPiece(ctx, p);
        });
        confettiAnimId = requestAnimationFrame(animate);
    }
    animate();
}

// ==============================================
// FLOWER PETALS (Scene 4)
// ==============================================
const petalEmojis = ['🌹', '🌸', '🌺', '🌸', '🌼', '🌷', '✿'];
let petalInterval = null;

function startPetals(container) {
    if (petalInterval) clearInterval(petalInterval);
    container.innerHTML = '';

    function spawnPetal() {
        const petal = document.createElement('span');
        petal.className = 'petal';
        petal.textContent = petalEmojis[Math.floor(Math.random() * petalEmojis.length)];
        petal.style.left = Math.random() * 100 + 'vw';
        petal.style.top = '-40px';
        const dur = (Math.random() * 5 + 5);
        petal.style.fontSize = (Math.random() * 14 + 12) + 'px';
        petal.style.animationDuration = dur + 's';
        petal.style.animationDelay = '0s';
        petal.style.animationName = 'petalFall';
        container.appendChild(petal);
        setTimeout(() => petal.remove(), dur * 1000);
    }

    for (let i = 0; i < 12; i++) {
        setTimeout(spawnPetal, i * 200);
    }
    petalInterval = setInterval(spawnPetal, 600);
}

// ==============================================
// AVATAR SPARKLES
// ==============================================
function startAvatarSparkles(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    function spawnSparkle() {
        const s = document.createElement('div');
        const size = Math.random() * 8 + 4;
        s.style.cssText = `
      position: absolute;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 70 + 10}%;
      width: ${size}px; height: ${size}px;
      background: radial-gradient(circle, #FFD700 30%, transparent 70%);
      border-radius: 50%;
      pointer-events: none;
      animation: jewel-twinkle ${Math.random() * 1.5 + 0.8}s ease-in-out infinite;
      animation-delay: ${Math.random() * 1}s;
      box-shadow: 0 0 ${size * 2}px #FFD700;
    `;
        container.appendChild(s);
        setTimeout(() => s.remove(), 3000);
    }

    setInterval(spawnSparkle, 300);
}

// ==============================================
// SCENE 2 – CHAT ANIMATION
// ==============================================
async function runChatScene() {
    const chatBody = document.getElementById('chat-body');
    if (!chatBody) return;
    chatBody.innerHTML = '';

    const messages = [
        { dir: 'out', text: 'Bro guess what 👀', delay: 800 },
        { dir: 'in', text: 'Kya hua?', delay: 1800 },
        { dir: 'out', text: 'Ghar ki pehli shaadi 💍', delay: 3200, highlight: true },
        { dir: 'in', text: 'WHATTTT??? 😳😳', delay: 5200, big: true },
    ];

    function getTime() {
        const now = new Date();
        return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }

    function addTypingIndicator(dir) {
        const row = document.createElement('div');
        row.className = `chat-msg ${dir === 'in' ? 'msg-in' : 'msg-out'} typing-row`;
        row.id = 'typing-indicator';
        row.innerHTML = `
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    `;
        chatBody.appendChild(row);
        chatBody.scrollTop = chatBody.scrollHeight;
        return row;
    }

    function removeTyping() {
        const el = document.getElementById('typing-indicator');
        if (el) el.remove();
    }

    function addMessage(dir, text, highlight = false) {
        playNotificationSound();
        const row = document.createElement('div');
        row.className = `chat-msg ${dir === 'out' ? 'msg-out' : 'msg-in'} ${highlight ? 'msg-highlight' : ''}`;
        const tick = dir === 'out' ? '✓✓' : '';
        row.innerHTML = `
      <div class="msg-bubble">${text}</div>
      <div class="msg-time">${getTime()} ${tick}</div>
    `;
        chatBody.appendChild(row);
        chatBody.scrollTop = chatBody.scrollHeight;
    }

    for (const msg of messages) {
        await sleep(msg.delay - (messages.indexOf(msg) > 0 ? messages[messages.indexOf(msg) - 1].delay : 0));
        const typingEl = addTypingIndicator(msg.dir);
        await sleep(900);
        removeTyping();
        addMessage(msg.dir, msg.text, msg.highlight);

        if (msg.highlight) {
            await sleep(400);
            doShake();
        }
    }
}

// ==============================================
// SCENE 6 – EMOTIONAL REVEAL
// ==============================================
async function runEmotionalScene() {
    const lines = ['emo-line1', 'emo-line2'];
    const divider = document.querySelector('.emotional-divider');
    const chapter = document.getElementById('emo-chapter');
    const flowers = document.querySelector('.emotional-flowers');

    for (const id of lines) {
        await sleep(800);
        const el = document.getElementById(id);
        if (el) el.classList.add('revealed');
        if (musicOn) playTone(440, 'sine', 1.5, 0.1);
    }
    await sleep(600);
    if (divider) divider.classList.add('revealed');
    await sleep(700);
    if (chapter) chapter.classList.add('revealed');
    await sleep(600);
    if (flowers) flowers.classList.add('revealed');
}

// ==============================================
// SCENE DIRECTOR
// ==============================================
const scenes = [
    'scene-1',
    'scene-2',
    'scene-3',
    'scene-4',
    'scene-5',
    'scene-6',
    'scene-final'
];

let currentScene = 0;
let isTransitioning = false;
let autoAdvanceTimer = null;
let sparkle3AnimId = null;
let sparkleFinAnimId = null;

function updateDots(index) {
    document.querySelectorAll('.dot').forEach((d, i) => {
        d.classList.toggle('active', i === index);
    });
    const fill = ((index + 1) / scenes.length * 100).toFixed(0);
    document.getElementById('progress-fill').style.width = fill + '%';
}

async function onSceneEnter(index) {
    const sceneId = scenes[index];

    switch (sceneId) {
        case 'scene-1':
            initDustParticles();
            if (musicOn) playBassThud();
            // Show "FINALLY…" then "It's happening…"
            const finally1 = document.getElementById('text-finally');
            const finally2 = document.getElementById('text-happening');
            if (finally1) {
                finally1.classList.remove('hidden');
                finally2.classList.add('hidden');
                finally1.style.animation = 'none';
                void finally1.offsetWidth;
                finally1.style.animation = '';
            }
            await sleep(2500);
            if (finally1) finally1.classList.add('hidden');
            if (finally2) {
                finally2.classList.remove('hidden');
                finally2.style.animation = 'none';
                void finally2.offsetWidth;
                finally2.style.animation = '';
                if (musicOn) playHeartbeat();
            }
            await sleep(2500);
            goToScene(1);
            break;

        case 'scene-2':
            runChatScene();
            break;

        case 'scene-3':
            if (musicOn) playDholBeat();
            sparkle3AnimId = initSparkleCanvas('sparkle-canvas');
            // Reset title animation
            const title = document.getElementById('grand-title');
            if (title) {
                title.style.animation = 'none';
                void title.offsetWidth;
                title.style.animation = 'goldShimmer 3s linear infinite, titleReveal 1s ease forwards';
            }
            break;

        case 'scene-4':
            const petals = document.getElementById('reveal-petals');
            if (petals) startPetals(petals);
            startAvatarSparkles('bride-sparkles');
            startAvatarSparkles('groom-sparkles');
            if (musicOn) playChime();
            break;

        case 'scene-5':
            initConfetti();
            if (musicOn) playDholBeat();
            break;

        case 'scene-6':
            // Reset emotional lines
            ['emo-line1', 'emo-line2'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.classList.remove('revealed');
            });
            document.querySelector('.emotional-divider')?.classList.remove('revealed');
            document.getElementById('emo-chapter')?.classList.remove('revealed');
            document.querySelector('.emotional-flowers')?.classList.remove('revealed');
            await sleep(400);
            runEmotionalScene();
            break;

        case 'scene-final':
            sparkleFinAnimId = initSparkleCanvas('final-sparkle-canvas');
            if (musicOn) playChime();
            break;
    }
}

function goToScene(index, withFlash = false) {
    if (index < 0 || index >= scenes.length) return;
    if (isTransitioning) return;

    clearTimeout(autoAdvanceTimer);
    isTransitioning = true;

    const oldScene = document.getElementById(scenes[currentScene]);
    const newScene = document.getElementById(scenes[index]);

    const doTransition = () => {
        if (oldScene) oldScene.classList.remove('active');
        if (newScene) newScene.classList.add('active');
        currentScene = index;
        updateDots(index);
        onSceneEnter(index);
        setTimeout(() => { isTransitioning = false; }, 800);
    };

    if (withFlash) {
        doFlash(doTransition);
    } else {
        doTransition();
    }
}

// ==============================================
// AUTO ADVANCE SCENES
// ==============================================
const AUTO_ADVANCE_TIMES = {
    'scene-1': null, // managed internally
    'scene-2': 10000,
    'scene-3': 5000,
    'scene-4': 7000,
    'scene-5': 8000,
    'scene-6': 8000,
    'scene-final': null,
};

function scheduleAutoAdvance(index) {
    const sceneId = scenes[index];
    const time = AUTO_ADVANCE_TIMES[sceneId];
    if (time == null) return;

    clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = setTimeout(() => {
        const nextIndex = index + 1;
        if (nextIndex < scenes.length) {
            const useFlash = (sceneId === 'scene-3');
            goToScene(nextIndex, useFlash);
        }
    }, time);
}

// Wrap goToScene to also schedule auto advance
const _goToScene = goToScene;
function goToSceneWithAuto(index, withFlash = false) {
    _goToScene(index, withFlash);
    setTimeout(() => scheduleAutoAdvance(index), 100);
}

// ==============================================
// MANUAL NAVIGATION (Swipe + Click)
// ==============================================
let touchStartY = 0;
let touchStartX = 0;

document.addEventListener('touchstart', e => {
    touchStartY = e.touches[0].clientY;
    touchStartX = e.touches[0].clientX;
}, { passive: true });

document.addEventListener('touchend', e => {
    const dy = touchStartY - e.changedTouches[0].clientY;
    const dx = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 50) {
        if (dy > 0) {
            // Swipe up → next
            goToSceneWithAuto(currentScene + 1, currentScene === 2);
        } else {
            // Swipe down → prev
            goToSceneWithAuto(currentScene - 1);
        }
    }
}, { passive: true });

document.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === ' ') {
        goToSceneWithAuto(currentScene + 1, currentScene === 2);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        goToSceneWithAuto(currentScene - 1);
    }
});

document.addEventListener('wheel', e => {
    if (isTransitioning) return;
    if (e.deltaY > 30) {
        goToSceneWithAuto(currentScene + 1, currentScene === 2);
    } else if (e.deltaY < -30) {
        goToSceneWithAuto(currentScene - 1);
    }
}, { passive: true });

// Dot navigation
document.querySelectorAll('.dot').forEach((dot, i) => {
    dot.addEventListener('click', () => goToSceneWithAuto(i));
});

// Scene 3 click → advance
document.getElementById('scene-3')?.addEventListener('click', () => {
    goToSceneWithAuto(3, true);
});

// Scene 5 click → advance
document.getElementById('scene-5')?.addEventListener('click', () => {
    goToSceneWithAuto(5);
});

// ==============================================
// MUSIC TOGGLE
// ==============================================
function toggleMusic() {
    musicOn = !musicOn;
    const icon = document.querySelector('.music-icon');
    const icon2 = document.getElementById('music-icon-2');
    const label = document.querySelector('.music-label');

    if (musicOn) {
        icon.textContent = '🎵';
        if (icon2) icon2.textContent = '🎵';
        if (label) label.textContent = 'On';
        getAudioCtx().resume();
        startBgMusic();
    } else {
        icon.textContent = '🔇';
        if (icon2) icon2.textContent = '🔇';
        if (label) label.textContent = 'Off';
        stopBgMusic();
    }
}

document.getElementById('music-toggle')?.addEventListener('click', toggleMusic);
document.getElementById('music-btn-2')?.addEventListener('click', toggleMusic);

// ==============================================
// REPLAY
// ==============================================
document.getElementById('replay-btn')?.addEventListener('click', () => {
    // Reset everything
    confettiPieces = [];
    clearInterval(petalInterval);
    const petals = document.getElementById('reveal-petals');
    if (petals) petals.innerHTML = '';

    goToSceneWithAuto(0);
});

// ==============================================
// SCENE 2 → 3 click-to-advance 
// ==============================================
document.getElementById('scene-2')?.addEventListener('click', () => {
    // Allow clicking chat scene to advance after messages load
    if (currentScene === 1) {
        clearTimeout(autoAdvanceTimer);
        goToSceneWithAuto(2, true);
    }
});

// ==============================================
// HANDLE RESIZE
// ==============================================
window.addEventListener('resize', () => {
    const dc = document.getElementById('dust-canvas');
    if (dc) { dc.width = window.innerWidth; dc.height = window.innerHeight; }
    const sc = document.getElementById('sparkle-canvas');
    if (sc) { sc.width = window.innerWidth; sc.height = window.innerHeight; }
    const cc = document.getElementById('confetti-canvas');
    if (cc) { cc.width = window.innerWidth; cc.height = window.innerHeight; }
    const fc = document.getElementById('final-sparkle-canvas');
    if (fc) { fc.width = window.innerWidth; fc.height = window.innerHeight; }
});

// ==============================================
// INIT
// ==============================================
window.addEventListener('DOMContentLoaded', () => {
    goToSceneWithAuto(0);
    updateDots(0);
});
