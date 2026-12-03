// Self-contained HTML document powering the GenerativeTree iframe.
// The wrapper in ../generative-tree.tsx patches this source with exact-text
// anchors (growth speed, hold duration, particle count, padding, paused/speed
// controls, and a size-aware start guard) — keep those anchor strings intact.
export const generativeTreeSource = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; }
  canvas { display: block; width: 100%; height: 100%; background: #0a0a0a; }
</style>
</head>
<body>
<canvas id="scene"></canvas>
<script>
(function () {
  var canvas = document.getElementById('scene');
  var ctx = canvas.getContext('2d');
  var DPR = Math.min(2, window.devicePixelRatio || 1);
  var W = 0;
  var H = 0;
  const _pad = parseFloat(new URLSearchParams(location.search).get('p')) || 1;

  var branches = [];
  var particles = [];
  var stage = 'growing';
  var holdTimer = 0;
  var fadeTimer = 0;
  var waitTimer = 0;
  var shake = 0;
  var windTime = 0;

  let GROWTH_SPEED_BASE = 0.006;
  var MAX_DEPTH = 9;
  const HOLD_DURATION = 400;
  var FADE_DURATION = 110;
  var WAIT_DURATION = 70;
  const PARTICLE_COUNT = 50;
  var LEAF_HUES = [42, 24, 35, 52];

  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp01(v) { return Math.min(1, Math.max(0, v)); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(W * DPR));
    canvas.height = Math.max(1, Math.round(H * DPR));
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', resize);

  function spawnBranch(x, y, angle, len, width, depth) {
    var b = {
      x: x, y: y, angle: angle, len: len, width: width, depth: depth,
      growthProgress: 0,
      growthSpeed: GROWTH_SPEED_BASE * rand(0.75, 1.35),
      spawned: false,
      swayPhase: rand(0, Math.PI * 2),
      hue: LEAF_HUES[Math.floor(Math.random() * LEAF_HUES.length)],
      cx: x, cy: y
    };
    branches.push(b);
    return b;
  }

  function spawnChildren(b) {
    if (b.spawned) return;
    b.spawned = true;
    if (b.depth >= MAX_DEPTH || b.len < 4) return;
    var n = Math.random() < 0.28 ? 3 : 2;
    for (var i = 0; i < n; i++) {
      var offset = n === 3
        ? (i - 1) * rand(0.35, 0.65)
        : (i === 0 ? rand(0.18, 0.5) : -rand(0.18, 0.5));
      spawnBranch(
        b.cx, b.cy,
        b.angle + offset + rand(-0.08, 0.08),
        b.len * rand(0.62, 0.78),
        Math.max(0.4, b.width * 0.6),
        b.depth + 1
      );
    }
  }

  function createTree() {
    branches = [];
    particles = [];
    stage = 'growing';
    holdTimer = 0;
    fadeTimer = 0;
    waitTimer = 0;
    var unit = Math.min(W, H) * 0.5 / _pad;
    var baseY = H * 0.8;
    spawnBranch(W / 2 + rand(-4, 4), baseY, -Math.PI / 2, unit * 0.3, unit * 0.035, 0);
    var count = PARTICLE_COUNT * 2;
    for (var i = 0; i < count; i++) {
      particles.push({
        x: rand(W * 0.08, W * 0.92),
        y: rand(H * 0.12, H * 0.98),
        r: rand(0.7, 2.2),
        vy: -rand(0.08, 0.3),
        phase: rand(0, Math.PI * 2),
        hue: LEAF_HUES[Math.floor(Math.random() * LEAF_HUES.length)]
      });
    }
  }

  function drawBranch(b, alpha) {
    var t = easeOut(clamp01(b.growthProgress));
    var sway = Math.sin(windTime * 1.2 + b.swayPhase + b.depth * 0.7) * 0.016 * b.depth;
    var ang = b.angle + sway + shake * 0.02 * b.depth;
    var ex = b.x + Math.cos(ang) * b.len * t;
    var ey = b.y + Math.sin(ang) * b.len * t;
    b.cx = ex; b.cy = ey;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'hsl(32, 40%, ' + (16 + b.depth * 1.6) + '%)';
    ctx.lineWidth = Math.max(0.5, b.width);
    ctx.lineCap = 'round';
    ctx.beginPath();
    var bend = Math.sin(b.swayPhase) * 3;
    ctx.quadraticCurveTo((b.x + ex) / 2 + bend, (b.y + ey) / 2, ex, ey);
    ctx.stroke();
    if (t > 0.88 && (b.depth >= MAX_DEPTH - 1 || (b.spawned && b.depth >= MAX_DEPTH - 2))) {
      var pulse = 0.5 + 0.5 * Math.sin(windTime * 2 + b.swayPhase);
      ctx.globalAlpha = alpha * clamp01((t - 0.88) * 8) * 0.8;
      ctx.fillStyle = 'hsl(' + b.hue + ', 68%, ' + (36 + pulse * 16) + '%)';
      ctx.beginPath();
      ctx.arc(ex + bend * 2, ey + Math.cos(b.swayPhase) * 2.4, 1.6 + pulse * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawParticles(alpha) {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.y += p.vy;
      p.x += Math.sin(windTime * 0.9 + p.phase) * 0.22;
      if (p.y < H * 0.08) { p.y = H * 0.98; p.x = rand(W * 0.08, W * 0.92); }
      var tw = 0.5 + 0.5 * Math.sin(windTime * 1.6 + p.phase);
      ctx.globalAlpha = alpha * (0.12 + tw * 0.4);
      ctx.fillStyle = 'hsl(' + p.hue + ', 60%, 55%)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function frame(time) {
    // Decay shake
    shake *= 0.9;
    windTime += 0.016;

    if (stage === 'growing') {
      var complete = true;
      for (var i = 0; i < branches.length; i++) {
        if (branches[i].growthProgress < 1) { complete = false; break; }
      }
      if (complete) { stage = 'holding'; }
    } else if (stage === 'holding') {
      holdTimer++;
      if (holdTimer >= HOLD_DURATION) { stage = 'fading'; }
    } else if (stage === 'fading') {
      fadeTimer++;
      if (fadeTimer >= FADE_DURATION) { stage = 'waiting'; }
    } else {
      waitTimer++;
      if (waitTimer >= WAIT_DURATION) { createTree(); }
    }

    for (var j = 0; j < branches.length; j++) {
      var b = branches[j];
      b.growthProgress = Math.min(1, b.growthProgress + b.growthSpeed);
      if (b.growthProgress >= 1) spawnChildren(b);
    }

    if (Math.random() < 0.02) shake = rand(-1.2, 1.2);

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, W, H);

    var treeAlpha = stage === 'fading' ? Math.max(0, 1 - fadeTimer / FADE_DURATION) : 1;
    for (var k = 0; k < branches.length; k++) drawBranch(branches[k], treeAlpha);
    drawParticles(1);

    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  createTree();
  requestAnimationFrame(frame);
})();
</script>
</body>
</html>`;
