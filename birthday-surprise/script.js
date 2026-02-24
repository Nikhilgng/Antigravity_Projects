/* ============================================================
   BIRTHDAY SURPRISE — SCRIPT.JS
   Features:
     🔐 PIN lock screen (correct code: 1234)
     🎉 Confetti burst (heart-shaped, pink palette)
     💕 Floating hearts in hero
     🔭 Scroll reveal via IntersectionObserver
     🖱️  Parallax-lite on desktop
     📱 Gallery touch support
   ============================================================ */

/* ── DOM References ──────────────────────────────────────────────── */
const canvas = document.getElementById('confettiCanvas');
const ctx = canvas.getContext('2d');
const heroEl = document.getElementById('hero');
const openBtn = document.getElementById('openSurprise');
const finalBtn = document.getElementById('finalBtn');
const hiddenMsg = document.getElementById('hiddenMsg');
const reveals = document.querySelectorAll('.reveal');

// Lock screen elements
const lockSection = document.getElementById('lockScreen');
const lockCard = document.querySelector('.lock__card');
const surpriseContent = document.getElementById('surpriseContent');
const pinDisplay = document.getElementById('pinDisplay');
const lockError = document.getElementById('lockError');
const lockIconEl = document.getElementById('lockIconEl');
const dialPad = document.getElementById('dialPad');
const clearBtn = document.getElementById('clearBtn');
const deleteBtn = document.getElementById('deleteBtn');
const pinDots = [
  document.getElementById('dot0'),
  document.getElementById('dot1'),
  document.getElementById('dot2'),
  document.getElementById('dot3')
];

/* ── Resize canvas to window ─────────────────────────────────────── */
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

/* ============================================================
   1. FLOATING HEARTS IN HERO 💕
   ============================================================ */
(function createFloatingParticles() {
  const symbols = ['❤️', '💕', '💖', '💗', '💘', '💝', '🌹', '♥', '💞', '✨', '💐', '🥀', '💌'];
  const count = window.innerWidth < 600 ? 18 : 30;

  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.classList.add('float-particle');
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.left = Math.random() * 100 + '%';
    el.style.bottom = -(Math.random() * 30) + '%';
    el.style.fontSize = (Math.random() * 16 + 12) + 'px';
    el.style.animationDuration = (Math.random() * 12 + 10) + 's';
    el.style.animationDelay = (Math.random() * 10) + 's';
    heroEl.appendChild(el);
  }
})();

/* ============================================================
   2. CONFETTI BURST — Pink / heart palette 🎉💖
   ============================================================ */
const confettiPieces = [];
let confettiActive = false;

class Confetti {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = canvas.width * Math.random();
    this.y = canvas.height * -0.1;
    this.w = Math.random() * 10 + 6;
    this.h = Math.random() * 6 + 3;
    this.color = this.randomColor();
    this.vx = (Math.random() - 0.5) * 6;
    this.vy = Math.random() * 4 + 2;
    this.rotation = Math.random() * 360;
    this.rotSpeed = (Math.random() - 0.5) * 8;
    this.opacity = 1;
    this.decay = Math.random() * 0.005 + 0.002;
    this.isHeart = Math.random() > 0.65;   // ~35 % hearts ♥
  }

  randomColor() {
    const palette = [
      '#ff2d55', '#ff4d6d', '#ff85a1', '#ffc2d1',
      '#fbb1bd', '#ff6b8a', '#e91e63', '#f48fb1',
      '#f8bbd0', '#d63384', '#ff69b4', '#ff1493',
      '#fce4ec', '#fff0f3', '#c51162'
    ];
    return palette[Math.floor(Math.random() * palette.length)];
  }

  update() {
    this.x += this.vx;
    this.vy += 0.07;        // gravity
    this.y += this.vy;
    this.rotation += this.rotSpeed;
    this.opacity -= this.decay;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = Math.max(this.opacity, 0);
    ctx.translate(this.x, this.y);
    ctx.rotate((this.rotation * Math.PI) / 180);
    ctx.fillStyle = this.color;

    if (this.isHeart) {
      // Mini heart shape ♥
      const s = this.w * 0.5;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.3);
      ctx.bezierCurveTo(-s, -s * 0.5, -s * 1.5, s * 0.5, 0, s * 1.5);
      ctx.bezierCurveTo(s * 1.5, s * 0.5, s, -s * 0.5, 0, s * 0.3);
      ctx.fill();
    } else {
      ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
    }
    ctx.restore();
  }
}

