(() => {
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenuPanel');
  const searchInput = document.getElementById('classSearch');
  const classCards = Array.from(document.querySelectorAll('.class-card'));
  const noResults = document.getElementById('noResults');
  const toast = document.getElementById('toast');
  const classDialog = document.getElementById('classDialog');
  const dialogTitle = document.getElementById('dialogTitle');
  const dialogClose = document.getElementById('dialogClose');
  const dialogOk = document.getElementById('dialogOk');
  let toastTimeout;

  document.getElementById('currentYear').textContent = new Date().getFullYear();

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => toast.classList.remove('show'), 3000);
  }

  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    mobileMenu.hidden = isOpen;
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.hidden = true;
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
    });
  });

  document.querySelectorAll('.future-tool').forEach((button) => {
    button.addEventListener('click', () => {
      const feature = button.dataset.feature || 'This feature';
      showToast(`${feature} will be added in Phase 2.`);
    });
  });

  searchInput.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase().replace(/\s+/g, ' ');
    let visibleCount = 0;
    classCards.forEach((card) => {
      const classNumber = card.dataset.class;
      const matches = !query || `class ${classNumber}`.includes(query) || classNumber === query;
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });
    noResults.hidden = visibleCount !== 0;
  });

  classCards.forEach((card) => {
    card.addEventListener('click', () => {
      dialogTitle.textContent = `Class ${card.dataset.class}`;
      if (typeof classDialog.showModal === 'function') {
        classDialog.showModal();
      } else {
        showToast(`Class ${card.dataset.class} workspace will be connected in Phase 3.`);
      }
    });
  });

  function closeDialog() {
    if (classDialog.open) classDialog.close();
  }
  dialogClose.addEventListener('click', closeDialog);
  dialogOk.addEventListener('click', closeDialog);
  classDialog.addEventListener('click', (event) => {
    if (event.target === classDialog) closeDialog();
  });
})();
