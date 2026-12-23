// Animated bio/network hero background (no dependencies):
// a drifting node-graph (graph representation learning), a scrolling
// DNA double helix (AI for biology), and glowing "cell" pulses —
// layered behind the homepage header.
(function () {
  "use strict";

  function initNetworkCanvas(canvas) {
    const ctx = canvas.getContext("2d");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let nodes = [];
    let colors = ["#39ff9e", "#22d3ee", "#c084fc"];
    let rafId = null;
    let t = 0;
    let helixOffset = 0;

    function readColors() {
      const style = getComputedStyle(document.documentElement);
      const c1 = style.getPropertyValue("--global-node-color-1").trim();
      const c2 = style.getPropertyValue("--global-node-color-2").trim();
      const c3 = style.getPropertyValue("--global-node-color-3").trim();
      colors = [c1 || colors[0], c2 || colors[1], c3 || colors[2]];
    }

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = Math.max(rect.height, 260);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const density = width < 576 ? 13000 : 8500;
      const count = Math.max(18, Math.min(70, Math.round((width * height) / density)));
      nodes = new Array(count).fill(0).map(() => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.8 + 1.3,
        phase: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
      }));
    }

    // Slowly scrolling DNA double helix along the bottom edge.
    function drawHelix() {
      const amplitude = Math.min(26, height * 0.18);
      const baseline = height - amplitude - 6;
      const wavelength = 70;
      const rungGap = 16;

      ctx.lineWidth = 1.4;
      for (let x = -wavelength; x < width + wavelength; x += 3) {
        const phase = (x + helixOffset) / wavelength;
        const y1 = baseline + amplitude * Math.sin(phase);
        const y2 = baseline - amplitude * Math.sin(phase);

        if (Math.round(x + helixOffset) % rungGap < 3) {
          ctx.globalAlpha = 0.25;
          ctx.strokeStyle = colors[2];
          ctx.beginPath();
          ctx.moveTo(x, y1);
          ctx.lineTo(x, y2);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = colors[0];
      ctx.beginPath();
      for (let x = -wavelength; x < width + wavelength; x += 3) {
        const phase = (x + helixOffset) / wavelength;
        const y = baseline + amplitude * Math.sin(phase);
        x === -wavelength ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.strokeStyle = colors[1];
      ctx.beginPath();
      for (let x = -wavelength; x < width + wavelength; x += 3) {
        const phase = (x + helixOffset) / wavelength;
        const y = baseline - amplitude * Math.sin(phase);
        x === -wavelength ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    function step() {
      ctx.clearRect(0, 0, width, height);
      const linkDist = width < 576 ? 95 : 140;
      t += 0.016;
      helixOffset += 0.35;

      ctx.globalAlpha = 1;
      drawHelix();

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
        n.x = Math.max(0, Math.min(width, n.x));
        n.y = Math.max(0, Math.min(height, n.y));

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < linkDist) {
            ctx.globalAlpha = (1 - dist / linkDist) * 0.8;
            ctx.strokeStyle = n.color;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }
      }

      // Glowing, gently pulsing "cell" nodes.
      for (const n of nodes) {
        const pulse = 1 + 0.35 * Math.sin(t * 1.6 + n.phase);
        ctx.globalAlpha = 0.95;
        ctx.shadowBlur = 8;
        ctx.shadowColor = n.color;
        ctx.fillStyle = n.color;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * pulse, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      rafId = requestAnimationFrame(step);
    }

    function drawStaticFrame() {
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = 1;
      drawHelix();
      for (const n of nodes) {
        ctx.beginPath();
        ctx.fillStyle = n.color;
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function start() {
      readColors();
      resize();
      if (rafId) cancelAnimationFrame(rafId);
      if (prefersReducedMotion) {
        drawStaticFrame();
      } else {
        step();
      }
    }

    start();

    window.addEventListener("resize", () => {
      resize();
    });

    const themeObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.attributeName === "data-theme") {
          readColors();
        }
      }
    });
    themeObserver.observe(document.documentElement, { attributes: true });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("canvas.network-canvas").forEach(initNetworkCanvas);
  });
})();
