/* ==========================================
   NEURAL NETWORK BG ANIMATION (neural-network.js)
   ========================================== */

export function initNeuralNetwork() {
  const canvas = document.getElementById('neural-net-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animationId = null;
  let width = 0;
  let height = 0;

  // Nodes array
  const nodes = [];
  const totalNodes = 8;
  const connectionDistance = 250;

  // Mouse coords
  const mouse = { x: null, y: null, radius: 150 };

  // Setup node objects
  function createNodes() {
    nodes.length = 0;
    for (let i = 0; i < totalNodes; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        radius: Math.random() * 4 + 4, // 4px to 8px
        glow: Math.random() > 0.4, // Some nodes glow in indigo
        glowIntensity: 0
      });
    }
  }

  // Adjust canvas bounds
  function resize() {
    const parent = canvas.parentElement;
    width = parent.clientWidth;
    height = parent.clientHeight;
    canvas.width = width;
    canvas.height = height;
    createNodes();
  }

  // Draw loop
  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Update & draw nodes
    nodes.forEach(node => {
      // Move
      node.x += node.vx;
      node.y += node.vy;

      // Bounce boundaries
      if (node.x < 0 || node.x > width) node.vx *= -1;
      if (node.y < 0 || node.y > height) node.vy *= -1;

      // Mouse magnetism pull
      if (mouse.x !== null) {
        const dx = mouse.x - node.x;
        const dy = mouse.y - node.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          node.x -= (dx / dist) * force * 0.6;
          node.y -= (dy / dist) * force * 0.6;
        }
      }

      // Draw Connection lines
      nodes.forEach(other => {
        if (node === other) return;
        const dx = other.x - node.x;
        const dy = other.y - node.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < connectionDistance) {
          const alpha = (1 - dist / connectionDistance) * 0.15;
          ctx.strokeStyle = `rgba(45, 91, 227, ${alpha})`;
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(other.x, other.y);
          ctx.stroke();
        }
      });

      // Draw Node shadow glow
      if (node.glow) {
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#2D5BE3';
      } else {
        ctx.shadowBlur = 0;
      }

      // Draw node circle shape
      ctx.fillStyle = node.glow ? 'rgba(45, 91, 227, 0.6)' : 'rgba(148, 163, 184, 0.25)';
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.shadowBlur = 0; // Reset shadow
    animationId = requestAnimationFrame(draw);
  }

  // Setup listeners
  window.addEventListener('resize', resize);
  
  canvas.parentElement.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  canvas.parentElement.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Manage animation lifecycle on screen changes
  document.addEventListener('screenEnter', (e) => {
    if (e.detail.screen === 'landing') {
      resize();
      if (!animationId) draw();
    } else {
      if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
    }
  });

  // Initial trigger
  resize();
  draw();
}
