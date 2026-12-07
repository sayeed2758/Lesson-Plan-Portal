/* ======================================================================
   EZEE VISION CHAMPUA — PHASE 20
   Accessible form feedback and keyboard/mobile micro UX.
   No lesson records, Firebase calls or analytics calculations are changed.
   ====================================================================== */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const formControls = 'input:not([type="hidden"]), select, textarea';

  function addDescribedBy(element, id) {
    if (!element || !id) return;
    const current = new Set((element.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
    current.add(id);
    element.setAttribute('aria-describedby', Array.from(current).join(' '));
  }

  function ensureHelperDescriptions() {
    $$('.field').forEach((field, index) => {
      const controls = $$(formControls, field).filter((control) => !control.hidden && control.type !== 'hidden');
      const helpers = $$(':scope > .field-hint, :scope > .field-meta', field);
      controls.forEach((control) => {
        helpers.forEach((helper, helperIndex) => {
          if (!helper.id) helper.id = `ev-field-help-${index + 1}-${helperIndex + 1}`;
          addDescribedBy(control, helper.id);
        });
      });
    });

    const picker = $('#topicPicker');
    if (picker) {
      addDescribedBy(picker, 'topicHint');
      addDescribedBy(picker, 'topicSelectionSummary');
    }
  }

  function errorOwner(control) {
    if (!control) return null;
    if (control.matches('input[type="radio"][name="classworkStatus"]')) return $('.status-field');
    if (control.matches('input[name="topicChoice"]')) return $('#topicPicker')?.closest('.topic-field') || $('#topicPicker');
    return control.closest('.field') || control.parentElement;
  }

  function errorTarget(control) {
    if (control?.matches('input[type="radio"][name="classworkStatus"]')) return $('.status-field');
    if (control?.matches('input[name="topicChoice"]')) return $('#topicPicker');
    return control;
  }

  function errorMessage(control) {
    if (!control) return 'Please check this field.';
    const validity = control.validity;
    if (validity?.valueMissing) {
      if (control.tagName === 'SELECT') return 'Choose an option to continue.';
      if (control.type === 'email') return 'Enter your teacher email address.';
      if (control.type === 'password') return 'Enter your password.';
      return 'This field is required.';
    }
    if (validity?.typeMismatch && control.type === 'email') return 'Enter a valid email address, for example name@example.com.';
    if (validity?.tooShort) return `Enter at least ${control.minLength} characters.`;
    if (validity?.patternMismatch) return 'Use the requested format for this field.';
    if (control.matches('input[type="radio"][name="classworkStatus"]')) return 'Select whether the classwork was completed or partially completed.';
    return control.validationMessage || 'Please check this field.';
  }

  function showError(control, message) {
    const owner = errorOwner(control);
    const target = errorTarget(control);
    if (!owner || !target) return;
    const key = control.id || control.name || 'field';
    const id = `ev-a11y-error-${key.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
    let error = document.getElementById(id);
    if (!error) {
      error = document.createElement('small');
      error.id = id;
      error.className = 'ev-a11y-field-error';
      error.setAttribute('role', 'alert');
      owner.appendChild(error);
    }
    error.textContent = message || errorMessage(control);
    target.setAttribute('aria-invalid', 'true');
    addDescribedBy(target, id);
    if (owner !== target && owner.matches('.status-field, .topic-field')) owner.setAttribute('aria-invalid', 'true');
    return target;
  }

  function clearError(control) {
    if (!control) return;
    const owner = errorOwner(control);
    const target = errorTarget(control);
    if (!owner || !target) return;
    const key = control.id || control.name || 'field';
    const id = `ev-a11y-error-${key.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
    document.getElementById(id)?.remove();
    target.removeAttribute('aria-invalid');
    const remaining = (target.getAttribute('aria-describedby') || '').split(/\s+/).filter((value) => value && value !== id);
    if (remaining.length) target.setAttribute('aria-describedby', remaining.join(' '));
    else target.removeAttribute('aria-describedby');
    if (owner.matches('.status-field, .topic-field')) owner.removeAttribute('aria-invalid');
  }

  function bindFormValidation(form) {
    if (!form) return;
    form.addEventListener('invalid', (event) => {
      showError(event.target);
    }, true);

    form.addEventListener('input', (event) => {
      const control = event.target;
      if (control.matches(formControls) && !control.matches('input[name="topicChoice"]') && control.validity?.valid) clearError(control);
    });
    form.addEventListener('change', (event) => {
      const control = event.target;
      if (control.matches(formControls) && !control.matches('input[name="topicChoice"]') && control.validity?.valid) clearError(control);
      if (control.matches('input[type="radio"][name="classworkStatus"]')) {
        if ($('input[name="classworkStatus"]:checked', form)) clearError(control);
      }
    });

    form.addEventListener('reset', () => {
      window.setTimeout(() => {
        $$('.ev-a11y-field-error', form).forEach((node) => node.remove());
        $$('[aria-invalid="true"]', form).forEach((node) => {
          node.removeAttribute('aria-invalid');
          const remaining = (node.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && !id.startsWith('ev-a11y-error-'));
          if (remaining.length) node.setAttribute('aria-describedby', remaining.join(' '));
          else node.removeAttribute('aria-describedby');
        });
      }, 0);
    });
  }

  function bindCustomTopicValidation() {
    const form = $('#lessonPlanForm');
    const picker = $('#topicPicker');
    const manual = $('#manualTopic');
    if (!form || !picker) return;

    const validTopicsExist = () => {
      const selected = $$('input[name="topicChoice"]:checked', picker);
      if (selected.some((input) => input.value !== '__manual__')) return true;
      if (selected.some((input) => input.value === '__manual__') && manual?.value.trim()) return true;
      return !selected.length && manual && !manual.disabled && Boolean(manual.value.trim());
    };

    const topicErrorControl = () => picker.querySelector('input[name="topicChoice"]') || (manual && !manual.disabled ? manual : picker);
    picker.addEventListener('change', () => {
      if (validTopicsExist()) clearError(topicErrorControl());
    });
    manual?.addEventListener('input', () => {
      if (validTopicsExist()) clearError(topicErrorControl());
    });

    // Run before the existing lesson submit handler so incomplete topic groups
    // receive an inline message and are not submitted or saved accidentally.
    form.addEventListener('submit', (event) => {
      if (validTopicsExist()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const firstChoice = picker.querySelector('input[name="topicChoice"]');
      const target = showError(firstChoice || manual || picker, 'Select at least one topic, or enter the topic manually.');
      if (target?.focus) target.focus({ preventScroll: true });
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      picker.scrollIntoView?.({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
    }, true);
  }

  function bindMobileMenuFocus() {
    const toggle = $('#menuToggle');
    const panel = $('#mobileMenuPanel');
    const close = $('#mobileMenuClose');
    const scrim = $('#mobileMenuScrim');
    if (!toggle || !panel) return;

    toggle.addEventListener('click', () => {
      window.requestAnimationFrame(() => {
        const expanded = toggle.getAttribute('aria-expanded') === 'true';
        if (expanded) panel.querySelector('a:not([aria-disabled="true"]), button:not(:disabled)')?.focus({ preventScroll: true });
        else toggle.focus({ preventScroll: true });
      });
    });
    [close, scrim].filter(Boolean).forEach((button) => button.addEventListener('click', () => {
      window.requestAnimationFrame(() => toggle.focus({ preventScroll: true }));
    }));
    panel.addEventListener('click', (event) => {
      if (!event.target.closest('a, button')) return;
      const link = event.target.closest('a[href^="#"]');
      if (link) {
        const target = document.querySelector(link.getAttribute('href'));
        if (target && target !== document.body) {
          window.setTimeout(() => {
            if (!panel.hidden && toggle.getAttribute('aria-expanded') === 'true') return;
            if (!target.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) target.setAttribute('tabindex', '-1');
            target.focus?.({ preventScroll: true });
          }, 180);
        }
      }
    });
  }

  function enhanceDynamicStatus() {
    const topicSummary = $('#topicSelectionSummary');
    if (topicSummary) {
      topicSummary.setAttribute('role', 'status');
      topicSummary.setAttribute('aria-live', 'polite');
      topicSummary.setAttribute('aria-atomic', 'true');
    }
    const toast = $('#toast');
    if (toast) {
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.setAttribute('aria-atomic', 'true');
    }
    const analyticsScope = $('#analyticsScope');
    analyticsScope?.setAttribute('aria-atomic', 'true');
  }

  function initialise() {
    ensureHelperDescriptions();
    bindFormValidation($('#lessonPlanForm'));
    bindFormValidation($('#teacherAuthForm'));
    bindCustomTopicValidation();
    bindMobileMenuFocus();
    enhanceDynamicStatus();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialise, { once: true });
  else initialise();
})();
