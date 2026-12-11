(function () {
  'use strict';
  const key = 'arpan-portfolio-theme';
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  let saved = null;
  try { saved = localStorage.getItem(key); } catch (_) { /* Storage is optional. */ }
  let explicit = saved === 'dark' || saved === 'light';
  let theme = explicit ? saved : (preference.matches ? 'dark' : 'light');
  function apply() {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#171e1a' : '#f4f3ed';
    document.querySelectorAll('.theme-toggle').forEach(button => {
      button.textContent = theme === 'dark' ? 'Light theme' : 'Dark theme';
      button.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
      button.setAttribute('aria-pressed', String(theme === 'dark'));
    });
  }
  apply();
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.querySelectorAll('.theme-toggle').forEach(button => button.addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      explicit = true;
      try { localStorage.setItem(key, theme); } catch (_) { /* Keep the current-page choice. */ }
      apply();
    }));
  });
  preference.addEventListener('change', event => {
    if (!explicit) { theme = event.matches ? 'dark' : 'light'; apply(); }
  });
  window.addEventListener('storage', event => {
    if (event.key !== key) return;
    explicit = event.newValue === 'dark' || event.newValue === 'light';
    theme = explicit ? event.newValue : (preference.matches ? 'dark' : 'light');
    apply();
  });
})();
