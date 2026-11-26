import { DELAY_MS } from '../config/experiment';
import { beginWindow, endWindow } from '../experiment/monitor';

/**
 * Espera `ms` milissegundos e resolve com a duração real medida.
 * Usa setTimeout + performance.now(): o desvio típico no Chrome fica em poucos
 * milissegundos, bem dentro da tolerância de ±50 ms do RNF02, e é registrado em cada janela.
 */
export function delay(ms = DELAY_MS) {
  const start = performance.now();
  return new Promise((resolve) => {
    setTimeout(() => resolve(performance.now() - start), ms);
  });
}

/**
 * Injetor de latência (RF06): abre uma janela de latência no monitor,
 * espera exatamente DELAY_MS e fecha a janela.
 *
 * @param {'filter'|'cart'} type microinteração crítica que disparou o atraso
 */
export async function withLatency(type) {
  const windowId = beginWindow(type);
  const actualMs = await delay(DELAY_MS);
  endWindow(windowId, actualMs);
  return actualMs;
}
