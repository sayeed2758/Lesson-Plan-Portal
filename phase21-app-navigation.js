/* ======================================================================
   EZEE VISION CHAMPUA — PHASE 21
   Persistent app navigation: Home / Teacher Portal / Diary / Account.
   Existing Firebase, lesson history and analytics services are reused.
   ====================================================================== */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const home = $('#home');
  const teacher = $('#teacherPortalScreen');
  const footer = $('.site-footer');
  const globalNav = $('#appBottomNav');
  const accountDialog = $('#accountDialog');
  const historyDialog = $('#historyDialog');
  const analyticsDialog = $('#analyticsDialog');
  const panelDialogs = [accountDialog, historyDialog, analyticsDialog].filter(Boolean);
  if (!home || !teacher || !globalNav) return;

  let activeView = 'home';
  const programmaticClose = new WeakSet();

  function setTab(tab) {
    $$('[data-app-tab]').forEach((button) => {
      const active = button.dataset.appTab === tab;
      button.classList.toggle('is-active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    document.body.dataset.appTab = tab;
  }

  function setView(view, shouldScroll = true) {
    activeView = view === 'teacher' ? 'teacher' : 'home';
    home.hidden = activeView !== 'home';
    teacher.hidden = activeView !== 'teacher';
    if (footer) footer.hidden = activeView !== 'home';
    document.body.dataset.appView = activeView;
    setTab(activeView);
    const topLinks = $$('.main-navigation .nav-link');
    topLinks.forEach((link) => {
      const isHome = link.matches('a[href="#home"]') && activeView === 'home';
      const isTeacher = link.matches('[data-open-teacher]') && activeView === 'teacher';
      link.classList.toggle('active', isHome || isTeacher);
      if (isHome || isTeacher) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (shouldScroll) {
      window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      const target = activeView === 'teacher' ? teacher : home;
      window.requestAnimationFrame(() => target.focus({ preventScroll: true }));
    }
  }

  function closePanelDialogs() {
    panelDialogs.forEach((dialog) => {
      if (dialog.open) {
        programmaticClose.add(dialog);
        dialog.close();
      }
    });
  }

  function beforePanelOpen(tab) {
    setTab(tab);
  }

  function openAccount() {
    const button = $('#teacherSignIn');
    if (button) button.click();
    else if (accountDialog && !accountDialog.open) {
      beforePanelOpen('account');
      accountDialog.showModal();
    }
  }

  function openDiary() {
    const user = window.EVCloud?.user;
    if (!user) {
      setTab('account');
      openAccount();
      return;
    }
    const button = $('#teacherHistory');
    if (button && !button.disabled) button.click();
    else {
      const portalButton = $('#teacherSignIn');
      if (!user && portalButton) { setTab('account'); portalButton.click(); }
      else if (historyDialog && !historyDialog.open) {
        beforePanelOpen('diary');
        historyDialog.showModal();
      }
    }
  }

  function navigate(tab) {
    if (tab === 'home' || tab === 'teacher') {
      closePanelDialogs();
      setView(tab);
      return;
    }
    if (tab === 'diary') {
      if (historyDialog?.open) { setTab('diary'); return; }
      closePanelDialogs();
      setTab('diary');
      openDiary();
      return;
    }
    if (tab === 'account') {
      if (accountDialog?.open) { setTab('account'); return; }
      closePanelDialogs();
      setTab('account');
      openAccount();
    }
  }

  // Reuse the exact same four-tab bar inside each full-screen account panel.
  $$('.ev-app-panel-nav-host').forEach((host) => {
    const clone = globalNav.cloneNode(true);
    clone.removeAttribute('id');
    clone.classList.remove('ev-app-bottom-nav--global');
    clone.classList.add('ev-app-bottom-nav--embedded');
    clone.setAttribute('aria-label', 'App navigation');
    host.appendChild(clone);
  });

  document.addEventListener('click', (event) => {
    const tabButton = event.target.closest('[data-app-tab]');
    if (tabButton) {
      event.preventDefault();
      navigate(tabButton.dataset.appTab);
      return;
    }
    const appLink = event.target.closest('a[href="#home"], a[href="#classes"]');
    if (appLink && !appLink.hasAttribute('data-no-app-route')) {
      event.preventDefault();
      const target = appLink.getAttribute('href');
      closePanelDialogs();
      setView('home', false);
      if (target === '#classes') {
        window.requestAnimationFrame(() => $('#classes')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }));
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  });

  panelDialogs.forEach((dialog) => {
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closePanelDialogs();
      setView(activeView);
    });
  });

  panelDialogs.forEach((dialog) => {
    dialog.addEventListener('close', () => {
      if (programmaticClose.has(dialog)) {
        programmaticClose.delete(dialog);
        return;
      }
      if (!panelDialogs.some((item) => item.open)) setTab(activeView);
    });
  });

  // Other modules use this bridge when their existing account/history/analytics
  // triggers open one of the full-screen app panels.
  window.EVApp = Object.freeze({
    navigate,
    beforePanelOpen,
    get activeView() { return activeView; },
    get currentTab() { return document.body.dataset.appTab || activeView; }
  });

  setView('home', false);
})();
