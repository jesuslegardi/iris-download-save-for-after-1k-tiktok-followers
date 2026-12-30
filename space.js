// The same 135 positions, diameters and pulse offsets as the Iris night sky.
(() => {
  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d', {alpha: false});
  if (!ctx) return;

  const u64 = n => BigInt.asUintN(64, n);
  function fraction(value) {
    let v = u64(value);
    v = u64((v ^ (v >> 33n)) * 0xff51afd7ed558ccdn);
    v = u64((v ^ (v >> 33n)) * 0xc4ceb9fe1a85ec53n);
    v ^= v >> 33n;
    v ^= u64(v << 13n);
    v ^= v >> 7n;
    v ^= u64(v << 17n);
    return Number(BigInt.asUintN(63, v)) / 2 ** 63;
  }
  const stars = Array.from({length: 135}, (_, i) => {
    const seed = 0xdeadbeef42424242n + BigInt(i * 12345);
    return {
      x: fraction(seed + 0xa1b2c3d4e5f60001n),
      y: fraction(seed + 0x1234567890abcdefn),
      size: 1 + 2 * fraction(seed + 0xfedcba0987654321n),
      phase: fraction(seed + 0x0f1e2d3c4b5a6978n) * Math.PI * 2
    };
  });

  // Reuse a single radial gradient in each bright star's local coordinates.
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  glow.addColorStop(0, 'rgba(255,255,255,.4)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  let width, height;
  function paint() {
    const time = (Date.now() - Date.UTC(2001, 0, 1)) / 1000;
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = 'white';
    for (const star of stars) {
      const x = star.x * width;
      const y = star.y * height;
      const pulse = Math.sin(2 * time + star.phase);
      if (pulse > 0) {
        const radius = star.size * (1 + pulse);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(radius, radius);
        ctx.globalAlpha = pulse;
        ctx.fillStyle = glow;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
      }
      ctx.globalAlpha = (1 + pulse) / 2;
      ctx.beginPath();
      ctx.arc(x, y, star.size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    canvas.width = Math.round(width * devicePixelRatio);
    canvas.height = Math.round(height * devicePixelRatio);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    paint();
  }
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  function updateMotion() {
    clearInterval(timer);
    if (!document.hidden && !reducedMotion.matches) timer = setInterval(paint, 50);
  }
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', updateMotion);
  reducedMotion.addEventListener('change', updateMotion);
  resize();
  updateMotion();
})();
