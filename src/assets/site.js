(() => {
  const filters = document.querySelector('[data-filters]');
  const list = document.querySelector('[data-cases]');

  if (filters && list) {
    const status = document.getElementById('filter-status');
    const cards = Array.from(list.querySelectorAll('.case'));
    const buttons = Array.from(filters.querySelectorAll('[data-filter]'));

    const apply = (id) => {
      let shown = 0;
      for (const card of cards) {
        const match = id === 'all' || card.dataset.categories.split(' ').includes(id);
        card.hidden = !match;
        if (match) shown += 1;
      }
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(button.dataset.filter === id));
      }
      const label = buttons.find((b) => b.dataset.filter === id).textContent;
      status.textContent =
        id === 'all'
          ? `Showing all ${cards.length} case studies.`
          : `Showing ${shown} of ${cards.length} case studies in ${label}.`;
    };

    filters.addEventListener('click', (event) => {
      const button = event.target.closest('[data-filter]');
      if (button) apply(button.dataset.filter);
    });
    filters.hidden = false;
  }

  for (const button of document.querySelectorAll('[data-copy]')) {
    const source = document.getElementById(button.dataset.copy);
    const status = document.getElementById('copy-status');
    if (!source || !status) continue;
    let timer;

    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(source.textContent);
        status.textContent = 'Invite copied. Paste it into an email or message.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(source);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        source.focus();
        status.textContent = 'The invite is selected. Copy it with your keyboard or menu.';
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        status.textContent = '';
      }, 8000);
    });
    button.hidden = false;
  }

  for (const button of document.querySelectorAll('[data-print]')) {
    button.addEventListener('click', () => window.print());
    button.hidden = false;
  }
})();
