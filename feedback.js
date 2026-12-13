/**
 * Feedback-System: Meldungen, Konfetti/Glitzer-Animation, Schneefall & WebAudio-Melodie
 */

const POSITIVE_MESSAGES = [
  'Super gemacht!',
  'Genau richtig!',
  'Toll!',
  'Das sieht wunderschön aus!',
  'Klasse, weiter so!'
];

const GENTLE_WARN_MESSAGES = [
  'Ups, das passt noch nicht!',
  'Versuch es noch einmal!',
  'Schau noch einmal genau hin!'
];

let feedbackTimer = null;

export function showFeedback(type, customText = null) {
  const banner = document.getElementById('feedback-banner');
  if (!banner) return;

  const list = type === 'success' ? POSITIVE_MESSAGES : GENTLE_WARN_MESSAGES;
  const text = customText || list[Math.floor(Math.random() * list.length)];

  banner.textContent = text;
  banner.className = `feedback-banner ${type} show`;

  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    banner.classList.remove('show');
  }, 1900);
}

/**
 * Dezenter Hintergrund-Schneefall
 */
export function startSnowfall() {
  const canvas = document.getElementById('snow-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const flakes = Array.from({ length: 38 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 1.5 + Math.random() * 3,
    speedY: 0.35 + Math.random() * 0.75,
    drift: Math.random() * Math.PI * 2
  }));

  function loop() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    for (const f of flakes) {
      f.y += f.speedY;
      f.drift += 0.015;
      f.x += Math.sin(f.drift) * 0.35;
      if (f.y > height + 6) {
        f.y = -6;
        f.x = Math.random() * width;
      }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(loop);
  }
  loop();
}

/**
 * Festliche Glitzer- und Konfetti-Animation beim Abschluss
 */
export function launchCelebrationConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const width = (canvas.width = window.innerWidth);
  const height = (canvas.height = window.innerHeight);

  const palette = ['#e63946', '#f4a226', '#ffd166', '#2ec4b6', '#3a86ff', '#ffffff', '#ff8fa3'];
  const particles = Array.from({ length: 130 }, () => ({
    x: Math.random() * width,
    y: -20 - Math.random() * height * 0.4,
    size: 6 + Math.random() * 7,
    color: palette[Math.floor(Math.random() * palette.length)],
    vx: (Math.random() - 0.5) * 3.5,
    vy: 2.2 + Math.random() * 3.6,
    rot: Math.random() * 360,
    vRot: (Math.random() - 0.5) * 9,
    shape: Math.random() > 0.35 ? 'rect' : 'star'
  }));

  let frame = 0;
  const maxFrames = 210;

  function render() {
    frame++;
    ctx.clearRect(0, 0, width, height);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.03;
      p.rot += p.vRot;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;

      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (frame < maxFrames) {
      requestAnimationFrame(render);
    } else {
      ctx.clearRect(0, 0, width, height);
    }
  }
  render();
}

/**
 * Sanfte Weihnachtsmusik-Synthese (startet nur auf aktiven Klick, komplett offline)
 */
class GentleMusicBox {
  constructor() {
    this.ctx = null;
    this.timer = null;
    this.step = 0;
    // "Jingle Bells" Melodie-Frequenzen in Hz
    this.notes = [
      329.63, 329.63, 329.63, 0,
      329.63, 329.63, 329.63, 0,
      329.63, 392.00, 261.63, 293.66, 329.63, 0, 0, 0,
      349.23, 349.23, 349.23, 349.23,
      349.23, 329.63, 329.63, 329.63,
      329.63, 293.66, 293.66, 329.63, 293.66, 0, 392.00, 0
    ];
  }

  toggle() {
    if (this.timer) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  start() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.step = 0;
    this.playTick();
    this.timer = setInterval(() => this.playTick(), 360);
  }

  playTick() {
    if (!this.ctx) return;
    const freq = this.notes[this.step % this.notes.length];
    this.step++;
    if (!freq) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.32);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
  }
}

export const musicBox = new GentleMusicBox();
