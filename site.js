/* Small interactions only: category filtering, mobile navigation, copy email. */
(() => {
  'use strict';
  const mobileMenu = document.querySelector('[data-menu-toggle]');
  const mobileNav = document.getElementById('mobile-navigation');
  if (mobileMenu && mobileNav) {
    const setOpen = (open) => {
      mobileMenu.setAttribute('aria-expanded', String(open));
      mobileNav.hidden = !open;
      mobileMenu.textContent = open ? 'Close' : 'Menu';
    };
    setOpen(false);
    mobileMenu.addEventListener('click', () => setOpen(mobileMenu.getAttribute('aria-expanded') !== 'true'));
    mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileNav.hidden) {
        setOpen(false);
        mobileMenu.focus();
      }
    });
  }

  document.querySelectorAll('[data-filter-controls]').forEach(bar => {
    const target = document.getElementById(bar.getAttribute('data-filter-controls'));
    if (!target) return;
    const cards = Array.from(target.querySelectorAll('[data-category]'));
    const buttons = Array.from(bar.querySelectorAll('button[data-filter]'));
    const status = bar.querySelector('[data-filter-status]');
    const apply = (filter) => {
      let count = 0;
      cards.forEach(card => {
        const categories = (card.getAttribute('data-category') || '').split(/\s+/);
        const show = filter === 'all' || categories.includes(filter);
        card.hidden = !show;
        if (show) count += 1;
      });
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
      if (status) status.textContent = count + (count === 1 ? ' item' : ' items');
    };
    buttons.forEach(button => button.addEventListener('click', () => apply(button.dataset.filter)));
    apply((buttons.find(b => b.getAttribute('aria-pressed') === 'true') || buttons[0])?.dataset.filter || 'all');
  });

  const feedback = document.querySelector('[data-copy-feedback]');
  let hideFeedback;
  async function copyText(text) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const field = document.createElement('textarea');
    field.value = text;
    field.style.position = 'fixed';
    field.style.left = '-9999px';
    document.body.append(field);
    field.select();
    const ok = document.execCommand('copy');
    field.remove();
    if (!ok) throw new Error('Copy not available');
  }
  document.querySelectorAll('[data-copy-email]').forEach(button => {
    button.addEventListener('click', async () => {
      const email = button.getAttribute('data-copy-email');
      try {
        await copyText(email);
        if (feedback) {
          feedback.textContent = 'Email copied';
          feedback.hidden = false;
          clearTimeout(hideFeedback);
          hideFeedback = setTimeout(() => { feedback.hidden = true; }, 2300);
        }
      } catch (_) {
        if (feedback) {
          feedback.textContent = 'Copy failed. Email: ' + email;
          feedback.hidden = false;
        }
      }
    });
  });
})();