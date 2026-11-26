import { DELAY_MS } from '../config/experiment';

/**
 * Campos do arquivo exportado.
 * Os 11 primeiros são exatamente os do dicionário de dados (seção 6.2), na mesma ordem.
 * Os demais são complementares e ajudam na análise e na validação técnica.
 */
export const SPEC_FIELDS = [
  'participant_id',
  'latin_square_sequence',
  'mission_index',
  'technique_applied',
  'task_time_ms',
  'total_clicks',
  'excess_clicks_delay',
  'perceived_speed_likert',
  'estimated_time_sec',
  'satisfaction_likert',
  'timestamp',
];

export const EXTRA_FIELDS = [
  'mission_completed_at', // ISO 8601 do fim desta missão
  'filter_requests', // quantas vezes o filtro foi aplicado (janelas de latência de filtro)
  'cart_requests', // quantas inserções no carrinho geraram janela de latência
  'first_filter_at_ms', // instante da 1ª filtragem, contado do "Iniciar Missão"
  'first_cart_at_ms', // instante da 1ª inserção no carrinho, contado do "Iniciar Missão"
  'delay_actual_mean_ms', // média da duração real das janelas (deve ficar em ~5000)
  'delay_max_deviation_ms', // maior desvio em relação aos 5000 ms (RNF02: < 50)
  'correct_product', // o produto da missão estava no carrinho ao finalizar
  'cart_product_ids', // produtos no carrinho ao finalizar
  'filters_applied', // filtros aplicados, em ordem
  'cart_closed_during_wait', // vezes que o carrinho foi fechado com a inserção ainda em andamento
  'mission_restarts', // vezes que a missão recomeçou por recarregamento da página
];

export const ALL_FIELDS = [...SPEC_FIELDS, ...EXTRA_FIELDS];

/**
 * Monta o registro de uma missão a partir das métricas objetivas (monitor)
 * e das respostas do questionário.
 */
export function buildRecord({ session, missionIndex, technique, metrics, answers, restarts }) {
  const windows = metrics.windows ?? [];
  const finished = windows.filter((w) => typeof w.actualMs === 'number');
  const mean = finished.length ? finished.reduce((s, w) => s + w.actualMs, 0) / finished.length : null;
  const maxDev = finished.length ? Math.max(...finished.map((w) => Math.abs(w.actualMs - DELAY_MS))) : null;
  const first = (type) => windows.find((w) => w.type === type)?.startMs ?? null;

  return {
    participant_id: session.participantId,
    latin_square_sequence: session.sequence,
    mission_index: missionIndex + 1,
    technique_applied: technique,
    task_time_ms: metrics.taskTimeMs,
    total_clicks: metrics.totalClicks,
    excess_clicks_delay: metrics.excessClicks,
    perceived_speed_likert: answers.perceivedSpeed,
    estimated_time_sec: answers.estimatedSeconds,
    satisfaction_likert: answers.satisfaction,
    timestamp: '', // preenchido com o fim da sessão, quando as 6 missões terminam
    mission_completed_at: metrics.completedAt,
    filter_requests: windows.filter((w) => w.type === 'filter').length,
    cart_requests: windows.filter((w) => w.type === 'cart').length,
    first_filter_at_ms: first('filter'),
    first_cart_at_ms: first('cart'),
    delay_actual_mean_ms: mean === null ? null : Math.round(mean * 10) / 10,
    delay_max_deviation_ms: maxDev === null ? null : Math.round(maxDev * 10) / 10,
    correct_product: metrics.correctProduct,
    cart_product_ids: metrics.cartProductIds.join('|'),
    filters_applied: metrics.filtersApplied.join(' > '),
    cart_closed_during_wait: metrics.counters?.cartClosedDuringWait ?? 0,
    mission_restarts: restarts,
  };
}
