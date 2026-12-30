// Remembers things in this browser. Some browsers forbid it, and then the page works without.

export function remember(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private windows can refuse. The visitor only loses the memory between visits.
  }
}

export function recall<T>(key: string, otherwise: T): T {
  try {
    const found = localStorage.getItem(key);
    return found ? JSON.parse(found) : otherwise;
  } catch {
    return otherwise;
  }
}
