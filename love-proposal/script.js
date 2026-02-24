/* ==========================================
   DO YOU LOVE ME? – Main JavaScript 💖
   No button starts next to Yes, then escapes!
========================================== */

// ─── State ────────────────────────────────
let userName = '';
let noClickCount = 0;
let loveMeterVal = 0;
let noIsEscaping = false;   // true after first No click

// ─── Drama Sequences ──────────────────────
const noBtnTexts = [
    '😅 Sure?',
    '🥺 Think!',
    '😏 Wrong!',
    '😘 Nahi!',
    'गलत 😤',
    '🙈 Really?',
    '💀 Run!',
    '🤔 Hmm…',
    '😤 Error!',
    '🚫 Nope',
];

const dramaMessages = [
    { title: 'Seriously? 🥺', sub: 'Are you SURE about that?? 💔' },
    { title: 'OUCH! 😭', sub: 'My heart hurts… think again 😘' },
    { title: 'गलत जवाब! 😤', sub: 'Ek baar soch ke dekho 💞' },
    { title: '404: Love Not Found? 😂', sub: 'Yeh kya bakwaas hai 😏' },
    { title: 'I WILL CRY 😭😭', sub: 'Dekh toh lo mujhe bhai 💕' },
    { title: 'Last Chance! 🥺🙏', sub: 'Just click Yes na please…' },
    { title: 'NETWORK ERROR 😂', sub: '"No" option not available on this server' },
    {
        title: 'Bhai seriously?? 😱', sub: 'Koi baat nahi... I will wait 💗'
    },
    { title: 'Still going? 😤', sub: 'Admin has been notified! 😂' },
    { title: 'Okay fine 😒💔', sub: 'Just kidding... click YES now! 💖' },
];

// Cat expressions per click
const catSwaps = [
    'cat.png',   // Normal
    'cat.png',   // Still normal
    'cat.png',
];

// ─── Init ─────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
    spawnFloatingHearts();
    addNetworkErrorOverlay();
});

// ─── Screen Transitions ───────────────────
function showScreen(id, delay = 0) {
    setTimeout(() => {
        document.querySelectorAll('.screen.active').forEach(s => {
            s.classList.remove('active');
            s.classList.add('exit');
            setTimeout(() => s.classList.remove('exit'), 700);
        });
        const next = document.getElementById(id);
        if (next) next.classList.add('active');
    }, delay);
}

// ─── Start Journey ────────────────────────
function startJourney() {
    const input = document.getElementById('nameInput');
    const name = input.value.trim();
    if (!name) {
        input.classList.add('shake');
        input.placeholder = 'Please enter your name 🥺';
        playWobble();
        setTimeout(() => {
            input.classList.remove('shake');
            input.placeholder = 'Your cute name here 💕';
        }, 600);
        return;
    }
    userName = name;
    playPop();
    showScreen('screen-question');
    // Show love meter after a beat
    setTimeout(() => {
        document.getElementById('loveMeter').classList.add('show');
        animateLoveMeterTo(50); // Starts at 50% – "I know you love me 😏"
    }, 900);
}

// ─── YES Handler ──────────────────────────
function handleYes() {
    playPop();
    animateLoveMeterTo(100);
    burstHearts();
    triggerConfetti();

    // Flash screen pink
    flashScreen('#ffb3d1');

    setTimeout(() => {
        showScreen('screen-yes');
        animateYesLines();
    }, 300);
}

function animateYesLines() {
    const lines = ['yesLine1', 'yesLine2', 'yesLine3'];
    const delays = [400, 1500, 2800];
    lines.forEach((id, i) => {
        setTimeout(() => {
            const el = document.getElementById(id);
            el.classList.remove('hidden');
            el.style.animation = 'none';
            void el.offsetWidth;
            el.style.animation = 'fadeSlideUp 0.6s cubic-bezier(.36,.07,.19,.97) both';
            playPop();
            if (i === 1) burstHearts();
        }, delays[i]);
    });
    setTimeout(() => {
        triggerConfetti();
        showScreen('screen-final', 100);
        buildFinalScreen();
        startRosePetals();
        setTimeout(triggerConfetti, 800);
    }, 4800);
}

