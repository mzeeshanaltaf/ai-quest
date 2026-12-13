import { describe, expect, it, vi } from "vitest";
import { createSafeStorage } from "./safeStorage";

function fakeStorage(overrides: Partial<Storage> = {}): Storage {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
    clear: () => data.clear(),
    key: () => null,
    length: 0,
    ...overrides,
  };
}

const quota = () => {
  throw new Error("QuotaExceededError");
};

describe("createSafeStorage", () => {
  it("writes to the real storage when it works, and leaves no probe behind", () => {
    const real = fakeStorage();
    const safe = createSafeStorage(() => real);
    safe.storage.setItem("a", "1");
    expect(real.getItem("a")).toBe("1");
    expect(real.getItem("ai-quest-probe")).toBeNull();
    expect(safe.isPersisting()).toBe(true);
  });

  it("keeps values in memory when storage is blocked", () => {
    const safe = createSafeStorage(() => {
      throw new Error("SecurityError");
    });
    expect(safe.storage.getItem("a")).toBeNull();
    safe.storage.setItem("a", "1");
    expect(safe.storage.getItem("a")).toBe("1");
    safe.storage.removeItem("a");
    expect(safe.storage.getItem("a")).toBeNull();
    expect(safe.isPersisting()).toBe(false);
  });

  it("still reads what was saved when the storage is full", () => {
    const real = fakeStorage();
    real.setItem("a", "saved earlier");
    const safe = createSafeStorage(() => ({ ...real, setItem: quota }));
    expect(safe.isPersisting()).toBe(false);
    expect(safe.storage.getItem("a")).toBe("saved earlier");
    safe.storage.setItem("a", "new");
    expect(safe.storage.getItem("a")).toBe("new");
    expect(real.getItem("a")).toBe("saved earlier");
  });

  it("tells subscribers once when a later write fails", () => {
    let full = false;
    const real = fakeStorage();
    const set = real.setItem;
    real.setItem = (key, value) => (full ? quota() : set(key, value));
    const safe = createSafeStorage(() => real);
    const listener = vi.fn();
    safe.subscribe(listener);

    safe.storage.setItem("a", "1");
    full = true;
    expect(() => safe.storage.setItem("a", "2")).not.toThrow();
    safe.storage.setItem("a", "3");

    expect(listener).toHaveBeenCalledTimes(1);
    expect(safe.storage.getItem("a")).toBe("3");
    expect(safe.isPersisting()).toBe(false);
  });
});
