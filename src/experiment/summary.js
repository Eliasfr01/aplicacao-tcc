import { BASE_ORDER } from '../config/experiment';

/**
 * Agrupa os registros do arquivo geral em sessões.
 * Uma sessão = mesmo participante + mesmo carimbo de fim (timestamp), o que separa
 * duas sessões do mesmo código, caso aconteçam.
 * Retorna da mais recente para a mais antiga.
 */
export function groupSessions(records) {
  const map = new Map();
  records.forEach((r) => {
    const key = `${r.participant_id}|${r.timestamp}`;
    if (!map.has(key)) {
      map.set(key, {
        key,
        participantId: r.participant_id,
        sequence: r.latin_square_sequence,
        finishedAt: r.timestamp,
        records: [],
      });
    }
    map.get(key).records.push(r);
  });
  return [...map.values()]
    .map((s) => ({ ...s, records: [...s.records].sort((a, b) => a.mission_index - b.mission_index) }))
    .sort((a, b) => String(b.finishedAt).localeCompare(String(a.finishedAt)));
}

const mean = (values) => {
  const nums = values.filter((v) => typeof v === 'number' && Number.isFinite(v));
  return nums.length ? nums.reduce((s, v) => s + v, 0) / nums.length : null;
};

/** Médias por técnica, na ordem base do Quadrado Latino. */
export function summarizeByTechnique(records) {
  return BASE_ORDER.map((technique) => {
    const rows = records.filter((r) => r.technique_applied === technique);
    return {
      technique,
      n: rows.length,
      taskTimeSec: mean(rows.map((r) => r.task_time_ms / 1000)),
      totalClicks: mean(rows.map((r) => r.total_clicks)),
      excessClicks: mean(rows.map((r) => r.excess_clicks_delay)),
      perceivedSpeed: mean(rows.map((r) => r.perceived_speed_likert)),
      estimatedSec: mean(rows.map((r) => r.estimated_time_sec)),
      satisfaction: mean(rows.map((r) => r.satisfaction_likert)),
      correctRate: rows.length ? rows.filter((r) => r.correct_product === true || r.correct_product === 1).length / rows.length : null,
    };
  });
}

/** Maior desvio do atraso entre todos os registros (RNF02). */
export function worstDeviation(records) {
  const values = records.map((r) => r.delay_max_deviation_ms).filter((v) => typeof v === 'number');
  return values.length ? Math.max(...values) : null;
}
