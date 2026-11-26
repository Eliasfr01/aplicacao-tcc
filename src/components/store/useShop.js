import { useCallback, useRef, useState } from 'react';
import { TECHNIQUES } from '../../config/experiment';
import { api } from '../../services/api';
import { countEvent, hasOpenWindow } from '../../experiment/monitor';
import { CATALOG, DEFAULT_FILTERS, describeFilters, filterCatalog } from '../../utils/catalog';

/**
 * Estado e regras da loja durante uma missão.
 * O componente que usa este hook é recriado a cada missão (key = índice da missão),
 * o que zera carrinho e filtros automaticamente (RF09).
 *
 * Comportamento por técnica:
 * - Optimistic UI: filtro e carrinho mudam no instante do clique; a "requisição" de 5 s
 *   segue em segundo plano sem travar a interface. Se falhar, desfaz e avisa (rollback).
 * - Demais técnicas: a área afetada mostra o feedback da rodada durante os 5 s e só
 *   depois exibe o resultado.
 */
export default function useShop(technique) {
  const optimistic = technique === TECHNIQUES.OPTIMISTIC;

  const [draft, setDraft] = useState(DEFAULT_FILTERS);
  const [applied, setApplied] = useState(DEFAULT_FILTERS);
  const [results, setResults] = useState(CATALOG);
  const [filterLoading, setFilterLoading] = useState(false);

  const [cart, setCart] = useState([]); // produtos, na ordem em que entraram
  const [pendingIds, setPendingIds] = useState([]);
  const [cartWaitStart, setCartWaitStart] = useState(null); // performance.now() da inserção em andamento
  const [cartOpen, setCartOpen] = useState(false);
  const [notice, setNotice] = useState(null);

  const filterLog = useRef([]);
  const appliedRef = useRef(applied);
  appliedRef.current = applied;
  const resultsRef = useRef(results);
  resultsRef.current = results;

  const applyFilters = useCallback(
    async (next) => {
      if (filterLoading) return;
      filterLog.current.push(describeFilters(next));
      const previous = { filters: appliedRef.current, results: resultsRef.current };

      if (optimistic) {
        setApplied(next);
        setResults(filterCatalog(next));
        try {
          await api.filterProducts(next);
        } catch {
          setApplied(previous.filters);
          setDraft(previous.filters);
          setResults(previous.results);
          setNotice('Não foi possível aplicar os filtros. Tente novamente.');
        }
        return;
      }

      setFilterLoading(true);
      try {
        const list = await api.filterProducts(next);
        setApplied(next);
        setResults(list);
      } catch {
        setDraft(previous.filters);
        setNotice('Não foi possível aplicar os filtros. Tente novamente.');
      } finally {
        setFilterLoading(false);
      }
    },
    [filterLoading, optimistic],
  );

  const addToCart = useCallback(
    async (product) => {
      setCartOpen(true);
      if (cart.some((p) => p.id === product.id) || pendingIds.includes(product.id)) return;

      if (optimistic) {
        setCart((c) => [...c, product]);
        try {
          await api.addToCart(product);
        } catch {
          setCart((c) => c.filter((p) => p.id !== product.id));
          setNotice('Não foi possível adicionar o produto ao carrinho. Tente novamente.');
        }
        return;
      }

      setPendingIds((ids) => [...ids, product.id]);
      setCartWaitStart(performance.now());
      try {
        await api.addToCart(product);
        setCart((c) => [...c, product]);
      } catch {
        setNotice('Não foi possível adicionar o produto ao carrinho. Tente novamente.');
      } finally {
        setPendingIds((ids) => ids.filter((id) => id !== product.id));
      }
    },
    [cart, pendingIds, optimistic],
  );

  /** Fechar a gaveta é sempre permitido; se a inserção ainda estiver em andamento, fica registrado. */
  const closeCart = useCallback(() => {
    if (hasOpenWindow('cart')) countEvent('cartClosedDuringWait');
    setCartOpen(false);
  }, []);

  const removeFromCart = useCallback((id) => setCart((c) => c.filter((p) => p.id !== id)), []);

  const statusOf = useCallback(
    (id) => (pendingIds.includes(id) ? 'pending' : cart.some((p) => p.id === id) ? 'added' : 'idle'),
    [cart, pendingIds],
  );

  return {
    draft,
    setDraft,
    applied,
    results,
    filterLoading,
    applyFilters,
    cart,
    cartLoading: pendingIds.length > 0,
    cartWaitStart,
    cartOpen,
    setCartOpen,
    closeCart,
    addToCart,
    removeFromCart,
    statusOf,
    notice,
    clearNotice: () => setNotice(null),
    filterLog,
  };
}