// ─── NO Handler ───────────────────────────
function handleNo() {
    noClickCount++;

    // On FIRST click: detach button from flow and make it escape
    if (noClickCount === 1) {
        detachNoButton();
    }

    playWobble();

    // Lower love meter
    loveMeterVal = Math.max(10, loveMeterVal - 8);
    animateLoveMeterTo(loveMeterVal);

    // Update drama text
    const drama = dramaMessages[(noClickCount - 1) % dramaMessages.length];
    document.getElementById('questionText').textContent = drama.title;
    document.getElementById('questionSub').textContent = drama.sub;

    // Update No button label
    const noBtn = document.getElementById('noBtn');
    noBtn.textContent = noBtnTexts[(noClickCount - 1) % noBtnTexts.length];

    // Cat panic reaction
    const catEl = document.getElementById('catQuestion');
    catEl.style.animation = 'none';
    void catEl.offsetWidth;
    catEl.style.animation = noClickCount % 2 === 0
        ? 'catPanic 0.5s ease, catBounce 1.2s ease-in-out infinite 0.5s'
        : 'catShiver 0.4s ease, catBounce 1.2s ease-in-out infinite 0.4s';

    // Flash screen red briefly
    flashScreen('rgba(255,100,100,0.15)');

    // Shake the whole question card
    const card = document.querySelector('#screen-question .screen-content');
    card.classList.remove('cardShake');
    void card.offsetWidth;
    card.classList.add('cardShake');
    setTimeout(() => card.classList.remove('cardShake'), 600);

    // Escape the No button to a random position
    escapeNoButton(noBtn, noClickCount);

    // Grow Yes button
    growYesButton(noClickCount);

    // Special events
    if (noClickCount === 3) showToast('💡 Hint: Click the PINK button 😏');
    if (noClickCount === 5) showToast('🚨 Warning: Excessive "No" detected 😂');
    if (noClickCount === 7) showNetworkError();
    if (noClickCount === 9) showToast('😭 I give up… just kidding, click YES!');
}

// ─── Detach No button from flow on first click ─
function detachNoButton() {
    const noBtn = document.getElementById('noBtn');
    const rect = noBtn.getBoundingClientRect();

    // Capture current position
    noBtn.style.position = 'fixed';
    noBtn.style.left = rect.left + 'px';
    noBtn.style.top = rect.top + 'px';
    noBtn.style.width = noBtn.offsetWidth + 'px';
    noBtn.style.zIndex = '9999';
    noBtn.style.margin = '0';
    // Move it out of flex flow
    noBtn.style.transition = 'none';
    document.body.appendChild(noBtn);  // move to body so fixed works globally

    // Leave a ghost spacer so Yes button doesn't shift
    const spacer = document.createElement('div');
    spacer.id = 'noBtnSpacer';
    spacer.style.width = rect.width + 'px';
    spacer.style.height = rect.height + 'px';
    spacer.style.display = 'inline-block';
    spacer.style.visibility = 'hidden';
    document.getElementById('btnGroup').appendChild(spacer);

    noIsEscaping = true;
}

// ─── Escape to random position ────────────
function escapeNoButton(btn, count) {
    const margin = 24;
    const w = btn.offsetWidth;
    const h = btn.offsetHeight;
    const maxX = window.innerWidth - w - margin;
    const maxY = window.innerHeight - h - margin;

    // Pick a position FAR from current position
    let newX, newY, tries = 0;
    do {
        newX = Math.random() * maxX + margin;
        newY = Math.random() * maxY + margin;
        tries++;
    } while (
        tries < 20 &&
        Math.abs(newX - parseFloat(btn.style.left)) < 120 &&
        Math.abs(newY - parseFloat(btn.style.top)) < 120
    );

    const easing = count <= 2
        ? 'cubic-bezier(0.36,0.07,0.19,0.97)'
        : 'cubic-bezier(0.68,-0.55,0.27,1.55)'; // bouncy on later clicks

    btn.style.transition = `left 0.45s ${easing}, top 0.45s ${easing}, transform 0.3s, font-size 0.5s, opacity 0.4s`;
    btn.style.left = newX + 'px';
    btn.style.top = newY + 'px';

    // Shrink button after 3 clicks
    if (count >= 3) {
        const scale = Math.max(0.45, 1 - (count - 2) * 0.08);
        btn.style.transform = `scale(${scale})`;
        btn.style.opacity = Math.max(0.4, 1 - (count - 2) * 0.07) + '';
    }

    // Spin on every 3rd click
    if (count % 3 === 0) {
        btn.style.transform += ' rotate(720deg)';
        setTimeout(() => {
            btn.style.transform = btn.style.transform.replace(/ rotate\([^)]+\)/g, '');
        }, 550);
    }
}

