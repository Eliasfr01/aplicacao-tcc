import { describe, expect, it } from 'vitest';
import { groupSessions, summarizeByTechnique, worstDeviation } from './summary';

const rec = (pid, ts, mission, technique, extra = {}) => ({
  participant_id: pid,
  latin_square_sequence: 1,
  mission_index: mission,
  technique_applied: technique,
  task_time_ms: 10000,
  total_clicks: 4,
  excess_clicks_delay: 1,
  perceived_speed_likert: 3,
  estimated_time_sec: 5,
  satisfaction_likert: 4,
  timestamp: ts,
  correct_product: true,
  delay_max_deviation_ms: 1,
  ...extra,
});

describe('Resumo das sessões', () => {
  const archive = [
    rec('P01', '2026-11-21T10:00:00.000Z', 2, 'static'),
    rec('P01', '2026-11-21T10:00:00.000Z', 1, 'blank', { task_time_ms: 20000, correct_product: false }),
    rec('P02', '2026-11-21T11:00:00.000Z', 1, 'blank', { delay_max_deviation_ms: 7.5 }),
    rec('P01', '2026-11-21T12:00:00.000Z', 1, 'blank'), // mesmo código, outra sessão
  ];

  it('separa sessões por participante e horário, da mais recente para a mais antiga', () => {
    const sessions = groupSessions(archive);
    expect(sessions.map((s) => s.participantId)).toEqual(['P01', 'P02', 'P01']);
    expect(sessions[2].records.map((r) => r.mission_index)).toEqual([1, 2]);
  });

  it('calcula as médias por técnica com todas as sessões', () => {
    const blank = summarizeByTechnique(archive).find((r) => r.technique === 'blank');
    expect(blank.n).toBe(3);
    expect(blank.taskTimeSec).toBeCloseTo(40 / 3);
    expect(blank.correctRate).toBeCloseTo(2 / 3);
    const skeleton = summarizeByTechnique(archive).find((r) => r.technique === 'skeleton');
    expect(skeleton.n).toBe(0);
    expect(skeleton.taskTimeSec).toBeNull();
  });

  it('encontra o maior desvio do atraso', () => {
    expect(worstDeviation(archive)).toBe(7.5);
    expect(worstDeviation([])).toBeNull();
  });
});
