'use strict';

const byId = id => document.getElementById(id);
const filterButtons = document.querySelectorAll('[data-filter]');
const cards = document.querySelectorAll('[data-category]');
const expand = byId('show-projects');
let expanded = new URLSearchParams(location.search).get('projects') === 'all';

function showProjects(category = 'all') {
  let count = 0;
  cards.forEach((card, index) => {
    const match = category === 'all' || card.dataset.category.split(' ').includes(category);
    card.hidden = !match || (!expanded && index >= 3);
    if (!card.hidden) count++;
  });
  filterButtons.forEach(button => {
    const active = category === button.dataset.filter;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  byId('filter-status').textContent = 'Showing ' + count + ' projects';
  byId('project-heading').textContent = expanded ? 'Projects' : 'Selected projects';
  expand.setAttribute('aria-expanded', String(expanded));
  expand.querySelector('span').textContent = expanded ? 'Show selected' : 'View all (' + cards.length + ')';
  byId('project-filters').hidden = !expanded;
  document.querySelector('.work-footer').hidden = !expanded;
}
expand.hidden = false;
expand.onclick = () => {
  expanded = !expanded;
  const url = new URL(location.href);
  if (expanded) url.searchParams.set('projects', 'all');
  else url.searchParams.delete('projects');
  if (url.protocol !== 'file:') history.replaceState(null, '', url);
  showProjects();
};
filterButtons.forEach(b => b.onclick = () => showProjects(b.dataset.filter));
showProjects();

// The full guides are ordinary links. A quick demo opens without losing the list position.
document.querySelectorAll('[data-demo]').forEach(button => {
  const panel = byId(button.dataset.demo);
  const lab = panel.querySelector('.lab');
  if (!lab.querySelector('form')) return;
  button.hidden = false;
  button.onclick = () => {
    document.dispatchEvent(new Event('arcade-open'));
    panel.showModal();
    panel.scrollTop = 0;
  };
  panel.querySelector('.demo-heading button').onclick = () => panel.close();
  panel.onclose = () => lab.stop?.();
});

const panels = document.querySelectorAll('[data-panel]');
const activities = document.querySelectorAll('.panels button');
function chooseActivity(id) {
  document.dispatchEvent(new Event('arcade-open'));
  panels.forEach(panel => panel.hidden = panel.id !== id);
  activities.forEach(button => {
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-controls') === id));
  });
}
activities.forEach(button => button.onclick = () => {
  chooseActivity(button.getAttribute('aria-controls'));
  if (['#music','#puzzles','#map','#arcade-games'].includes(location.hash)) {
    history.replaceState(null, '', '#games');
  }
});
function followActivityLink() {
  const id = location.hash.slice(1);
  if (!byId(id)?.hasAttribute('data-panel')) return;
  chooseActivity(id);
  byId('games').scrollIntoView();
}
addEventListener('hashchange', followActivityLink);
document.querySelector('.pin[href="#music"]').onclick = e => {
  e.preventDefault();
  chooseActivity('music');
  byId('games').scrollIntoView();
  byId('phrase').focus({preventScroll:true});
};
followActivityLink();

byId('year').textContent = new Date().getFullYear();
byId('copy-email').onclick = async () => {
  const status = byId('copy-status');
  try {
    await navigator.clipboard.writeText(document.querySelector('.email').href.slice(7));
    status.textContent = 'Email copied';
  } catch {
    status.textContent = 'Select the email above to copy it.';
  }
};
