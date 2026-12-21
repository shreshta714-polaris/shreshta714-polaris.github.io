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

/* Two transparent sensitivity models; no live forecasting or external API. */
(() => {
  const lab = document.querySelector('.analyst-lab');
  if (!lab) return;
  const byId = id => document.getElementById(id);
  const switches = [...lab.querySelectorAll('[data-case]')];
  const panels = [...lab.querySelectorAll('[data-lab-case]')];
  const selectCase = key => {
    switches.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.case === key)));
    panels.forEach(panel => { panel.hidden = panel.dataset.labCase !== key; });
  };
  lab.querySelector('.lab-switch').hidden = false;
  switches.forEach(button => button.addEventListener('click', () => selectCase(button.dataset.case)));
  lab.querySelectorAll('.model-controls').forEach(controls => { controls.hidden = false; });
  selectCase('retail');

  const rounded = n => Math.round(n).toLocaleString('en-US');
  const signed = (n, digits = 0) => (Math.abs(n) < 0.0000001 ? '' : n > 0 ? '+' : '−') +
    Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const retailSales = 4110884;
  const retailProfit = 286782.25380;
  const retailMargin = retailProfit / retailSales;
  const refreshRetail = () => {
    const lift = Number(byId('margin-lift').value);
    const salesChange = Number(byId('sales-change').value);
    const newMargin = retailMargin + lift / 100;
    const profit = retailSales * (1 + salesChange / 100) * newMargin;
    const delta = profit - retailProfit;
    const breakEven = 100 * (1 - retailMargin / newMargin);
    byId('margin-lift-value').textContent = signed(lift, 1) + ' pp';
    byId('sales-change-value').textContent = signed(salesChange) + '%';
    byId('retail-margin').textContent = (newMargin * 100).toFixed(1) + '%';
    byId('retail-profit').textContent = rounded(profit);
    byId('retail-delta').textContent = signed(Math.abs(delta) < 0.5 ? 0 : Math.round(delta));
    byId('retail-break-even').textContent = 'Break-even sales decline: ' + breakEven.toFixed(1) + '%';
    byId('retail-recommendation').textContent = delta > 0.5
      ? 'This scenario improves modeled profit. Validate the assumptions with a limited pilot and track margin, sales, and incremental profit.'
      : delta < -0.5
        ? 'The revenue decline outweighs the margin improvement. Revisit price, mix, and demand assumptions before recommending any rollout.'
        : 'The model is approximately at break-even. Look for a stronger opportunity and validate the commercial trade-off before acting.';
  };
  const refreshPipeline = () => {
    const share = Number(byId('pipeline-eligible').value);
    const rate = Number(byId('pipeline-conversion').value);
    const eligible = Math.round(103 * share / 100);
    const expected = eligible * rate / 100;
    byId('pipeline-eligible-value').textContent = share + '%';
    byId('pipeline-conversion-value').textContent = rate + '%';
    byId('pipeline-pursue').textContent = rounded(eligible);
    byId('pipeline-remaining').textContent = rounded(103 - eligible);
    byId('pipeline-wins').textContent = expected.toFixed(1);
    byId('pipeline-recommendation').textContent = eligible === 0
      ? 'No requests are eligible under this assumption. Audit the queue and check whether qualification rules are too restrictive.'
      : rate === 0
        ? 'No wins are modeled. Reassess the cohort fit and the observed response data before allocating outreach capacity.'
        : eligible > 70
          ? 'A large share of the backlog is eligible. Confirm available team capacity and prioritize the highest-value requests before broadening outreach.'
          : 'Start with a capacity-sized batch; assign owners and measure responses and conversions before expanding.';
  };
  ['margin-lift','sales-change'].forEach(id => byId(id).addEventListener('input', refreshRetail));
  ['pipeline-eligible','pipeline-conversion'].forEach(id => byId(id).addEventListener('input', refreshPipeline));
  lab.querySelector('[data-reset="retail"]').addEventListener('click', () => {
    byId('margin-lift').value = '1';
    byId('sales-change').value = '-5';
    refreshRetail();
  });
  lab.querySelector('[data-reset="pipeline"]').addEventListener('click', () => {
    byId('pipeline-eligible').value = '50';
    byId('pipeline-conversion').value = '15';
    refreshPipeline();
  });
  refreshRetail();
  refreshPipeline();
})();
