/**
 * localStorage can be blocked (cookies off, some private modes) or full. This wrapper keeps the app
 * working by holding values in memory instead, and says so, so the UI can warn that nothing is saved.
 */
import type { StateStorage } from "zustand/middleware";

const PROBE_KEY = "ai-quest-probe";

export function createSafeStorage(getStorage: () => Storage) {
  const memory = new Map<string, string>();
  const listeners = new Set<() => void>();
  let working: boolean | undefined;

  const fail = () => {
    if (working === false) return;
    working = false;
    listeners.forEach((listener) => listener());
  };

  /** The real storage, or `null` once it has failed. The first call proves it can be written to. */
  const real = (): Storage | null => {
    if (working === false) return null;
    try {
      const storage = getStorage();
      if (working === undefined) {
        storage.setItem(PROBE_KEY, "1");
        storage.removeItem(PROBE_KEY);
        working = true;
      }
      return storage;
    } catch {
      // A full storage can still be read, so saved progress isn't lost from view.
      fail();
      return null;
    }
  };

  const readable = (): Storage | null => {
    try {
      return getStorage();
    } catch {
      return null;
    }
  };

  const storage: StateStorage = {
    getItem: (name) => {
      real();
      if (memory.has(name)) return memory.get(name)!;
      try {
        return readable()?.getItem(name) ?? null;
      } catch {
        fail();
        return null;
      }
    },
    setItem: (name, value) => {
      const target = real();
      if (target) {
        try {
          target.setItem(name, value);
          memory.delete(name);
          return;
        } catch {
          fail();
        }
      }
      memory.set(name, value);
    },
    removeItem: (name) => {
      memory.delete(name);
      try {
        real()?.removeItem(name);
      } catch {
        fail();
      }
    },
  };

  return {
    storage,
    /** False once a read or write has failed. Only meaningful in the browser. */
    isPersisting: () => {
      if (working === undefined) real();
      return working !== false;
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export const progressStorage = createSafeStorage(() => window.localStorage);
