/* ==============================================================
   CONFIGURACIÓN
   ============================================================== */
const CORRECT_CODE = '070704';
const BIRTHDAY_NAME = 'Happy Birthday';

/* ==============================================================
   DOM REFERENCES
   ============================================================== */
const loginScreen = document.getElementById('loginScreen');
const envelopeScreen = document.getElementById('envelopeScreen');
const romanticScreen = document.getElementById('romanticScreen');
const canvas = document.getElementById('confettiCanvas');
const ctx = canvas.getContext('2d');

const dots = document.querySelectorAll('.code-dot');
const errorMessage = document.getElementById('errorMessage');
const keypad = document.getElementById('keypad');
const backspace = document.getElementById('backspace');
const cinematicOverlay = document.getElementById('cinematicOverlay');

const cardPersonName = document.getElementById('cardPersonName');
const envelopeWrapper = document.getElementById('envelopeWrapper');
const envFlap = document.getElementById('envFlap');
const envSeal = document.getElementById('envSeal');
const envelopeHint = document.getElementById('envelopeHint');
const envBgParticles = document.getElementById('envBgParticles');

const heroBtn = document.getElementById('heroBtn');
const letterName = document.getElementById('letterName');
const floatingContainer = document.getElementById('romanticFloating');
const heroStars = document.getElementById('heroStars');

/* ==============================================================
   STATE
   ============================================================== */
let enteredCode = '';
let isTransitioning = false;
let confettiPieces = [];
let audioCtx = null;
let isMusicPlaying = false;
let musicInterval = null;
let envelopeOpened = false;
let floatInterval = null;
let countdownInterval = null;
let W, H;

/* ==============================================================
   SET NAME
   ============================================================== */
document.querySelectorAll('.birthday-name').forEach(el => { el.textContent = BIRTHDAY_NAME; });
cardPersonName.textContent = BIRTHDAY_NAME;
letterName.textContent = BIRTHDAY_NAME;

/* ==============================================================
   CANVAS SETUP
   ============================================================== */
function resizeCanvas() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

/* ==============================================================
   CONFETTI SYSTEM
   ============================================================== */
const CONFETTI_COLORS = ['#ffd700','#ff6b6b','#6bcb77','#4d96ff','#ff6b9d','#c44dff','#ff9f43','#00d2d3','#ff4757','#2ed573','#ffe44d','#ff3838'];

class ConfettiPiece {
  constructor(x, y) {
    this.x = x != null ? x : Math.random() * W;
    this.y = y != null ? y : -20;
    this.w = 6 + Math.random() * 8;
    this.h = 3 + Math.random() * 5;
    this.color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    this.rotation = Math.random() * 360;
    this.rotationSpeed = (Math.random() - 0.5) * 12;
    this.vy = 2 + Math.random() * 3;
    this.vx = (Math.random() - 0.5) * 2;
    this.phase = Math.random() * Math.PI * 2;
    this.opacity = 1;
  }
  update() {
    this.y += this.vy;
    this.x += this.vx + Math.sin(this.phase) * 0.6;
    this.rotation += this.rotationSpeed;
    this.phase += 0.04;
    this.vy += 0.03;
    if (this.y > H + 30) this.opacity -= 0.05;
  }
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation * Math.PI / 180);
    ctx.globalAlpha = Math.max(0, this.opacity);
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 6;
    ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
    ctx.shadowBlur = 0;
    ctx.restore();
  }
}

function launchConfetti(x, y, count = 80) {
  for (let i = 0; i < count; i++) confettiPieces.push(new ConfettiPiece(x, y));
  if (confettiPieces.length > 600) confettiPieces.splice(0, confettiPieces.length - 600);
}

function animateConfetti() {
  ctx.clearRect(0, 0, W, H);
  for (let i = confettiPieces.length - 1; i >= 0; i--) {
    const p = confettiPieces[i];
    p.update(); p.draw(ctx);
    if (p.opacity <= 0) confettiPieces.splice(i, 1);
  }
  requestAnimationFrame(animateConfetti);
}
animateConfetti();

/* ==============================================================
   CODE INPUT
   ============================================================== */
function updateCodeDisplay() {
  dots.forEach((dot, i) => {
    dot.classList.remove('filled', 'active', 'shake');
    if (i < enteredCode.length) dot.classList.add('filled');
    else if (i === enteredCode.length) dot.classList.add('active');
  });
  errorMessage.classList.remove('visible');
}

function handleDigit(digit) {
  if (enteredCode.length >= 6 || isTransitioning) return;
  enteredCode += digit;
  updateCodeDisplay();
  if (enteredCode.length === 6) validateCode();
}

function handleBackspace() {
  if (enteredCode.length === 0 || isTransitioning) return;
  enteredCode = enteredCode.slice(0, -1);
  updateCodeDisplay();
}

