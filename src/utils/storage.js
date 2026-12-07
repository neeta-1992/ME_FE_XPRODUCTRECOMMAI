export const KEYS = {
  conversations: 'pra_conversations',
  feedback: 'pra_message_feedback',
  theme: 'pra_theme',
};

export function load(key, fallback) {
  try {
    const value = JSON.parse(window.localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable or full: the app keeps working in memory
  }
}
