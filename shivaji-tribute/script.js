/* ============================================================
   CHHATRAPATI SHIVAJI MAHARAJ — TRIBUTE WEBSITE
   script.js | Language Toggle | Scroll Reveal | Particles | Nav
   ============================================================ */

'use strict';

/* ============================================================
   TRANSLATIONS OBJECT
   All page text in English and Hindi
   ============================================================ */
const TRANSLATIONS = {
  en: {
    /* Top Banner */
    jayantiBanner:  'Celebrating Shivaji Maharaj Jayanti',

    /* Navbar */
    navBrand:       'Shivaji Maharaj',
    navAbout:       'About',
    navTimeline:    'Timeline',
    navAchievements:'Achievements',
    navQuote:       'Legacy',

    /* Hero */
    heroEra:        '1630 — 1680 CE',
    heroTitle:      'Chhatrapati Shivaji Maharaj',
    heroSubtitle:   'Founder of the Maratha Empire',
    heroTagline:    'Warrior • Visionary • King',
    heroCta:        'Explore History',

    /* About */
    aboutLabel:     'Life & Legacy',
    aboutTitle:     'The Lion of the Sahyadris',
    statForts:      'Forts Captured',
    statCoro:       'Coronation Year',
    statLegacy:     'Legacy',
    aboutBio:       'Born on February 19, 1630, at Shivneri Fort in the Pune district, Chhatrapati Shivaji Maharaj was destined for greatness. Son of Shahaji Bhonsale and the indomitable Jijabai, he grew up imbibing the epics of the Ramayana and Mahabharata, fuelling a fire that would forge an empire. By the age of 15, he had rallied the Mavla warriors and sworn an oath of Swarajya — self-rule — on the sacred hill of Raireshwar. He captured fort after fort, outwitted the Mughal general Afzal Khan, escaped the clutches of Aurangzeb, and in 1674 was crowned Chhatrapati at Raigad Fort in a ceremony that proclaimed to the world: Hindustan has a new sovereign. His navy, his forts, his law — all were centuries ahead of their time. He did not just conquer land; he conquered hearts.',
    aboutBioHindi:  'छत्रपति शिवाजी महाराज का जन्म 19 फरवरी 1630 को पुणे जिले के शिवनेरी किले में हुआ था। शाहजी भोसले और वीर जिजाबाई के पुत्र शिवाजी ने बचपन से ही रामायण और महाभारत की कथाओं से प्रेरणा ली। मात्र 15 वर्ष की आयु में उन्होंने रायरेश्वर की पहाड़ी पर स्वराज्य का संकल्प लिया। उन्होंने एक के बाद एक किले जीते, अफजल खान को परास्त किया और औरंगजेब की कैद से बाहर निकले। सन् 1674 में रायगड किले पर छत्रपति के रूप में उनका राज्याभिषेक हुआ। उनकी नौसेना, उनके किले और उनके न्यायपूर्ण शासन ने इतिहास में एक अमिट छाप छोड़ी।',

    /* Timeline */
    timelineLabel:  'Journey Through Time',
    timelineTitle:  'History in the Making',
    t1Title:        'Birth at Shivneri Fort',
    t1Desc:         'Born to Jijabai and Shahaji Bhonsale, Shivaji entered the world at the Shivneri Fort — a birth that would reshape the Indian subcontinent.',
    t1Hindi:        'जिजाबाई और शाहजी भोसले के घर शिवनेरी किले में एक महान योद्धा का जन्म हुआ।',
    t2Title:        'Oath of Swarajya',
    t2Desc:         'At the sacred Raireshwar temple, a 15-year-old Shivaji took a blood oath with his Mavla companions to establish Swarajya — the rule of the people.',
    t2Hindi:        'रायरेश्वर के मंदिर में 15 वर्ष की आयु में शिवाजी ने अपने साथियों संग स्वराज्य की शपथ ली।',
    t3Title:        'Coronation at Raigad',
    t3Desc:         'On June 6, 1674, Shivaji was crowned Chhatrapati at Raigad Fort. The grand ceremony established the sovereign Maratha kingdom and electrified all of India.',
    t3Hindi:        '6 जून 1674 को रायगड किले पर शिवाजी का छत्रपति के रूप में राज्याभिषेक हुआ और मराठा साम्राज्य की नींव पड़ी।',
    t4Title:        'An Eternal Legacy',
    t4Desc:         'Though Shivaji departed this world in 1680, his vision lived on. The Maratha Empire endured for over a century after him, inspiring generations of freedom fighters.',
    t4Hindi:        '1680 में उनके महाप्रयाण के बाद भी मराठा साम्राज्य एक सदी से अधिक समय तक जीवित रहा और स्वतंत्रता संग्राम की प्रेरणा बना।',

    /* Achievements */
    achLabel:       'Pillars of Greatness',
    achTitle:       'Achievements',
    ach1Title:      'Maratha Empire',
    ach1Desc:       'Carved a sovereign Hindu kingdom from the Deccan Plateau, establishing governance, law, and administration ahead of its era.',
    ach1Hindi:      'दक्कन में मराठा साम्राज्य की स्थापना — एक संप्रभु हिंदू राज्य।',
    ach2Title:      'Naval Power',
    ach2Desc:       'Built India\'s first indigenous navy — a fleet of warships that challenged European colonial powers on the western coast.',
    ach2Hindi:      'भारत की पहली स्वदेशी नौसेना का निर्माण — यूरोपीय शक्तियों को ललकार।',
    ach3Title:      'Fort Architecture',
    ach3Desc:       'Controlled over 350 strategic mountain forts, designing them with an engineering brilliance that defied contemporary warfare.',
    ach3Hindi:      '350 से अधिक किलों पर नियंत्रण — अद्भुत सैन्य स्थापत्य कला।',
    ach4Title:      'Guerrilla Warfare',
    ach4Desc:       'Pioneered the Ganimi Kava — guerrilla tactics that paralysed larger armies and became a textbook strategy across the world.',
    ach4Hindi:      'गनिमी कावा — छापामार युद्धनीति जो विश्व इतिहास में अद्वितीय रही।',

    /* Quote */
    quoteText:      '"Freedom is a boon which everyone deserves"',
    quoteAttr:      '— Chhatrapati Shivaji Maharaj',
    quoteHindi:     'स्वराज्य हा माझा जन्मसिद्ध हक्क आहे',

    /* Footer */
    footerNote:     'Designed with respect & devotion',
  },

  hi: {
    /* Top Banner */
    jayantiBanner:  'शिवाजी महाराज जयंती की हार्दिक शुभकामनाएँ',

    /* Navbar */
    navBrand:       'शिवाजी महाराज',
    navAbout:       'परिचय',
    navTimeline:    'इतिहास',
    navAchievements:'उपलब्धियाँ',
    navQuote:       'विरासत',

    /* Hero */
    heroEra:        '१६३० — १६८० ई.',
    heroTitle:      'छत्रपति शिवाजी महाराज',
    heroSubtitle:   'मराठा साम्राज्य के संस्थापक',
    heroTagline:    'योद्धा • दूरदर्शी • स्वराज्य के निर्माता',
    heroCta:        'इतिहास जानें',

    /* About */
    aboutLabel:     'जीवन और विरासत',
    aboutTitle:     'सह्याद्री के सिंह',
    statForts:      'किले जीते',
    statCoro:       'राज्याभिषेक वर्ष',
    statLegacy:     'अमर विरासत',
    aboutBio:       'छत्रपति शिवाजी महाराज का जन्म 19 फरवरी 1630 को पुणे जिले के शिवनेरी किले में हुआ था। शाहजी भोसले और वीर जिजाबाई के पुत्र शिवाजी ने बचपन से ही रामायण और महाभारत की कथाओं से प्रेरणा ली। मात्र 15 वर्ष की आयु में उन्होंने रायरेश्वर की पहाड़ी पर स्वराज्य का संकल्प लिया। उन्होंने एक के बाद एक किले जीते, अफजल खान को परास्त किया और औरंगजेब की कैद से बाहर निकले। सन् 1674 में रायगड किले पर छत्रपति के रूप में उनका राज्याभिषेक हुआ। उनकी नौसेना, किले और न्यायपूर्ण शासन ने इतिहास में एक अमिट छाप छोड़ी।',
    aboutBioHindi:  'Born on February 19, 1630 at Shivneri Fort, Chhatrapati Shivaji Maharaj was destined for greatness. He rallied the Mavla warriors, defeated Afzal Khan, escaped Aurangzeb\'s grip, and in 1674 was crowned Chhatrapati at Raigad Fort — proclaiming a new sovereign era for Hindustan.',

    /* Timeline */
    timelineLabel:  'समय की यात्रा',
    timelineTitle:  'इतिहास की स्वर्णिम गाथा',
    t1Title:        'शिवनेरी किले में जन्म',
    t1Desc:         'जिजाबाई और शाहजी भोसले के घर शिवनेरी किले में जन्मे शिवाजी, जिनके आगमन ने भारतीय उपमहाद्वीप का इतिहास बदल दिया।',
    t1Hindi:        'Born at Shivneri Fort to Jijabai and Shahaji Bhonsale — a birth that reshaped the subcontinent.',
    t2Title:        'स्वराज्य की शपथ',
    t2Desc:         'रायरेश्वर के पवित्र मंदिर में 15 वर्षीय शिवाजी ने अपने मावला साथियों के साथ स्वराज्य — जनशासन — की शपथ ली।',
    t2Hindi:        'At the sacred Raireshwar temple, a 15-year-old Shivaji swore the oath of Swarajya with his Mavla companions.',
    t3Title:        'रायगड पर राज्याभिषेक',
    t3Desc:         '6 जून 1674 को रायगड किले पर शिवाजी का छत्रपति के रूप में राज्याभिषेक हुआ — एक ऐतिहासिक पल जिसने पूरे भारत को उत्साहित किया।',
    t3Hindi:        'On June 6, 1674, Shivaji was crowned Chhatrapati at Raigad Fort, establishing the sovereign Maratha kingdom.',
    t4Title:        'अमर विरासत',
    t4Desc:         '1680 में उनके महाप्रयाण के बाद भी मराठा साम्राज्य एक सदी से अधिक जीवित रहा और स्वतंत्रता संग्राम की प्रेरणा बना।',
    t4Hindi:        'Though Shivaji departed in 1680, his Maratha Empire endured for over a century, inspiring freedom fighters.',

    /* Achievements */
    achLabel:       'महानता के स्तंभ',
    achTitle:       'गौरवशाली उपलब्धियाँ',
    ach1Title:      'मराठा साम्राज्य',
    ach1Desc:       'दक्कन पठार पर एक संप्रभु हिंदू राज्य की स्थापना — शासन, न्याय और प्रशासन में अपने युग से आगे।',
    ach1Hindi:      'Founded a sovereign Maratha kingdom on the Deccan Plateau with governance ahead of its era.',
    ach2Title:      'नौसैनिक शक्ति',
    ach2Desc:       'भारत की पहली स्वदेशी नौसेना का निर्माण — एक ऐसे युद्धपोत बेड़े का जिसने पश्चिमी तट पर यूरोपीय औपनिवेशिक शक्तियों को चुनौती दी।',
    ach2Hindi:      'Built India\'s first indigenous navy to challenge European colonial powers on the western coast.',
    ach3Title:      'किला स्थापत्य',
    ach3Desc:       '350 से अधिक रणनीतिक पर्वतीय किलों पर नियंत्रण — वास्तुकला की प्रतिभा जिसने तत्कालीन युद्धकला को चुनौती दी।',
    ach3Hindi:      'Controlled 350+ strategic mountain forts with brilliant military engineering.',
    ach4Title:      'छापामार युद्धनीति',
    ach4Desc:       'गनिमी कावा की शुरुआत — छापामार रणनीति जिसने बड़ी सेनाओं को भी परास्त किया और विश्व इतिहास में अमर हो गई।',
    ach4Hindi:      'Pioneered Ganimi Kava — guerrilla warfare that became a global textbook strategy.',

    /* Quote */
    quoteText:      '"स्वराज्य हा माझा जन्मसिद्ध हक्क आहे"',
    quoteAttr:      '— छत्रपति शिवाजी महाराज',
    quoteHindi:     'Freedom is a boon which everyone deserves',

    /* Footer */
    footerNote:     'श्रद्धा और सम्मान के साथ निर्मित',
  }
};