function validateCode() {
  if (enteredCode === CORRECT_CODE) {
    isTransitioning = true;
    dots.forEach(d => d.classList.remove('active'));
    setTimeout(triggerSuccess, 400);
  } else {
    errorMessage.classList.add('visible');
    dots.forEach(d => d.classList.add('shake'));
    setTimeout(() => dots.forEach(d => d.classList.remove('shake')), 500);
    setTimeout(() => { enteredCode = ''; updateCodeDisplay(); }, 800);
  }
}

/* ==============================================================
   SUCCESS → ENVELOPE
   ============================================================== */
function triggerSuccess() {
  cinematicOverlay.classList.add('active');
  launchConfetti(W / 2, H / 2, 200);
  let bursts = 0;
  const bi = setInterval(() => {
    launchConfetti(Math.random() * W, Math.random() * H * 0.5, 30);
    if (++bursts > 4) clearInterval(bi);
  }, 300);
  setTimeout(() => {
    loginScreen.classList.add('hidden');
    cinematicOverlay.classList.remove('active');
    envelopeScreen.classList.add('active');
    launchConfetti(W / 2, H / 2, 80);
    createEnvelopeParticles();
    isTransitioning = false;
  }, 2000);
}

function createEnvelopeParticles() {
  envBgParticles.innerHTML = '';
  const colors = ['#ffd700', '#ff6b6b', '#ffffff', '#ff9f43', '#ff6b9d'];
  for (let i = 0; i < 20; i++) {
    const p = document.createElement('span');
    const s = 2 + Math.random() * 4;
    p.style.cssText = `width:${s}px;height:${s}px;background:${colors[i%5]};left:${Math.random()*100}%;animation-duration:${12+Math.random()*18}s;animation-delay:${Math.random()*15}s;--p-opacity:${0.15+Math.random()*0.25}`;
    envBgParticles.appendChild(p);
  }
}

/* ==============================================================
   ENVELOPE INTERACTION
   ============================================================== */
envelopeWrapper.addEventListener('click', openEnvelope);

function openEnvelope() {
  if (envelopeOpened) return;
  envelopeOpened = true;
  envelopeHint.classList.add('hidden');
  envSeal.classList.add('broken');
  setTimeout(() => envFlap.classList.add('open'), 500);
  setTimeout(() => startMusic(), 600);
  setTimeout(() => {
    envelopeScreen.classList.remove('active');
    setTimeout(() => {
      romanticScreen.classList.add('active');
      launchConfetti(window.innerWidth / 2, window.innerHeight * 0.4, 120);
      initRomanticScreen();
      romanticScreen.scrollTo(0, 0);
    }, 400);
  }, 1400);
}

/* ==============================================================
   ROMANTIC SCREEN — STARS
   ============================================================== */
function createStars() {
  heroStars.innerHTML = '';
  for (let i = 0; i < 80; i++) {
    const s = document.createElement('div');
    s.className = 'hero-star';
    s.style.cssText = `
      left:${Math.random()*100}%;top:${Math.random()*60}%;
      width:${1+Math.random()*2}px;height:${1+Math.random()*2}px;
      --s-dur:${2+Math.random()*4}s;--s-delay:${Math.random()*5}s;
    `;
    heroStars.appendChild(s);
  }
}

/* ==============================================================
   ROMANTIC SCREEN — FLOATING HEARTS & STARS
   ============================================================== */
function startFloating() {
  const items = ['❤️', '💕', '💗', '💖', '✨', '⭐', '🌟'];
  if (floatInterval) clearInterval(floatInterval);

  function createFloat() {
    const el = document.createElement('div');
    el.className = 'float-item';
    const item = items[Math.floor(Math.random() * items.length)];
    const isStar = item === '✨' || item === '⭐' || item === '🌟';
    el.textContent = item;
    el.style.cssText = `
      left:${Math.random()*100}%;font-size:${isStar ? 0.7 + Math.random()*0.6 : 1 + Math.random()*0.8}rem;
      animation-duration:${8+Math.random()*12}s;animation-delay:0s;
      --f-opacity:${0.3+Math.random()*0.4};
    `;
    floatingContainer.appendChild(el);
    setTimeout(() => el.remove(), 20000);
  }

  for (let i = 0; i < 6; i++) setTimeout(createFloat, i * 800);
  floatInterval = setInterval(createFloat, 1500);
}

function stopFloating() {
  if (floatInterval) { clearInterval(floatInterval); floatInterval = null; }
}

/* ==============================================================
   ROMANTIC SCREEN — HERO BUTTON → SCROLL TO LETTER
   ============================================================== */
heroBtn.addEventListener('click', () => {
  const letterSection = document.getElementById('letterSection');
  if (letterSection) {
    letterSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    launchConfetti(window.innerWidth / 2, window.innerHeight * 0.3, 40);
  }
});

/* ==============================================================
   ROMANTIC SCREEN — COUNTDOWN
   ============================================================== */
