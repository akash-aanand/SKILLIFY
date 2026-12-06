import { generateSeedData } from '../../scripts/seed';

const STORAGE_KEY = 'skillify_store_v2';

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.users) && parsed.users.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Failed to parse persisted Skillify store, re-seeding:', err);
  }
  const seeded = generateSeedData();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  } catch (err) {
    console.warn('Unable to persist seeded store:', err);
  }
  return seeded;
}

let state = loadInitialState();
const listeners = new Set();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Unable to persist store:', err);
  }
}

export const mockStore = {
  getState() {
    return state;
  },

  setState(updater) {
    const next = typeof updater === 'function' ? updater(state) : updater;
    state = next;
    persist();
    listeners.forEach((listener) => {
      try {
        listener(state);
      } catch (err) {
        console.error('Store subscriber error:', err);
      }
    });
    return state;
  },

  subscribe(listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  reset() {
    const fresh = generateSeedData(new Date());
    return this.setState(fresh);
  },
};

// Sync across browser tabs if storage changes externally
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && event.newValue) {
      try {
        state = JSON.parse(event.newValue);
        listeners.forEach((listener) => listener(state));
      } catch {
        // Ignore malformed external storage events
      }
    }
  });
}
