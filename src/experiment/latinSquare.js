import { BASE_ORDER } from '../config/experiment';

/**
 * Quadrado Latino 6x6 (seção 6.1 da especificação).
 * A sequência n é a ordem base deslocada (n - 1) posições para a esquerda,
 * o que reproduz exatamente a tabela da especificação.
 *
 * @param {number} sequence número da sequência (1 a 6)
 * @returns {string[]} técnica aplicada em cada missão (índice 0 = missão 1)
 */
export function getTechniqueOrder(sequence) {
  const n = Number(sequence);
  if (!Number.isInteger(n) || n < 1 || n > BASE_ORDER.length) {
    throw new Error(`Sequência inválida: ${sequence}. Use um número de 1 a ${BASE_ORDER.length}.`);
  }
  const shift = n - 1;
  return [...BASE_ORDER.slice(shift), ...BASE_ORDER.slice(0, shift)];
}

/** Matriz completa, útil para conferência na tela do pesquisador. */
export function getLatinSquare() {
  return BASE_ORDER.map((_, i) => getTechniqueOrder(i + 1));
}

/**
 * Sugere a sequência a partir do código do participante (P01 → 1, P07 → 1, P08 → 2 ...),
 * distribuindo os 20 voluntários de forma rotativa entre as 6 linhas.
 */
export function suggestSequence(participantId) {
  const match = /(\d+)/.exec(participantId ?? '');
  if (!match) return 1;
  const num = parseInt(match[1], 10);
  if (!num) return 1;
  return ((num - 1) % BASE_ORDER.length) + 1;
}