function startCountdown() {
  const countDays = document.getElementById('countDays');
  const countHours = document.getElementById('countHours');
  const countMins = document.getElementById('countMins');
  const countSecs = document.getElementById('countSecs');

  function update() {
    const now = new Date();
    const currentYear = now.getFullYear();
    let nextBirthday = new Date(currentYear, now.getMonth(), now.getDate());

    const targetDate = new Date(2027, 6, 7); // July 7, 2027

    const diff = targetDate - now;
    if (diff <= 0) {
      countDays.textContent = '00'; countHours.textContent = '00';
      countMins.textContent = '00'; countSecs.textContent = '00';
      return;
    }

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    countDays.textContent = String(days).padStart(2, '0');
    countHours.textContent = String(hours).padStart(2, '0');
    countMins.textContent = String(mins).padStart(2, '0');
    countSecs.textContent = String(secs).padStart(2, '0');
  }

  update();
  if (countdownInterval) clearInterval(countdownInterval);
  countdownInterval = setInterval(update, 1000);
}

function stopCountdown() {
  if (countdownInterval) { clearInterval(countdownInterval); countdownInterval = null; }
}

/* ==============================================================
   ROMANTIC SCREEN — SCROLL REVEAL
   ============================================================== */
function initScrollReveal() {
  const sections = document.querySelectorAll('.letter-section, .gallery-section, .countdown-section, .romantic-footer');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.15 });

  sections.forEach(s => {
    s.style.opacity = '0';
    s.style.transform = 'translateY(30px)';
    s.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
    observer.observe(s);
  });
}

/* ==============================================================
   INIT ROMANTIC SCREEN
   ============================================================== */
function initRomanticScreen() {
  createStars();
  startFloating();
  startCountdown();
  initScrollReveal();
}

/* ==============================================================
   RESET (btnReiniciar)
   ============================================================== */
document.getElementById('btnReiniciar').addEventListener('click', () => {
  stopMusic(); stopFloating(); stopCountdown();
  romanticScreen.classList.remove('active');
  cinematicOverlay.classList.add('exit');
  setTimeout(() => {
    cinematicOverlay.classList.remove('exit');
    loginScreen.classList.remove('hidden');
    enteredCode = '';
    updateCodeDisplay();
    envelopeOpened = false;
    envSeal.classList.remove('broken');
    envFlap.classList.remove('open');
    envelopeHint.classList.remove('hidden');
    envelopeScreen.classList.add('active');
  }, 1000);
});

/* ==============================================================
   MUSIC
   ============================================================== */
function startMusic() {
  if (isMusicPlaying) return;
  try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  isMusicPlaying = true;
  playBirthdayTune();
  musicInterval = setInterval(playBirthdayTune, 14000);
}

function stopMusic() {
  isMusicPlaying = false;
  if (musicInterval) { clearInterval(musicInterval); musicInterval = null; }
  if (audioCtx) { audioCtx.close().catch(() => {}); audioCtx = null; }
}

function playBirthdayTune() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime + 0.05;
  const melody = [
    [261.63,0.3],[261.63,0.3],[293.66,0.4],[261.63,0.4],[349.23,0.4],[329.63,0.6],[0,0.15],
    [261.63,0.3],[261.63,0.3],[293.66,0.4],[261.63,0.4],[392.00,0.4],[349.23,0.6],[0,0.15],
    [261.63,0.3],[261.63,0.3],[523.25,0.4],[440.00,0.3],[349.23,0.3],[329.63,0.3],[293.66,0.4],[0,0.15],
    [466.16,0.3],[466.16,0.3],[440.00,0.3],[349.23,0.3],[392.00,0.4],[349.23,0.6]
  ];
  let time = now;
  melody.forEach(([freq, dur]) => {
    if (freq > 0) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(time); osc.stop(time + dur);
    }
    time += dur;
  });
}

/* ==============================================================
   KEYPAD
   ============================================================== */
keypad.addEventListener('click', (e) => {
  const key = e.target.closest('.key');
  if (!key) return;
  const value = key.dataset.value;
  if (value !== undefined) { handleDigit(value); key.style.transform = 'scale(0.92)'; setTimeout(() => { key.style.transform = ''; }, 100); }
});

backspace.addEventListener('click', () => {
  handleBackspace();
  backspace.style.transform = 'scale(0.92)';
  setTimeout(() => { backspace.style.transform = ''; }, 100);
});

document.addEventListener('keydown', (e) => {
  if (envelopeScreen.classList.contains('active') || romanticScreen.classList.contains('active')) return;
  if (/^[0-9]$/.test(e.key)) handleDigit(e.key);
  if (e.key === 'Backspace') handleBackspace();
  if (e.key === 'Enter' && enteredCode.length === 6) validateCode();
});

/* ==============================================================
   INIT
   ============================================================== */
setTimeout(() => launchConfetti(W / 2, H / 3, 50), 600);
console.log(`🎂 Código: ${CORRECT_CODE}`);
console.log(`🎉 ¡Feliz cumpleaños, ${BIRTHDAY_NAME}!`);