/* ============================================================
   STATE
   ============================================================ */
let currentLang = 'en';

/* ============================================================
   LANGUAGE TOGGLE
   ============================================================ */
function applyTranslations(lang) {
  const t = TRANSLATIONS[lang];
  document.querySelectorAll('[data-key]').forEach(el => {
    const key = el.getAttribute('data-key');
    if (t[key] !== undefined) {
      el.textContent = t[key];
    }
  });

  // Update lang-label indicator
  const label = document.getElementById('lang-label');
  if (label) label.textContent = lang === 'en' ? 'EN' : 'हि';

  // Update document language attribute for accessibility
  document.documentElement.lang = lang === 'en' ? 'en' : 'hi';
}

function toggleLanguage() {
  currentLang = currentLang === 'en' ? 'hi' : 'en';
  applyTranslations(currentLang);

  // Visual feedback — button pulse
  const btn = document.getElementById('lang-toggle');
  if (btn) {
    btn.style.transform = 'scale(0.92)';
    setTimeout(() => { btn.style.transform = ''; }, 200);
  }
}

/* ============================================================
   NAVBAR — SCROLL BEHAVIOUR & HAMBURGER
   ============================================================ */
function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');

  // Create overlay for mobile nav
  const overlay = document.createElement('div');
  overlay.className = 'nav-overlay';
  overlay.id = 'nav-overlay';
  document.body.appendChild(overlay);

  /* Scroll → add .scrolled class */
  window.addEventListener('scroll', () => {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    }
  }, { passive: true });

  /* Hamburger toggle */
  function openMenu() {
    navLinks.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.contains('open') ? closeMenu() : openMenu();
    });
  }

  overlay.addEventListener('click', closeMenu);

  /* Close menu when a nav link is clicked */
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });
}

