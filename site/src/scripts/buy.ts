import { startCheckout } from '../lib/checkout';

function initBuyButtons(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('button[data-buy]');

  buttons.forEach((button) => {
    // Avoid double-binding
    if (button.dataset.bound === 'true') {
      return;
    }
    button.dataset.bound = 'true';

    button.addEventListener('click', async (e) => {
      e.preventDefault();
      const slug = button.getAttribute('data-buy');
      if (!slug) return;

      const wrapper = button.closest('.buy-button-wrapper') || button.parentElement;
      const errorRegion = wrapper?.querySelector<HTMLElement>('.buy-error');

      if (errorRegion) {
        errorRegion.textContent = '';
      }

      const originalText = button.textContent;
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      button.textContent = 'Preparing checkout…';

      try {
        const res = await startCheckout(slug);
        if (!res.ok) {
          if (errorRegion) {
            errorRegion.textContent = res.message;
          }
          button.disabled = false;
          button.removeAttribute('aria-busy');
          button.textContent = originalText;
        }
        // If ok, window.location.href was set by startCheckout
      } catch {
        if (errorRegion) {
          errorRegion.textContent = 'Checkout is temporarily unavailable. Please try again.';
        }
        button.disabled = false;
        button.removeAttribute('aria-busy');
        button.textContent = originalText;
      }
    });
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBuyButtons);
  } else {
    initBuyButtons();
  }
}
