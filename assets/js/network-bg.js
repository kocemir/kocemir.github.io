// Lightweight animated node-graph background (no dependencies).
// Draws slowly drifting nodes connected by edges when close together —
// a nod to graph representation learning / bio-network aesthetics.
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
      height = Math.max(rect.height, 240);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const density = width < 576 ? 16000 : 11000;
      const count = Math.max(14, Math.min(55, Math.round((width * height) / density)));
      nodes = new Array(count).fill(0).map(() => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.6 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
      }));
    }

    function step() {
      ctx.clearRect(0, 0, width, height);
      const linkDist = width < 576 ? 90 : 130;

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
            ctx.globalAlpha = 1 - dist / linkDist;
            ctx.strokeStyle = n.color;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
      for (const n of nodes) {
        ctx.beginPath();
        ctx.fillStyle = n.color;
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(step);
    }

    function drawStaticFrame() {
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = 1;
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
