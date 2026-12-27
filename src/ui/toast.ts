export type ToastOptions = {
  eyebrow: string;
  title: string;
  detail?: string;
  variant?: 'medal' | 'mission' | 'trust';
  durationMs?: number;
};

export function showToast(container: HTMLElement, opts: ToastOptions): void {
  const card = document.createElement('div');
  const variant = opts.variant ?? 'medal';
  card.className = `toast-card ${variant}`;
  card.setAttribute('role', 'status');

  const eyebrow = document.createElement('span');
  eyebrow.className = 'toast-eyebrow';
  eyebrow.textContent = opts.eyebrow;

  const title = document.createElement('strong');
  title.className = 'toast-title';
  title.textContent = opts.title;

  card.appendChild(eyebrow);
  card.appendChild(title);

  if (opts.detail) {
    const detail = document.createElement('small');
    detail.className = 'toast-detail';
    detail.textContent = opts.detail;
    card.appendChild(detail);
  }

  container.appendChild(card);
  // Keep stack compact
  while (container.children.length > 4) {
    container.firstElementChild?.remove();
  }

  window.requestAnimationFrame(() => {
    card.classList.add('visible');
  });

  const duration = opts.durationMs ?? 4200;
  window.setTimeout(() => {
    card.classList.remove('visible');
    card.classList.add('leaving');
    window.setTimeout(() => card.remove(), 260);
  }, duration);
}