function fireConfetti(amount = 200) {
  for (let i = 0; i < amount; i++) confettiPieces.push(new Confetti());
  if (!confettiActive) { confettiActive = true; animateConfetti(); }
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = confettiPieces.length - 1; i >= 0; i--) {
    const c = confettiPieces[i];
    c.update();
    c.draw();
    if (c.opacity <= 0 || c.y > canvas.height + 40) confettiPieces.splice(i, 1);
  }
  if (confettiPieces.length > 0) {
    requestAnimationFrame(animateConfetti);
  } else {
    confettiActive = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

/* ============================================================
   3. PIN LOCK SCREEN LOGIC 🔐
   ============================================================ */
const CORRECT_PIN = '1234';
let currentPin = '';     // tracks digits entered so far

/* ── Update the dot display ─────────────────────────────── */
function updateDots() {
  pinDots.forEach((dot, idx) => {
    if (idx < currentPin.length) {
      dot.classList.add('pin__dot--filled');
    } else {
      dot.classList.remove('pin__dot--filled');
    }
  });

  // Glow border when any digit typed
  if (currentPin.length > 0) {
    pinDisplay.classList.add('lock__display--active');
    pinDisplay.classList.remove('lock__display--error');
  } else {
    pinDisplay.classList.remove('lock__display--active');
  }
}

/* ── Add a digit ────────────────────────────────────────── */
function addDigit(d) {
  if (currentPin.length >= 4) return;   // max 4 digits
  clearError();
  currentPin += d;
  updateDots();

  // Auto-validate once 4 digits are entered
  if (currentPin.length === 4) {
    setTimeout(validatePin, 280);       // tiny delay so last dot lights up first
  }
}

/* ── Delete last digit ──────────────────────────────────── */
function deleteDigit() {
  if (currentPin.length === 0) return;
  currentPin = currentPin.slice(0, -1);
  clearError();
  updateDots();
}

/* ── Clear all ──────────────────────────────────────────── */
function clearPin() {
  currentPin = '';
  clearError();
  updateDots();
}

/* ── Clear error message ────────────────────────────────── */
function clearError() {
  lockError.textContent = '';
}

/* ── Wrong PIN — shake + error ──────────────────────────── */
function onWrongPin() {
  // Visual: error border on display
  pinDisplay.classList.add('lock__display--error');
  pinDisplay.classList.remove('lock__display--active');

  // Shake animations
  pinDisplay.classList.add('lock__display--shake');
  dialPad.classList.add('dialpad--shake');

  // Error text
  lockError.textContent = 'Wrong code, try again ❤️';

  // Remove shake classes after animation ends
  setTimeout(() => {
    pinDisplay.classList.remove('lock__display--shake');
    dialPad.classList.remove('dialpad--shake');
  }, 600);

  // Auto-clear digits after brief pause
  setTimeout(() => {
    clearPin();
  }, 700);
}

/* ── Correct PIN — unlock sequence ──────────────────────── */
function onCorrectPin() {
  // 1. Update dot display to success glow
  pinDisplay.classList.add('lock__display--success');
  pinDisplay.classList.remove('lock__display--active');

  // 2. Change lock icon to unlocked
  lockIconEl.textContent = '🔓';
  lockIconEl.classList.add('lock__icon--unlocked');

  // 3. Fire confetti! 🎉
  fireConfetti(280);

  // 4. Fade out lock screen, then show surprise content
  setTimeout(() => {
    lockSection.classList.add('lock--unlocking');

    // After fade-out animation completes (0.9s), hide it & reveal content
    setTimeout(() => {
      lockSection.style.display = 'none';

      // Reveal surprise content with animation
      surpriseContent.classList.remove('surprise-content--hidden');
      surpriseContent.classList.add('surprise-content--revealed');

      // Trigger reveal observer on newly visible elements
      document.querySelectorAll('.reveal').forEach(el => {
        revealObserver.observe(el);
      });

      // Smooth scroll down to distance section
      const distanceSection = document.getElementById('distance');
      if (distanceSection) {
        setTimeout(() => {
          distanceSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 300);
      }
    }, 950);
  }, 600);
}

/* ── Validate PIN ───────────────────────────────────────── */
function validatePin() {
  if (currentPin === CORRECT_PIN) {
    onCorrectPin();
  } else {
    onWrongPin();
  }
}

/* ── Dial pad button press effect ───────────────────────── */
function addPressEffect(btn) {
  btn.classList.add('dialpad__btn--pressed');
  setTimeout(() => btn.classList.remove('dialpad__btn--pressed'), 180);
}

/* ── Wire digit buttons ─────────────────────────────────── */
document.querySelectorAll('.dialpad__btn[data-digit]').forEach(btn => {
  btn.addEventListener('click', () => {
    addPressEffect(btn);
    addDigit(btn.dataset.digit);
  });

  // Touch feedback for mobile
  btn.addEventListener('touchstart', () => {
    addPressEffect(btn);
  }, { passive: true });
});

/* ── Wire Delete button ─────────────────────────────────── */
deleteBtn.addEventListener('click', () => {
  addPressEffect(deleteBtn);
  deleteDigit();
});

/* ── Wire Clear button ──────────────────────────────────── */
clearBtn.addEventListener('click', () => {
  addPressEffect(clearBtn);
  clearPin();
});

/* ── Physical keyboard support ──────────────────────────── */
document.addEventListener('keydown', (e) => {
  // Only intercept when lock screen is visible
  if (lockSection.style.display === 'none') return;

  if (e.key >= '0' && e.key <= '9') {
    addDigit(e.key);
  } else if (e.key === 'Backspace') {
    deleteDigit();
  } else if (e.key === 'Escape' || e.key === 'Delete') {
    clearPin();
  }
});

/* ============================================================
   4. HERO "OPEN YOUR SURPRISE" BUTTON
      — scrolls to lock screen (doesn't skip it)
   ============================================================ */
openBtn.addEventListener('click', () => {
  lockSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

/* ============================================================
   5. FINAL SURPRISE — Toggle hidden message 💌
   ============================================================ */
finalBtn.addEventListener('click', () => {
  hiddenMsg.classList.toggle('visible');
  fireConfetti(140);
  finalBtn.textContent = hiddenMsg.classList.contains('visible')
    ? 'I Love You Forever 💖💗'
    : 'Click for One More Surprise 💌🎁';
});

/* ============================================================
   6. SCROLL REVEAL — Intersection Observer
   ============================================================ */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

// Only observe elements that are currently visible (not behind lock)
document.querySelectorAll('.reveal').forEach((el) => {
  // Elements inside surpriseContent are NOT observed until unlock
  if (!el.closest('#surpriseContent')) {
    revealObserver.observe(el);
  }
});

/* ============================================================
   7. PARALLAX-LITE — Desktop subtle hero drift
   ============================================================ */
if (window.matchMedia('(pointer: fine)').matches) {
  document.addEventListener('mousemove', (e) => {
    const dx = (e.clientX / window.innerWidth - 0.5) * 12;
    const dy = (e.clientY / window.innerHeight - 0.5) * 12;
    const content = document.querySelector('.hero__content');
    if (content) content.style.transform = `translate(${dx}px, ${dy}px)`;
  });
}

/* ============================================================
   8. SMOOTH SCROLL — all anchor links
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});

/* ============================================================
   9. GALLERY TOUCH SUPPORT — mobile overlay on tap 📱
   ============================================================ */
document.querySelectorAll('.gallery__item').forEach((item) => {
  item.addEventListener('touchstart', () => {
    document.querySelectorAll('.gallery__item').forEach(i => i.classList.remove('touch-active'));
    item.classList.add('touch-active');
  }, { passive: true });
});

document.addEventListener('touchstart', (e) => {
  if (!e.target.closest('.gallery__item')) {
    document.querySelectorAll('.gallery__item').forEach(i => i.classList.remove('touch-active'));
  }
}, { passive: true });
