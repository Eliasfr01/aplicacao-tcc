import { useEffect, useRef } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import FilterSidebar from '../components/store/FilterSidebar';
import ProductCard from '../components/store/ProductCard';
import CartDrawer from '../components/store/CartDrawer';
import LoadingFeedback from '../components/loaders/LoadingFeedback';
import MissionCard from '../components/experiment/MissionCard';
import PostMissionSurvey from '../components/experiment/PostMissionSurvey';
import useShop from '../components/store/useShop';
import { GRID_COLUMNS, RESULTS_MIN_HEIGHT } from '../components/store/cardLayout';
import { useExperiment } from '../experiment/ExperimentContext';

const HEADER_HEIGHT = 64;

/**
 * Loja durante uma missão (Fases 2 a 5).
 * Recriada a cada missão (key no App), o que restaura carrinho e filtros padrão (RF09).
 */
export default function Shop() {
  const { phase, mission, missionIndex, technique, startMission, finishMission, submitSurvey } = useExperiment();
  const shop = useShop(technique);
  const resultsRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0); // RF09: cada missão começa no topo da página
  }, []);

  const apply = (filters) => {
    shop.setDraft(filters);
    // leva o participante ao início dos resultados para que veja o feedback da rodada
    const top = resultsRef.current ? resultsRef.current.getBoundingClientRect().top + window.scrollY - HEADER_HEIGHT - 16 : 0;
    if (window.scrollY > top) window.scrollTo(0, top);
    shop.applyFilters(filters);
  };

  const checkout = () => {
    finishMission({
      cartProductIds: shop.cart.map((p) => p.id),
      filtersApplied: shop.filterLog.current,
    });
    shop.setCartOpen(false);
  };

  const shopping = phase === 'shopping';

  return (
    <>
      <Header cartCount={shop.cart.length} onCartClick={() => shop.setCartOpen(true)} />

      <Box sx={{ bgcolor: 'primary.main', color: '#fff' }}>
        <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
          <Typography sx={{ fontSize: 14, fontWeight: 700, opacity: 0.9, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            Sua missão
          </Typography>
          <Typography sx={{ fontSize: { xs: 18, md: 22 }, fontWeight: 600, mt: 0.5, maxWidth: 820 }}>{mission.text}</Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '260px 1fr' }, gap: 4, alignItems: 'start' }}>
          <Box sx={{ position: { md: 'sticky' }, top: { md: HEADER_HEIGHT + 16 } }}>
            <FilterSidebar
              draft={shop.draft}
              applied={shop.applied}
              onDraftChange={shop.setDraft}
              onApply={apply}
              locked={shop.filterLoading}
            />
          </Box>

          <Box ref={resultsRef} component="section" aria-label="Produtos">
            <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="h5" component="h2">
                Nossos Produtos
              </Typography>
              {!shop.filterLoading && (
                <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
                  {shop.results.length} {shop.results.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
                </Typography>
              )}
            </Box>

            {shop.filterLoading ? (
              <LoadingFeedback technique={technique} area="grid" minHeight={RESULTS_MIN_HEIGHT} skeletonCount={6} />
            ) : shop.results.length === 0 ? (
              <Typography sx={{ color: 'text.secondary', py: 8, textAlign: 'center' }}>
                Nenhum produto encontrado com esses filtros.
              </Typography>
            ) : (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: `repeat(${GRID_COLUMNS.xs}, 1fr)`,
                    sm: `repeat(${GRID_COLUMNS.sm}, 1fr)`,
                    md: `repeat(${GRID_COLUMNS.md}, 1fr)`,
                  },
                  gap: 3,
                  rowGap: 5,
                }}
              >
                {shop.results.map((p) => (
                  <ProductCard key={p.id} product={p} status={shop.statusOf(p.id)} onAdd={shop.addToCart} />
                ))}
              </Box>
            )}
          </Box>
        </Box>
      </Container>
      <Footer />

      <CartDrawer
        open={shop.cartOpen && shopping}
        onClose={shop.closeCart}
        items={shop.cart}
        loading={shop.cartLoading}
        waitStartedAt={shop.cartWaitStart}
        technique={technique}
        onRemove={shop.removeFromCart}
        onCheckout={checkout}
      />

      <Snackbar open={Boolean(shop.notice)} autoHideDuration={4000} onClose={shop.clearNotice} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="error" variant="filled" onClose={shop.clearNotice}>
          {shop.notice}
        </Alert>
      </Snackbar>

      <MissionCard open={phase === 'mission-card'} mission={mission} onStart={startMission} />
      <PostMissionSurvey open={phase === 'survey'} missionIndex={missionIndex} onSubmit={submitSurvey} />
    </>
  );
}