// ─── Grow the Yes button ──────────────────
function growYesButton(count) {
    const yesBtn = document.getElementById('yesBtn');
    const size = Math.min(28, 18 + count * 1.4);
    const px = Math.min(72, 36 + count * 4);
    const py = Math.min(24, 14 + count * 1);
    yesBtn.style.fontSize = size + 'px';
    yesBtn.style.padding = `${py}px ${px}px`;
    yesBtn.style.transition = 'font-size 0.5s, padding 0.5s';
}

// ─── Love Meter ───────────────────────────
function animateLoveMeterTo(target) {
    const fill = document.getElementById('loveFill');
    const percent = document.getElementById('lovePercent');
    loveMeterVal = target;
    fill.style.width = target + '%';
    percent.textContent = target + '%';
}

// ─── Flash Screen ────────────────────────
function flashScreen(color) {
    const flash = document.createElement('div');
    flash.style.cssText = `
    position: fixed; inset: 0; background: ${color};
    z-index: 999; pointer-events: none;
    animation: flashFade 0.5s ease forwards;
  `;
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 600);
}

// Add flash CSS once
const flashStyle = document.createElement('style');
flashStyle.textContent = `
  @keyframes flashFade { 0% { opacity:1; } 100% { opacity:0; } }
`;
document.head.appendChild(flashStyle);

// ─── Toast Notification ───────────────────
function showToast(msg) {
    const existing = document.getElementById('toastMsg');
    if (existing) existing.remove();

    const t = document.createElement('div');
    t.id = 'toastMsg';
    t.textContent = msg;
    t.style.cssText = `
    position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%);
    background: rgba(255,77,140,0.92); color: white;
    padding: 12px 24px; border-radius: 50px;
    font-family: 'Nunito', sans-serif; font-size: 14px; font-weight: 800;
    z-index: 9998; box-shadow: 0 8px 24px rgba(255,77,140,0.4);
    animation: toastIn 0.4s ease;
    white-space: nowrap;
  `;
    document.body.appendChild(t);
    setTimeout(() => {
        t.style.animation = 'toastOut 0.4s ease forwards';
        setTimeout(() => t.remove(), 400);
    }, 2500);
}

const toastStyle = document.createElement('style');
toastStyle.textContent = `
  @keyframes toastIn  { from { opacity:0; transform: translateX(-50%) translateY(20px); } to { opacity:1; transform: translateX(-50%) translateY(0); } }
  @keyframes toastOut { from { opacity:1; transform: translateX(-50%) translateY(0); } to { opacity:0; transform: translateX(-50%) translateY(20px); } }
`;
document.head.appendChild(toastStyle);

// ─── YES Screen – Heart Burst ─────────────
function burstHearts() {
    const emojis = ['💖', '💗', '💕', '💓', '❤️', '🌸', '✨', '💝', '🫶', '💘'];
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;

    for (let i = 0; i < 55; i++) {
        setTimeout(() => {
            const h = document.createElement('div');
            h.className = 'heart-burst';
            h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            const angle = Math.random() * 2 * Math.PI;
            const dist = 80 + Math.random() * 300;
            h.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
            h.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
            h.style.left = cx + 'px';
            h.style.top = cy + 'px';
            h.style.fontSize = (16 + Math.random() * 28) + 'px';
            document.body.appendChild(h);
            setTimeout(() => h.remove(), 1400);
        }, i * 30);
    }
}

// ─── Floating Hearts Background ───────────
function spawnFloatingHearts() {
    const container = document.getElementById('floatingHeartsContainer');
    const emojis = ['💕', '💗', '💖', '💓', '🌸', '✨', '💝', '🫶', '💘', '🎀'];

    function createHeart() {
        const h = document.createElement('div');
        h.className = 'heart-float';
        h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        h.style.left = Math.random() * 100 + 'vw';
        h.style.fontSize = (12 + Math.random() * 20) + 'px';
        const dur = 6 + Math.random() * 9;
        h.style.animationDuration = dur + 's';
        h.style.animationDelay = Math.random() * 4 + 's';
        container.appendChild(h);
        setTimeout(() => h.remove(), (dur + 5) * 1000);
    }

    for (let i = 0; i < 14; i++) createHeart();
    setInterval(createHeart, 700);
}

