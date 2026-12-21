(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#nav');
  const isMobile = matchMedia('(max-width: 760px)');
  const closeMenu = () => {
    if (isMobile.matches) {
      nav.classList.add('mobile-closed');
      nav.classList.remove('mobile-open');
      menuButton.setAttribute('aria-expanded', 'false');
    }
  };
  const syncMenu = () => {
    menuButton.hidden = !isMobile.matches;
    nav.classList.remove('mobile-open', 'mobile-closed');
    menuButton.setAttribute('aria-expanded', 'false');
    closeMenu();
  };
  syncMenu();
  isMobile.addEventListener('change', syncMenu);
  menuButton.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    if (expanded) closeMenu();
    else {
      menuButton.setAttribute('aria-expanded', 'true');
      nav.classList.add('mobile-open');
      nav.classList.remove('mobile-closed');
    }
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      closeMenu(); menuButton.focus();
    }
  });

  const bar = document.querySelector('.filter-bar');
  const buttons = [...bar.querySelectorAll('[data-filter]')];
  const grid = document.querySelector('.project-grid');
  const projects = [...grid.querySelectorAll('[data-category]')];
  const status = bar.querySelector('.filter-status');
  bar.hidden = false;
  grid.dataset.filter = 'all';
  const filter = key => {
    let count = 0;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === key)));
    projects.forEach(card => {
      card.hidden = key !== 'all' && !card.dataset.category.split(' ').includes(key);
      if (!card.hidden) count++;
    });
    grid.classList.toggle('filter-active', key !== 'all');
    grid.dataset.filter = key;
    status.textContent = count + (count === 1 ? ' project' : ' projects');
  };
  buttons.forEach(b => b.addEventListener('click', () => filter(b.dataset.filter)));
  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (projects.some(p => p.id === id && p.hidden)) {
      filter('all');
      document.getElementById(id).scrollIntoView();
    }
  });
  document.querySelector('#year').textContent = new Date().getFullYear();
})();
