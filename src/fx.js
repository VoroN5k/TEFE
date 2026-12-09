// Decorative effects: the starry sky and the sparkle burst on reveal.
// Math.random is fine here: nothing in this file affects which cards are drawn.

const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
export const reducedMotion = () => motionQuery.matches;

export function startSky(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, stars = [], shooting = null, nextShot = 0, raf = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(380, Math.round((w * h) / 4200));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() ** 2.5 * 1.6 + 0.25,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 1.4,
      gold: Math.random() < 0.18,
    }));
    if (reducedMotion()) draw(0);
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const time = t / 1000;
    for (const s of stars) {
      const tw = reducedMotion() ? 0.8 : 0.55 + 0.45 * Math.sin(time * s.speed + s.phase);
      ctx.globalAlpha = Math.max(0.08, tw);
      ctx.fillStyle = s.gold ? '#f1d89a' : '#e8e6ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      if (s.r > 1.25) {
        // a soft cross-shaped glint on the brightest stars
        ctx.globalAlpha = tw * 0.35;
        ctx.fillRect(s.x - s.r * 4, s.y - 0.4, s.r * 8, 0.8);
        ctx.fillRect(s.x - 0.4, s.y - s.r * 4, 0.8, s.r * 8);
      }
    }
    if (!reducedMotion()) drawShootingStar(t);
    ctx.globalAlpha = 1;
  }

  function drawShootingStar(t) {
    if (!shooting && t > nextShot) {
      shooting = {
        x: Math.random() * w * 0.8 + w * 0.2,
        y: Math.random() * h * 0.4,
        len: 120 + Math.random() * 120,
        start: t,
        dur: 900 + Math.random() * 500,
      };
      nextShot = t + 5000 + Math.random() * 9000;
    }
    if (!shooting) return;
    const p = (t - shooting.start) / shooting.dur;
    if (p >= 1) { shooting = null; return; }
    const dist = p * 420;
    const hx = shooting.x - dist, hy = shooting.y + dist * 0.45;
    const tx = hx + shooting.len, ty = hy - shooting.len * 0.45;
    const grad = ctx.createLinearGradient(hx, hy, tx, ty);
    grad.addColorStop(0, 'rgba(255,245,220,0.95)');
    grad.addColorStop(1, 'rgba(255,245,220,0)');
    ctx.globalAlpha = Math.sin(p * Math.PI);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(tx, ty);
    ctx.stroke();
  }

  function loop(t) {
    draw(t);
    raf = requestAnimationFrame(loop);
  }

  function start() {
    cancelAnimationFrame(raf);
    if (reducedMotion() || document.hidden) draw(0);
    else raf = requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', start);
  motionQuery.addEventListener?.('change', start);
  resize();
  nextShot = performance.now() + 2500;
  start();
}

/** A burst of golden sparks and a ring of light at a viewport point. */
export function sparkleBurst(x, y) {
  if (reducedMotion()) return;
  const layer = document.createElement('div');
  layer.className = 'spark-layer';
  layer.style.left = `${x}px`;
  layer.style.top = `${y}px`;
  document.body.append(layer);

  const ring = document.createElement('span');
  ring.className = 'spark-ring';
  layer.append(ring);
  ring.animate(
    [{ transform: 'translate(-50%,-50%) scale(0.2)', opacity: 0.9 }, { transform: 'translate(-50%,-50%) scale(2.6)', opacity: 0 }],
    { duration: 800, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' },
  );

  const anims = [];
  for (let i = 0; i < 26; i++) {
    const spark = document.createElement('span');
    spark.className = 'spark';
    const size = 2 + Math.random() * 4;
    spark.style.width = spark.style.height = `${size}px`;
    if (Math.random() < 0.3) spark.style.background = '#fffaf0';
    layer.append(spark);
    const angle = Math.random() * Math.PI * 2;
    const dist = 50 + Math.random() * 90;
    const dx = Math.cos(angle) * dist, dy = Math.sin(angle) * dist - 20;
    anims.push(spark.animate(
      [
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.2)`, opacity: 0 },
      ],
      { duration: 700 + Math.random() * 600, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' },
    ).finished);
  }
  Promise.all(anims).finally(() => layer.remove());
}
