/**
 * storage.js
 * Shtresë e sigurt mbi LocalStorage: ruan settings-at dhe setup-in e fundit
 * të ndeshjes. Nuk hedh kurrë exception (p.sh. në private mode).
 */

export const Storage = {
  /** Lexon dhe deserializon një vlerë; kthen `fallback` në gabim. */
  load(key, fallback = null) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      console.warn('[Storage] load failed:', key, err);
      return fallback;
    }
  },

  /** Serializon dhe ruan një vlerë. */
  save(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn('[Storage] save failed:', key, err);
      return false;
    }
  },

  /** Fshin një çelës. */
  remove(key) {
    try { window.localStorage.removeItem(key); } catch (_) { /* ignore */ }
  },

  /** Fshin të gjitha të dhënat e lojës. */
  clearAll(keys = []) {
    for (const key of keys) this.remove(key);
  }
};
