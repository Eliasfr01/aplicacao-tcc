import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import PropTypes from 'prop-types';
import { TOTAL_MISSIONS } from '../config/experiment';
import missions from '../data/missions';
import { getTechniqueOrder } from './latinSquare';
import { abortMission, finishMission as stopMonitor, startMission as startMonitor } from './monitor';
import { buildRecord } from './records';
import { load, remove, save } from '../utils/storage';

/**
 * Orquestrador experimental: controla as fases do fluxo (seção 5) e guarda tudo
 * no localStorage a cada mudança (RNF06).
 *
 * Fases: setup → welcome → mission-card → shopping → survey → (próxima missão) … → finished
 */

const SESSION_KEY = 'session';
const ARCHIVE_KEY = 'archive';

const initialState = {
  phase: 'setup',
  session: null, // { participantId, sequence, order, startedAt, finishedAt }
  missionIndex: 0,
  pending: null, // métricas da missão aguardando o questionário
  records: [],
  restarts: Array(TOTAL_MISSIONS).fill(0),
};

function init() {
  const saved = load(SESSION_KEY, null);
  if (!saved || !saved.session) return initialState;
  // Recarregamento no meio de uma missão: o cronômetro se perdeu, então a missão recomeça
  // pelo cartão de instrução e o recomeço fica registrado.
  if (saved.phase === 'shopping') {
    const restarts = [...saved.restarts];
    restarts[saved.missionIndex] += 1;
    return { ...saved, phase: 'mission-card', restarts };
  }
  return saved;
}

function reducer(state, action) {
  switch (action.type) {
    case 'START_SESSION':
      return {
        ...initialState,
        phase: 'welcome',
        session: {
          participantId: action.participantId,
          sequence: action.sequence,
          order: getTechniqueOrder(action.sequence),
          startedAt: new Date().toISOString(),
          finishedAt: null,
        },
      };
    case 'ACCEPT_TERMS':
      return { ...state, phase: 'mission-card' };
    case 'START_MISSION':
      return { ...state, phase: 'shopping' };
    case 'FINISH_MISSION':
      return { ...state, phase: 'survey', pending: action.metrics };
    case 'SUBMIT_SURVEY': {
      const records = [...state.records, action.record];
      const last = state.missionIndex + 1 >= TOTAL_MISSIONS;
      if (!last) {
        return { ...state, records, pending: null, missionIndex: state.missionIndex + 1, phase: 'mission-card' };
      }
      const { finishedAt } = action;
      return {
        ...state,
        records: records.map((r) => ({ ...r, timestamp: finishedAt })),
        pending: null,
        phase: 'finished',
        session: { ...state.session, finishedAt },
      };
    }
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

const ExperimentContext = createContext(null);

export function ExperimentProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, init);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    save(SESSION_KEY, state);
  }, [state]);

  useEffect(() => {
    if (state.phase !== 'shopping') abortMission();
  }, [state.phase]);

  const startSession = useCallback((participantId, sequence) => {
    dispatch({ type: 'START_SESSION', participantId, sequence: Number(sequence) });
  }, []);

  const acceptTerms = useCallback(() => dispatch({ type: 'ACCEPT_TERMS' }), []);

  const startMission = useCallback(() => {
    startMonitor(); // RF10: o cronômetro começa no clique em "Iniciar Missão"
    window.scrollTo(0, 0);
    dispatch({ type: 'START_MISSION' });
  }, []);

  /** Chamado no clique em "Finalizar pedido": para o cronômetro na hora (RF10). */
  const finishMission = useCallback(({ cartProductIds, filtersApplied }) => {
    const metrics = stopMonitor();
    const { missionIndex } = stateRef.current;
    dispatch({
      type: 'FINISH_MISSION',
      metrics: {
        ...metrics,
        completedAt: new Date().toISOString(),
        cartProductIds,
        filtersApplied,
        correctProduct: cartProductIds.includes(missions[missionIndex].targetId),
      },
    });
  }, []);

  const submitSurvey = useCallback((answers) => {
    const s = stateRef.current;
    const record = buildRecord({
      session: s.session,
      missionIndex: s.missionIndex,
      technique: s.session.order[s.missionIndex],
      metrics: s.pending,
      answers,
      restarts: s.restarts[s.missionIndex],
    });
    const last = s.missionIndex + 1 >= TOTAL_MISSIONS;
    if (!last) {
      dispatch({ type: 'SUBMIT_SURVEY', record });
      return;
    }
    // Fim da 6ª missão: os registros vão para o arquivo geral (todas as sessões) uma única vez,
    // aqui no envio do questionário, e não em um efeito que rodaria de novo a cada carregamento.
    const finishedAt = new Date().toISOString();
    const finalRecords = [...s.records, record].map((r) => ({ ...r, timestamp: finishedAt }));
    save(ARCHIVE_KEY, [...load(ARCHIVE_KEY, []), ...finalRecords]);
    dispatch({ type: 'SUBMIT_SURVEY', record, finishedAt });
  }, []);

  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  /** Apaga tudo deste navegador: o arquivo geral e a sessão atual (concluída ou em andamento). */
  const clearAllData = useCallback(() => {
    remove(ARCHIVE_KEY);
    remove(SESSION_KEY);
    dispatch({ type: 'RESET' });
  }, []);

  const value = useMemo(() => {
    const { session, missionIndex } = state;
    return {
      ...state,
      mission: missions[missionIndex],
      technique: session ? session.order[missionIndex] : null,
      startSession,
      acceptTerms,
      startMission,
      finishMission,
      submitSurvey,
      reset,
      clearAllData,
    };
  }, [state, startSession, acceptTerms, startMission, finishMission, submitSurvey, reset, clearAllData]);

  return <ExperimentContext.Provider value={value}>{children}</ExperimentContext.Provider>;
}

ExperimentProvider.propTypes = { children: PropTypes.node.isRequired };

export function useExperiment() {
  const ctx = useContext(ExperimentContext);
  if (!ctx) throw new Error('useExperiment deve ser usado dentro de <ExperimentProvider>.');
  return ctx;
}

export function loadArchive() {
  return load(ARCHIVE_KEY, []);
}