/* ============================================================
   SCROLL REVEAL
   ============================================================ */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el    = entry.target;
        const delay = parseInt(el.getAttribute('data-delay') || '0', 10);

        setTimeout(() => {
          el.classList.add('revealed');
        }, delay);

        // Unobserve after reveal — animate only once
        observer.unobserve(el);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  elements.forEach(el => observer.observe(el));
}

/* ============================================================
   HERO PARTICLES
   Creates floating golden dust particles using Canvas
   ============================================================ */
function initParticles() {
  const container = document.getElementById('hero-particles');
  if (!container) return;

  const canvas  = document.createElement('canvas');
  const ctx     = canvas.getContext('2d');
  container.appendChild(canvas);

  let W, H, particles = [];

  function resize() {
    W = canvas.width  = container.offsetWidth;
    H = canvas.height = container.offsetHeight;
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  /* Particle class */
  class Particle {
    constructor() { this.reset(true); }

    reset(initial = false) {
      this.x    = Math.random() * W;
      this.y    = initial ? Math.random() * H : H + 10;
      this.size = Math.random() * 2.5 + 0.5;
      this.speedY = -(Math.random() * 0.5 + 0.2);
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.6 + 0.1;
      this.fadeDir = Math.random() > 0.5 ? 1 : -1;

      /* Colour: alternate saffron / gold / cream */
      const palette = ['255,107,0', '212,175,55', '255,245,230'];
      this.color = palette[Math.floor(Math.random() * palette.length)];
    }

    update() {
      this.y += this.speedY;
      this.x += this.speedX;
      this.opacity += 0.004 * this.fadeDir;
      if (this.opacity > 0.7 || this.opacity < 0.08) this.fadeDir *= -1;
      if (this.y < -10) this.reset();
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color},${this.opacity})`;
      ctx.fill();
    }
  }

  /* Create particles */
  const COUNT = Math.min(80, Math.floor(W * 0.06));
  for (let i = 0; i < COUNT; i++) particles.push(new Particle());

  /* Animation loop */
  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }

  loop();
}

/* ============================================================
   SMOOTH SCROLL (for browsers that don't support CSS scroll-behavior)
   ============================================================ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const yOffset = -70; // account for sticky navbar height
        const y = target.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    });
  });
}

/* ============================================================
   PARALLAX EFFECT (subtle on scroll)
   ============================================================ */
function initParallax() {
  const hero       = document.querySelector('.hero');
  const quoteSection = document.querySelector('.quote-section');

  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;

    /* Hero parallax — move bg slower than scroll */
    if (hero) {
      hero.style.backgroundPositionY = `calc(center + ${scrollY * 0.35}px)`;
    }

    /* Quote section parallax */
    if (quoteSection) {
      const rect = quoteSection.getBoundingClientRect();
      const relY = -rect.top * 0.25;
      quoteSection.style.backgroundPositionY = `calc(40% + ${relY}px)`;
    }
  }, { passive: true });
}

/* ============================================================
   LANGUAGE TOGGLE EVENT LISTENER
   ============================================================ */
function initLangToggle() {
  const btn = document.getElementById('lang-toggle');
  if (btn) btn.addEventListener('click', toggleLanguage);
}

/* ============================================================
   INIT — Run everything when DOM is ready
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollReveal();
  initParticles();
  initSmoothScroll();
  initParallax();
  initLangToggle();

  // Apply default English translations on load to ensure data-key elements are populated
  applyTranslations('en');
});
