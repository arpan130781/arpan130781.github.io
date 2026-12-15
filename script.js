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
