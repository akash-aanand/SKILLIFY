const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function trapFocusOnKeyDown(e, containerEl) {
  if (e.key !== 'Tab' || !containerEl) return;
  const focusables = Array.from(containerEl.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement
  );
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];

  if (e.shiftKey) {
    if (document.activeElement === first || !containerEl.contains(document.activeElement)) {
      e.preventDefault();
      last.focus();
    }
  } else if (document.activeElement === last || !containerEl.contains(document.activeElement)) {
    e.preventDefault();
    first.focus();
  }
}

export function focusFirstElement(containerEl) {
  if (!containerEl) return;
  const focusables = containerEl.querySelectorAll(FOCUSABLE_SELECTOR);
  if (focusables.length > 0) {
    focusables[0].focus();
  }
}
