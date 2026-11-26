import { SIMULATED_FAILURE_RATE } from '../config/experiment';
import { filterCatalog } from '../utils/catalog';
import { withLatency } from './latency';

/**
 * API simulada da loja.
 * O código da interface chama estas funções como se fossem requisições a um servidor;
 * quem responde é o próprio navegador, depois do atraso controlado de 5 s.
 * Assim o atraso não sofre a variação da rede (RNF02).
 */

function failureRate() {
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('falha');
    if (param !== null) return Math.min(1, Math.max(0, Number(param) || 0));
  }
  return SIMULATED_FAILURE_RATE;
}

export class ApiError extends Error {}

async function request(type, respond) {
  await withLatency(type);
  if (Math.random() < failureRate()) {
    throw new ApiError('Falha simulada na comunicação com o servidor.');
  }
  return respond();
}

export const api = {
  /** Primeira microinteração crítica (RF02). */
  filterProducts(filters) {
    return request('filter', () => filterCatalog(filters));
  },
  /** Segunda microinteração crítica (RF04). */
  addToCart(product) {
    return request('cart', () => ({ ok: true, productId: product.id }));
  },
};
