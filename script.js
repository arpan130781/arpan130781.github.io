'use strict';
const filterButtons = document.querySelectorAll('[data-filter]');
const cards = document.querySelectorAll('[data-category]');
filterButtons.forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.filter;
  filterButtons.forEach(item => { const active = item === button; item.classList.toggle('active', active); item.setAttribute('aria-pressed', String(active)); });
  let count = 0;
  cards.forEach(card => { const visible = category === 'all' || card.dataset.category.split(' ').includes(category); card.hidden = !visible; if (visible) count++; });
  document.getElementById('filter-status').textContent = `Showing ${count} projects`;
}));
document.getElementById('year').textContent = new Date().getFullYear();
document.getElementById('copy-email').addEventListener('click', async () => {
  const status = document.getElementById('copy-status');
  try { await navigator.clipboard.writeText('arpankailashgupta@gmail.com'); status.textContent = 'Email copied'; }
  catch { status.textContent = 'Select the email above to copy it.'; }
});
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const slider = document.getElementById('frequency');
const pauseButton = document.getElementById('pause');
const waves = ['wave-a', 'wave-b', 'wave-c'].map(id => document.getElementById(id));
let paused = reducedMotion.matches;
let phase = 0, previousTime = 0, frame = null;
function draw() {
  waves.forEach((wave, index) => {
    let path = '';
    for (let x = 0; x <= 600; x += 3) {
      const y = 160 - Math.sin(x / 600 * Math.PI * 4 * Number(slider.value) + phase + index * Math.PI * 2 / 3) * 83;
      path += `${x === 0 ? 'M' : 'L'}${x},${y.toFixed(2)} `;
    }
    wave.setAttribute('d', path);
  });
}
function animate(time) {
  phase += previousTime ? Math.min(time - previousTime, 60) * 0.00032 : 0;
  previousTime = time; draw(); frame = requestAnimationFrame(animate);
}
function syncMotion() {
  cancelAnimationFrame(frame); previousTime = 0;
  pauseButton.textContent = paused ? 'Play motion' : 'Pause motion';
  pauseButton.setAttribute('aria-pressed', String(paused));
  if (!paused && !document.hidden) frame = requestAnimationFrame(animate);
}
slider.addEventListener('input', () => { document.getElementById('freq-label').textContent = `${Number(slider.value).toFixed(1)}×`; draw(); });
pauseButton.addEventListener('click', () => { paused = !paused; syncMotion(); });
reducedMotion.addEventListener('change', event => { paused = event.matches; syncMotion(); });
document.addEventListener('visibilitychange', syncMotion);
draw(); syncMotion();
