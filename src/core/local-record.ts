type RecordStorage = Pick<Storage, 'getItem' | 'setItem'>;

export function createLocalRecord(
  id: string,
  getStorage: () => RecordStorage = () => window.localStorage,
) {
  const key = `web-game:${id}:best:v1`;
  let best = 0;
  let persistent = true;

  function read() {
    try {
      const saved = Number(getStorage().getItem(key));
      if (Number.isSafeInteger(saved) && saved >= 0) best = Math.max(best, saved);
    } catch {
      persistent = false;
      // Keep the session record when the browser blocks storage.
    }
    return best;
  }

  function update(score: number) {
    if (score <= read() || !Number.isSafeInteger(score)) return best;
    best = score;
    try {
      getStorage().setItem(key, String(best));
      persistent = true;
    } catch {
      persistent = false;
      // The in-memory record still works for the current session.
    }
    return best;
  }

  return { read, update, isPersistent: () => persistent };
}
