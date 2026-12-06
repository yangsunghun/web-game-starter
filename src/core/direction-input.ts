type Direction = 'left' | 'up' | 'down' | 'right';

const directions: Record<string, Direction | undefined> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowRight: 'right',
  KeyD: 'right',
};

export class DirectionInput {
  private enabled = false;
  private readonly keys = new Map<string, Direction>();
  private readonly pointers = new Map<number, Direction>();
  private readonly listeners = new AbortController();

  constructor(private readonly buttons: readonly HTMLButtonElement[]) {
    const options = { signal: this.listeners.signal };
    window.addEventListener(
      'keydown',
      (event) => {
        if (!this.enabled || event.ctrlKey || event.metaKey || event.altKey) return;
        const target = event.target;
        if (
          target instanceof HTMLElement &&
          target.closest(
            'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
          )
        )
          return;

        const direction = directions[event.code];
        if (direction) {
          event.preventDefault();
          if (!event.repeat) this.keys.set(event.code, direction);
        }
      },
      options,
    );
    window.addEventListener('keyup', (event) => this.keys.delete(event.code), options);
    window.addEventListener('blur', () => this.reset(), options);
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) this.reset();
      },
      options,
    );

    for (const button of buttons) {
      const direction = button.dataset.move as Direction;
      if (!['left', 'up', 'down', 'right'].includes(direction)) continue;
      button.addEventListener(
        'pointerdown',
        (event) => {
          if (!this.enabled || event.button !== 0) return;
          button.setPointerCapture(event.pointerId);
          this.pointers.set(event.pointerId, direction);
        },
        options,
      );
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        button.addEventListener(
          type,
          (event) => this.pointers.delete((event as PointerEvent).pointerId),
          options,
        );
      }
      button.addEventListener(
        'keydown',
        (event) => {
          if (!this.enabled || !['Space', 'Enter'].includes(event.code)) return;
          event.preventDefault();
          if (!event.repeat) this.keys.set(event.code, direction);
        },
        options,
      );
      button.addEventListener(
        'blur',
        () => {
          this.keys.delete('Space');
          this.keys.delete('Enter');
        },
        options,
      );
    }
  }

  setEnabled(enabled: boolean) {
    if (!enabled) this.reset();
    this.enabled = enabled;
    for (const button of this.buttons) button.disabled = !enabled;
  }

  read() {
    const pressed = new Set([...this.keys.values(), ...this.pointers.values()]);
    return {
      x: Number(pressed.has('right')) - Number(pressed.has('left')),
      y: Number(pressed.has('down')) - Number(pressed.has('up')),
    };
  }

  destroy() {
    this.setEnabled(false);
    this.listeners.abort();
  }

  private reset() {
    this.keys.clear();
    for (const pointerId of this.pointers.keys()) {
      for (const button of this.buttons) {
        if (button.hasPointerCapture(pointerId)) button.releasePointerCapture(pointerId);
      }
    }
    this.pointers.clear();
  }
}
