// Lightweight DOM effects: floating numbers, spark bursts and screen shake.
// Purely decorative — the engine never depends on anything here.

export function floatNumber(text, colour, xRatio = 0.5, yRatio = 0.42) {
  if (typeof document === 'undefined') return;
  const el = document.createElement('div');
  el.className = 'float-num';
  el.textContent = text;
  el.style.color = colour;
  el.style.left = `${Math.round(window.innerWidth * xRatio)}px`;
  el.style.top = `${Math.round(window.innerHeight * yRatio)}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1250);
}

export function sparkBurst(colour = '#facc15', count = 16, xRatio = 0.5, yRatio = 0.45) {
  if (typeof document === 'undefined') return;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'spark';
    const size = 4 + Math.random() * 6;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.background = colour;
    el.style.left = `${window.innerWidth * xRatio}px`;
    el.style.top = `${window.innerHeight * yRatio}px`;
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const dist = 55 + Math.random() * 110;
    el.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    el.style.setProperty('--dy', `${Math.sin(angle) * dist - 34}px`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 920);
  }
}

const LANE_X = { harbour: 0.36, reef: 0.5, lighthouse: 0.64 };

export function laneFx(laneId, text, colour) {
  floatNumber(text, colour, LANE_X[laneId] || 0.5, 0.4);
  sparkBurst(colour, 14, LANE_X[laneId] || 0.5, 0.44);
}

export function celebrate() {
  sparkBurst('#facc15', 26, 0.5, 0.4);
  setTimeout(() => sparkBurst('#22d3ee', 20, 0.38, 0.5), 180);
  setTimeout(() => sparkBurst('#4ade80', 20, 0.62, 0.5), 340);
}
