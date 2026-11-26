import products from '../data/products.json';
import filterSchema from '../data/filterSchema';

export const PRICE_RANGES = [
  { id: 'all', label: 'Todos os preços', min: 0, max: Infinity },
  { id: 'ate-200', label: 'Até R$ 200', min: 0, max: 199.99 },
  { id: '200-400', label: 'R$ 200 a R$ 400', min: 200, max: 400 },
  { id: '400-1000', label: 'R$ 400 a R$ 1.000', min: 400.01, max: 1000 },
  { id: '1000-2000', label: 'R$ 1.000 a R$ 2.000', min: 1000.01, max: 2000 },
  { id: 'acima-2000', label: 'Acima de R$ 2.000', min: 2000.01, max: Infinity },
];

/**
 * Estado dos filtros:
 * - category: uma categoria (ou null = todas)
 * - brands: marcas marcadas
 * - priceRange: id da faixa de preço
 * - attrs: filtros específicos da categoria, ex.: { dpi: ['4000 DPI'], formato: [...] }
 */
export const DEFAULT_FILTERS = Object.freeze({ category: null, brands: [], priceRange: 'all', attrs: {} });

/** Ordem fixa de exibição, que intercala as categorias (igual para todos os participantes). */
function seededShuffle(list, seed) {
  const arr = [...list];
  let s = seed;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const CATALOG = seededShuffle(products, 20261121);

export const CATEGORIES = [...new Set(products.map((p) => p.category))];

export function countBy(list, key) {
  return list.reduce((acc, item) => {
    acc[item[key]] = (acc[item[key]] ?? 0) + 1;
    return acc;
  }, {});
}

const inCategory = (category) => (category ? products.filter((p) => p.category === category) : products);

/** Marcas disponíveis na categoria escolhida (todas, se nenhuma estiver escolhida). */
export function brandsFor(category) {
  return Object.entries(countBy(inCategory(category), 'brand'))
    .sort(([a], [b]) => a.localeCompare(b, 'pt-BR'))
    .map(([brand, count]) => ({ brand, count }));
}

/** Filtros específicos da categoria, com as opções existentes no catálogo e suas contagens. */
export function attributeFiltersFor(category) {
  if (!category || !filterSchema[category]) return [];
  const list = inCategory(category);
  return filterSchema[category].map(({ key, label, order }) => {
    const counts = {};
    list.forEach((p) => {
      const v = p.attributes?.[key];
      if (v) counts[v] = (counts[v] ?? 0) + 1;
    });
    const rank = (v) => (order.includes(v) ? order.indexOf(v) : order.length);
    const options = Object.keys(counts)
      .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, 'pt-BR'))
      .map((value) => ({ value, count: counts[value] }));
    return { key, label, options };
  });
}

/** Ao trocar de categoria, marcas e filtros específicos que não se aplicam são descartados. */
export function withCategory(filters, category) {
  const available = brandsFor(category).map((b) => b.brand);
  return {
    ...filters,
    category,
    brands: filters.brands.filter((b) => available.includes(b)),
    attrs: {},
  };
}

export function filterCatalog(filters) {
  const range = PRICE_RANGES.find((r) => r.id === filters.priceRange) ?? PRICE_RANGES[0];
  const attrs = Object.entries(filters.attrs ?? {}).filter(([, values]) => values.length);
  return CATALOG.filter(
    (p) =>
      (!filters.category || p.category === filters.category) &&
      (!filters.brands.length || filters.brands.includes(p.brand)) &&
      p.price >= range.min &&
      p.price <= range.max &&
      attrs.every(([key, values]) => values.includes(p.attributes?.[key])),
  );
}

const sameList = (x = [], y = []) => x.length === y.length && [...x].sort().join('|') === [...y].sort().join('|');

export function sameFilters(a, b) {
  const keys = new Set([...Object.keys(a.attrs ?? {}), ...Object.keys(b.attrs ?? {})]);
  return (
    (a.category ?? null) === (b.category ?? null) &&
    sameList(a.brands, b.brands) &&
    a.priceRange === b.priceRange &&
    [...keys].every((k) => sameList(a.attrs?.[k], b.attrs?.[k]))
  );
}

export function describeFilters(filters) {
  const parts = [];
  if (filters.category) parts.push(`categoria=${filters.category}`);
  if (filters.brands.length) parts.push(`marca=${filters.brands.join('+')}`);
  if (filters.priceRange !== 'all') parts.push(`preco=${filters.priceRange}`);
  Object.entries(filters.attrs ?? {}).forEach(([k, v]) => v.length && parts.push(`${k}=${v.join('+')}`));
  return parts.join(';') || 'sem filtros';
}

export function findProduct(id) {
  return products.find((p) => p.id === id);
}
