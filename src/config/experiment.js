/**
 * Parâmetros do experimento (especificação, seções 4 e 6).
 * Altere aqui, e só aqui, se a metodologia mudar.
 */

/** Atraso controlado aplicado em cada microinteração crítica (RF06). */
export const DELAY_MS = 5000;

/** Intervalo de atualização da barra de progresso (seção 4.4: passos de 100 ms). */
export const PROGRESS_STEP_MS = 100;

/**
 * Probabilidade de falha simulada na API (0 a 1). Fica em 0 durante o experimento.
 * Serve só para demonstrar o rollback da Optimistic UI (seção 4.5).
 * Também pode ser ligada pela URL: ?falha=1
 */
export const SIMULATED_FAILURE_RATE = 0;

/** Identificadores das técnicas, iguais aos do dicionário de dados (seção 6.2). */
export const TECHNIQUES = {
  BLANK: 'blank',
  STATIC: 'static',
  SPINNER: 'spinner',
  PROGRESS: 'progress',
  OPTIMISTIC: 'optimistic',
  SKELETON: 'skeleton',
};

export const TECHNIQUE_LABELS = {
  blank: 'Tela em Branco',
  static: 'Texto Estático',
  spinner: 'Spinner',
  progress: 'Barra de Progresso',
  optimistic: 'Optimistic UI',
  skeleton: 'Skeleton Screen',
};

/** Ordem base da matriz 6x6 (sequência 1 da seção 6.1). */
export const BASE_ORDER = [
  TECHNIQUES.BLANK,
  TECHNIQUES.STATIC,
  TECHNIQUES.SPINNER,
  TECHNIQUES.PROGRESS,
  TECHNIQUES.OPTIMISTIC,
  TECHNIQUES.SKELETON,
];

export const TOTAL_MISSIONS = 6;
