// Hóesés három mélységi rétegben + időnként átrepülő Mikulás a szánján.
(() => {
  const canvas = document.getElementById("snow-canvas");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");

  let w = 0;
  let h = 0;
  let flakes = [];

  // z: 0 (távoli, apró, lassú) .. 1 (közeli, nagy, gyors)
  function makeFlake(initial) {
    const z = Math.random();
    return {
      x: Math.random() * w,
      y: initial ? Math.random() * h : -10,
      z,
      r: 0.8 + z * 3.2,
      vy: 0.35 + z * 1.5,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.02,
      swayAmp: 0.3 + z * 0.9,
    };
  }

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const target = Math.min(Math.round((w * h) / 6500), 260);
    while (flakes.length < target) flakes.push(makeFlake(true));
    flakes.length = Math.min(flakes.length, target);
  }
  resize();
  window.addEventListener("resize", resize);

  // Mikulás a szánon
  let santa = null;
  let nextSantaAt = performance.now() + 4000;

  function launchSanta(now) {
    const dir = Math.random() < 0.5 ? 1 : -1;
    santa = {
      dir,
      x: dir === 1 ? -120 : w + 120,
      baseY: h * (0.1 + Math.random() * 0.25),
      speed: 1.6 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
    };
    nextSantaAt = now + 22000 + Math.random() * 18000;
  }

  function drawSanta(dt) {
    santa.x += santa.dir * santa.speed * dt;
    santa.phase += 0.04 * dt;
    const y = santa.baseY + Math.sin(santa.phase) * 14;
    ctx.save();
    ctx.translate(santa.x, y);
    // az emoji alapból balra néz, jobbra haladáshoz tükrözzük
    ctx.scale(santa.dir === 1 ? -1 : 1, 1);
    ctx.font = "44px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.globalAlpha = 0.95;
    ctx.fillText("🦌🦌🛷🎅", 0, 0);
    ctx.restore();
    if ((santa.dir === 1 && santa.x > w + 160) || (santa.dir === -1 && santa.x < -160)) santa = null;
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 16.667, 3);
    last = now;

    ctx.clearRect(0, 0, w, h);

    if (!santa && now >= nextSantaAt) launchSanta(now);
    if (santa) drawSanta(dt);

    ctx.fillStyle = "#fff";
    const wind = Math.sin(now / 4000) * 0.4;
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.sway += f.swaySpeed * dt;
      f.x += (Math.sin(f.sway) * f.swayAmp + wind * (0.4 + f.z)) * dt;
      f.y += f.vy * dt;
      if (f.y > h + 10) {
        flakes[i] = makeFlake(false);
        continue;
      }
      if (f.x < -10) f.x = w + 10;
      else if (f.x > w + 10) f.x = -10;
      ctx.globalAlpha = 0.45 + f.z * 0.5;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