// ─── Rose Petals ──────────────────────────
function startRosePetals() {
    const container = document.getElementById('roseContainer');
    const petals = ['🌸', '🌺', '💮', '🌷', '🎀', '💝'];

    function dropPetal() {
        const p = document.createElement('div');
        p.className = 'rose-petal';
        p.textContent = petals[Math.floor(Math.random() * petals.length)];
        p.style.left = Math.random() * 100 + 'vw';
        p.style.fontSize = (16 + Math.random() * 20) + 'px';
        const dur = 5 + Math.random() * 7;
        p.style.animationDuration = dur + 's';
        p.style.animationDelay = Math.random() * 2 + 's';
        container.appendChild(p);
        setTimeout(() => p.remove(), (dur + 3) * 1000);
    }

    for (let i = 0; i < 10; i++) setTimeout(dropPetal, i * 250);
    setInterval(dropPetal, 600);
}

// ─── Final Screen Builder ─────────────────
function buildFinalScreen() {
    const sub = document.getElementById('foreverSub');
    const message = document.getElementById('finalMessage');
    const name = userName || 'You';
    sub.textContent = `${name} is Ritesh's whole world 💖`;
    message.innerHTML = `Ritesh ❤️ ${name}<br>Always &amp; Forever 💍`;
}

// ─── Confetti ─────────────────────────────
function triggerConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#ff85b3', '#ff4d8c', '#ffb3d1', '#ffd700', '#fff', '#ff6b9d', '#e0005a', '#c7f9cc', '#b5e8ff'];
    const pieces = [];

    for (let i = 0; i < 220; i++) {
        const isHeart = Math.random() < 0.3;
        pieces.push({
            x: Math.random() * canvas.width,
            y: Math.random() * -canvas.height * 1.2,
            w: isHeart ? 14 : 6 + Math.random() * 10,
            h: isHeart ? 14 : 4 + Math.random() * 6,
            color: colors[Math.floor(Math.random() * colors.length)],
            vx: (Math.random() - 0.5) * 5,
            vy: 2.5 + Math.random() * 5,
            angle: Math.random() * 360,
            av: (Math.random() - 0.5) * 10,
            heart: isHeart,
        });
    }

    let frame = 0;
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let alive = false;
        pieces.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.angle += p.av;
            if (p.y < canvas.height + 20) alive = true;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle * Math.PI / 180);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = Math.max(0, 1 - frame / 200);

            if (p.heart) {
                // Draw tiny heart
                ctx.beginPath();
                ctx.moveTo(0, -4);
                ctx.bezierCurveTo(5, -9, 9, -5, 0, 2);
                ctx.bezierCurveTo(-9, -5, -5, -9, 0, -4);
                ctx.closePath();
                ctx.fill();
            } else {
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            }
            ctx.restore();
        });
        frame++;
        if (alive && frame < 250) requestAnimationFrame(draw);
        else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    draw();
}

// ─── Sounds ───────────────────────────────
function playPop() {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(650, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(950, ctx.currentTime + 0.06);
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.22);
    } catch (_) { }
}

function playWobble() {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.25);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.3);
    } catch (_) { }
}

// ─── Network Error Overlay ────────────────
function addNetworkErrorOverlay() {
    const overlay = document.createElement('div');
    overlay.id = 'networkError';
    overlay.innerHTML = `
    <div class="error-box">
      <div style="font-size:40px;margin-bottom:8px">🚫</div>
      <h2>Network Error 404</h2>
      <p>"No" not found on this server 😏<br><br>This option has been permanently deleted from the universe. Please select: <strong>Yes 💗</strong></p>
      <button onclick="dismissNetworkError()">Okay Fine 😂 →</button>
    </div>
  `;
    document.body.appendChild(overlay);
}

function showNetworkError() {
    document.getElementById('networkError').classList.add('show');
}

function dismissNetworkError() {
    document.getElementById('networkError').classList.remove('show');
}

// ─── Share ────────────────────────────────
function shareWebsite() {
    const text = `I built a website to propose! 😭💖 Try clicking "No"… it literally runs away 😂 Tag your love! 💞`;
    if (navigator.share) {
        navigator.share({ title: 'Do You Love Me? 💖', text });
    } else {
        navigator.clipboard?.writeText(text).then(() => {
            showToast('Copied! Now share with your love 💕');
        }).catch(() => alert('Share this: ' + text));
    }
}

// ─── Keyboard support ────────────────────
document.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        if (document.getElementById('screen-name').classList.contains('active')) startJourney();
    }
});
