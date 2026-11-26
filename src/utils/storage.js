/**
 * Persistência local (RNF06). Todas as leituras e escritas ficam em try/catch:
 * se o navegador bloquear o localStorage, o experimento continua só em memória.
 */
const PREFIX = 'tcc-loja:';

export function load(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function remove(key) {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    /* ignora */
  }
}
