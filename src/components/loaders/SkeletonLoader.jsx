import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import { CARD, CART_ROW, GRID_COLUMNS } from '../store/cardLayout';

/**
 * Estratégia 6: Skeleton Screen (seção 4.6).
 * Silhuetas cinzas com efeito de onda (shimmer) nas mesmas dimensões dos elementos reais:
 * - variant "grid": cartões de produto (imagem, título, especificações, preço, botão)
 * - variant "cart": linhas de item da gaveta do carrinho
 */

function SkeletonCard() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      <Skeleton variant="rounded" animation="wave" sx={{ width: '100%', height: 'auto', aspectRatio: '1 / 1', borderRadius: `${CARD.imageRadius}px`, mb: CARD.gapAfterImage }} />
      <Box sx={{ height: CARD.titleHeight }}>
        <Skeleton animation="wave" sx={{ fontSize: 15 }} width="95%" />
        <Skeleton animation="wave" sx={{ fontSize: 15 }} width="70%" />
      </Box>
      <Box sx={{ height: CARD.specsHeight, mt: 0.5 }}>
        <Skeleton animation="wave" sx={{ fontSize: 13 }} width="60%" />
        <Skeleton animation="wave" sx={{ fontSize: 13 }} width="50%" />
      </Box>
      <Skeleton animation="wave" width="45%" height={CARD.priceHeight} sx={{ mt: 1 }} />
      <Skeleton animation="wave" width="65%" height={CARD.installmentsHeight} sx={{ mb: 1.5 }} />
      <Skeleton variant="rounded" animation="wave" height={CARD.buttonHeight} sx={{ borderRadius: 999 }} />
    </Box>
  );
}

function SkeletonCartRow() {
  return (
    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', height: CART_ROW.height }}>
      <Skeleton variant="rounded" animation="wave" width={CART_ROW.thumb} height={CART_ROW.thumb} sx={{ borderRadius: 2, flexShrink: 0 }} />
      <Box sx={{ flex: 1 }}>
        <Skeleton animation="wave" width="90%" />
        <Skeleton animation="wave" width="60%" />
        <Skeleton animation="wave" width="35%" height={26} />
      </Box>
    </Box>
  );
}

export default function SkeletonLoader({ variant, count }) {
  if (variant === 'cart') {
    return (
      <Box data-loader="skeleton" aria-busy="true">
        {Array.from({ length: count }).map((_, i) => (
          <SkeletonCartRow key={i} />
        ))}
      </Box>
    );
  }
  return (
    <Box
      data-loader="skeleton"
      aria-busy="true"
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: `repeat(${GRID_COLUMNS.xs}, 1fr)`,
          sm: `repeat(${GRID_COLUMNS.sm}, 1fr)`,
          md: `repeat(${GRID_COLUMNS.md}, 1fr)`,
        },
        gap: 3,
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </Box>
  );
}

SkeletonLoader.propTypes = {
  variant: PropTypes.oneOf(['grid', 'cart']).isRequired,
  count: PropTypes.number.isRequired,
};
