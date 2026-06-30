const rotatingText = document.querySelector("#rotating-text");
const phrases = [
  "parallel Python pipelines for financial workloads",
  "Snowflake queries that keep reporting latency low",
  "pandas reconciliation checks over millions of records",
  "pytest suites that catch data drift before release",
  "AWS services that make delivery repeatable",
];

let phraseIndex = 0;

function cyclePhrase() {
  if (!rotatingText) {
    return;
  }

  phraseIndex = (phraseIndex + 1) % phrases.length;
  rotatingText.animate(
    [
      { opacity: 1, transform: "translateY(0)" },
      { opacity: 0, transform: "translateY(-8px)" },
    ],
    { duration: 220, easing: "ease-in", fill: "forwards" },
  ).onfinish = () => {
    rotatingText.textContent = phrases[phraseIndex];
    rotatingText.animate(
      [
        { opacity: 0, transform: "translateY(8px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 280, easing: "ease-out", fill: "forwards" },
    );
  };
}

setInterval(cyclePhrase, 2600);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 },
);

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

const metricObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      const valueElement = entry.target.querySelector("[data-count]");
      if (!valueElement) {
        return;
      }

      const target = Number(valueElement.dataset.count || "0");
      const duration = 1100;
      const start = performance.now();

      function update(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        valueElement.textContent = String(Math.round(target * eased));
        if (progress < 1) {
          requestAnimationFrame(update);
        }
      }

      requestAnimationFrame(update);
      metricObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.45 },
);

document.querySelectorAll(".metric").forEach((metric) => {
  metricObserver.observe(metric);
});

const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");

    projectCards.forEach((card) => {
      const matches = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("hidden", !matches);
    });
  });
});

const tiltCards = document.querySelectorAll("[data-tilt]");

tiltCards.forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg)";
  });
});

const canvas = document.querySelector("#data-canvas");
const context = canvas ? canvas.getContext("2d") : null;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const nodes = [];
let animationFrame = 0;

function resizeCanvas() {
  if (!canvas || !context) {
    return;
  }

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * pixelRatio);
  canvas.height = Math.floor(window.innerHeight * pixelRatio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function seedNodes() {
  nodes.length = 0;
  const count = Math.min(82, Math.max(38, Math.round(window.innerWidth / 21)));

  for (let index = 0; index < count; index += 1) {
    nodes.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      pulse: Math.random() * Math.PI * 2,
      color: Math.random() > 0.56 ? "73, 214, 255" : "109, 244, 162",
    });
  }
}

function drawGridTrace() {
  if (!canvas || !context) {
    return;
  }

  context.clearRect(0, 0, window.innerWidth, window.innerHeight);

  nodes.forEach((node, index) => {
    node.x += node.vx;
    node.y += node.vy;
    node.pulse += 0.026;

    if (node.x < -20) node.x = window.innerWidth + 20;
    if (node.x > window.innerWidth + 20) node.x = -20;
    if (node.y < -20) node.y = window.innerHeight + 20;
    if (node.y > window.innerHeight + 20) node.y = -20;

    for (let otherIndex = index + 1; otherIndex < nodes.length; otherIndex += 1) {
      const other = nodes[otherIndex];
      const dx = node.x - other.x;
      const dy = node.y - other.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 142) {
        const opacity = (1 - distance / 142) * 0.16;
        context.strokeStyle = `rgba(255, 209, 102, ${opacity})`;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(node.x, node.y);
        context.lineTo(other.x, other.y);
        context.stroke();
      }
    }

    const radius = 1.35 + Math.sin(node.pulse) * 0.55;
    context.fillStyle = `rgba(${node.color}, 0.52)`;
    context.beginPath();
    context.arc(node.x, node.y, radius, 0, Math.PI * 2);
    context.fill();
  });

  const baseY = window.innerHeight * 0.72;
  context.strokeStyle = "rgba(73, 214, 255, 0.13)";
  context.lineWidth = 1;
  for (let line = 0; line < 7; line += 1) {
    const y = baseY + line * 18;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(window.innerWidth, y + Math.sin(Date.now() / 1200 + line) * 4);
    context.stroke();
  }

  if (!prefersReducedMotion) {
    animationFrame = requestAnimationFrame(drawGridTrace);
  }
}

if (canvas && context) {
  resizeCanvas();
  seedNodes();
  drawGridTrace();
  window.addEventListener("resize", () => {
    cancelAnimationFrame(animationFrame);
    resizeCanvas();
    seedNodes();
    drawGridTrace();
  });
}
