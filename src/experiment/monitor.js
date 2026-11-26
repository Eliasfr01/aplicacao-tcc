/**
 * Monitor de eventos de interação (RF10 e RF11).
 *
 * Fica fora do React de propósito: contar cliques e medir tempo não deve provocar
 * re-renderizações, que poderiam competir com as animações durante a janela de 5 s (RNF02/RNF05).
 *
 * - Cronômetro da missão: começa no clique em "Iniciar Missão" e termina no clique em
 *   "Finalizar pedido" (RF10), medido com performance.now() (precisão sub-milissegundo).
 * - Cliques totais: todo pointerdown do botão principal enquanto a missão está ativa.
 * - Cliques excedentes: os pointerdown que acontecem enquanto há pelo menos uma janela de
 *   latência aberta. O clique que dispara a janela não entra, pois o pointerdown dele
 *   acontece antes de a janela abrir.
 */

const state = {
  active: false,
  startedAt: 0,
  totalClicks: 0,
  excessClicks: 0,
  openWindows: 0,
  windows: [],
  counters: {},
  nextId: 1,
};

function onPointerDown(event) {
  if (!state.active) return;
  if (event.button !== 0) return; // só o botão principal
  state.totalClicks += 1;
  if (state.openWindows > 0) state.excessClicks += 1;
}

let listening = false;
function ensureListener() {
  if (listening || typeof document === 'undefined') return;
  // fase de captura: conta o clique mesmo que algum componente pare a propagação
  document.addEventListener('pointerdown', onPointerDown, true);
  listening = true;
}

export function startMission() {
  ensureListener();
  state.active = true;
  state.startedAt = performance.now();
  state.totalClicks = 0;
  state.excessClicks = 0;
  state.openWindows = 0;
  state.windows = [];
  state.counters = {};
}

export function isMissionActive() {
  return state.active;
}

/** Abre uma janela de latência. Retorna o id para fechar depois. */
export function beginWindow(type) {
  const id = state.nextId++;
  if (!state.active) return id;
  state.openWindows += 1;
  state.windows.push({
    id,
    type, // 'filter' | 'cart'
    startMs: performance.now() - state.startedAt,
    actualMs: null,
  });
  return id;
}

/** Fecha a janela e guarda a duração real medida (para conferir o RNF02). */
export function endWindow(id, actualMs) {
  const w = state.windows.find((x) => x.id === id);
  if (!w || w.actualMs !== null) return;
  w.actualMs = actualMs;
  state.openWindows = Math.max(0, state.openWindows - 1);
}

/** Há alguma janela de latência deste tipo ainda aberta? */
export function hasOpenWindow(type) {
  return state.active && state.windows.some((w) => w.type === type && w.actualMs === null);
}

/** Conta um evento comportamental da missão (ex.: fechar o carrinho durante a espera). */
export function countEvent(name) {
  if (!state.active) return;
  state.counters[name] = (state.counters[name] ?? 0) + 1;
}

/** Encerra a missão e devolve as métricas objetivas. */
export function finishMission() {
  const taskTime = performance.now() - state.startedAt;
  state.active = false;
  const windows = state.windows.map(({ type, startMs, actualMs }) => ({
    type,
    startMs: Math.round(startMs),
    actualMs: actualMs === null ? null : Math.round(actualMs * 10) / 10,
  }));
  return {
    taskTimeMs: Math.round(taskTime),
    totalClicks: state.totalClicks,
    excessClicks: state.excessClicks,
    counters: { ...state.counters },
    windows,
  };
}

/** Usado quando a página é recarregada no meio de uma missão. */
export function abortMission() {
  state.active = false;
  state.openWindows = 0;
}
