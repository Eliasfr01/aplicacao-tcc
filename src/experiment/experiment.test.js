import { describe, expect, it } from 'vitest';
import { getTechniqueOrder, suggestSequence } from './latinSquare';
import { buildRecord, SPEC_FIELDS } from './records';
import missions from '../data/missions';
import products from '../data/products.json';
import { attributeFiltersFor, filterCatalog, PRICE_RANGES } from '../utils/catalog';
import filterSchema from '../data/filterSchema';
import { toCSV } from '../utils/exportData';

// Tabela da seção 6.1 da especificação, transcrita literalmente.
const SPEC_TABLE = [
  ['blank', 'static', 'spinner', 'progress', 'optimistic', 'skeleton'],
  ['static', 'spinner', 'progress', 'optimistic', 'skeleton', 'blank'],
  ['spinner', 'progress', 'optimistic', 'skeleton', 'blank', 'static'],
  ['progress', 'optimistic', 'skeleton', 'blank', 'static', 'spinner'],
  ['optimistic', 'skeleton', 'blank', 'static', 'spinner', 'progress'],
  ['skeleton', 'blank', 'static', 'spinner', 'progress', 'optimistic'],
];

describe('Quadrado Latino', () => {
  it('reproduz a tabela da especificação', () => {
    SPEC_TABLE.forEach((row, i) => expect(getTechniqueOrder(i + 1)).toEqual(row));
  });

  it('cada técnica aparece uma vez por linha e por coluna', () => {
    for (let col = 0; col < 6; col += 1) {
      const column = SPEC_TABLE.map((row) => row[col]);
      expect(new Set(column).size).toBe(6);
    }
  });

  it('rejeita sequência inválida', () => {
    expect(() => getTechniqueOrder(0)).toThrow();
    expect(() => getTechniqueOrder(7)).toThrow();
  });

  it('distribui P01..P20 de forma rotativa', () => {
    expect(suggestSequence('P01')).toBe(1);
    expect(suggestSequence('P06')).toBe(6);
    expect(suggestSequence('P07')).toBe(1);
    expect(suggestSequence('P20')).toBe(2);
  });
});

describe('Catálogo e missões', () => {
  it('tem pelo menos 24 produtos com campos obrigatórios e ids únicos', () => {
    expect(products.length).toBeGreaterThanOrEqual(24);
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
    products.forEach((p) => {
      expect(p.title && p.category && p.brand && p.specs.length).toBeTruthy();
      expect(p.price).toBeGreaterThan(0);
    });
  });

  it('o produto-alvo de cada missão existe', () => {
    missions.forEach((m) => expect(products.find((p) => p.id === m.targetId)).toBeDefined());
  });

  it('missão 2: o alvo é o único fone sem fio entre R$ 200 e R$ 400', () => {
    const list = filterCatalog({ category: 'Fones de Ouvido', brands: [], priceRange: '200-400', attrs: {} });
    const wireless = list.filter((p) => /sem fio/i.test(p.specs.join(' ')));
    expect(wireless.map((p) => p.id)).toEqual(['fone-01']);
  });

  it('missão 1: o alvo é a única placa MSI de 8 GB', () => {
    const list = filterCatalog({ category: 'Placas de Vídeo', brands: ['MSI'], priceRange: 'all', attrs: {} });
    expect(list.filter((p) => /8GB/.test(p.title)).map((p) => p.id)).toEqual(['gpu-01']);
  });

  // Cada missão tem uma combinação de filtros do painel que leva a um único produto: o alvo.
  const SOLUTIONS = {
    1: { category: 'Placas de Vídeo', brands: ['MSI'], priceRange: 'all', attrs: { memoria: ['8 GB'] } },
    2: { category: 'Fones de Ouvido', brands: [], priceRange: '200-400', attrs: { conexao: ['Sem fio (Bluetooth)'] } },
    3: { category: 'Teclados', brands: [], priceRange: 'all', attrs: { tipo: ['Mecânico'], iluminacao: ['RGB'], padrao: ['ABNT2'] } },
    4: { category: 'Monitores', brands: [], priceRange: 'all', attrs: { taxa: ['180 Hz'] } },
    5: { category: 'Mouses', brands: [], priceRange: 'all', attrs: { formato: ['Ergonômico vertical'], dpi: ['4000 DPI'] } },
    6: { category: 'Processadores', brands: [], priceRange: 'all', attrs: { nucleos: ['8 núcleos'], soquete: ['AM5'] } },
  };

  it.each(missions.map((m) => [m.index, m]))('missão %i: os filtros do painel levam só ao produto-alvo', (i, m) => {
    expect(filterCatalog(SOLUTIONS[i]).map((p) => p.id)).toEqual([m.targetId]);
  });

  it('todo produto tem valor para cada filtro específico da sua categoria', () => {
    products.forEach((p) => {
      filterSchema[p.category].forEach(({ key, order }) => {
        expect(p.attributes[key]).toBeDefined();
        expect(order).toContain(p.attributes[key]);
      });
    });
  });

  it('filtros específicos só aparecem com uma categoria escolhida', () => {
    expect(attributeFiltersFor(null)).toEqual([]);
    expect(attributeFiltersFor('Mouses').map((f) => f.key)).toEqual(['formato', 'dpi', 'conexao']);
  });

  it('faixas de preço não deixam produtos de fora', () => {
    products.forEach((p) => {
      const hits = PRICE_RANGES.filter((r) => r.id !== 'all' && p.price >= r.min && p.price <= r.max);
      expect(hits.length).toBe(1);
    });
  });
});

describe('Registro e exportação', () => {
  const record = buildRecord({
    session: { participantId: 'P01', sequence: 1 },
    missionIndex: 0,
    technique: 'blank',
    metrics: {
      taskTimeMs: 21543,
      totalClicks: 9,
      excessClicks: 2,
      windows: [
        { type: 'filter', startMs: 4000, actualMs: 5003.2 },
        { type: 'cart', startMs: 12000, actualMs: 5001.1 },
      ],
      completedAt: '2026-11-21T12:00:00.000Z',
      cartProductIds: ['gpu-01'],
      filtersApplied: ['categoria=Placas de Vídeo'],
      correctProduct: true,
    },
    answers: { perceivedSpeed: 2, estimatedSeconds: 7.5, satisfaction: 3 },
    restarts: 0,
  });

  it('contém todos os campos do dicionário de dados', () => {
    SPEC_FIELDS.forEach((f) => expect(record).toHaveProperty(f));
    expect(record.task_time_ms).toBe(21543);
    expect(record.excess_clicks_delay).toBe(2);
    expect(record.delay_max_deviation_ms).toBe(3.2);
  });

  it('gera CSV com cabeçalho na ordem da especificação', () => {
    const csv = toCSV([record]).replace('﻿', '');
    const [header, row] = csv.trim().split('\r\n');
    expect(header.startsWith(SPEC_FIELDS.join(','))).toBe(true);
    expect(row.startsWith('P01,1,1,blank,21543,9,2,2,7.5,3,')).toBe(true);
  });

  it('CSV para Excel usa ponto e vírgula e vírgula decimal', () => {
    const csv = toCSV([record], { excel: true });
    expect(csv).toContain('P01;1;1;blank;21543;9;2;2;7,5;3;');
  });
});
