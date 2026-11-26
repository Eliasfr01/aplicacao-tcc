import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import AddToCartButton from './AddToCartButton';
import ProductIllustration from './ProductIllustration';
import { CARD } from './cardLayout';
import { formatPrice, installments } from '../../utils/format';

export default function ProductCard({ product, status, onAdd }) {
  return (
    <Box component="article" data-product-id={product.id} sx={{ display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          aspectRatio: '1 / 1',
          bgcolor: 'grey.100',
          borderRadius: `${CARD.imageRadius}px`,
          overflow: 'hidden',
          mb: CARD.gapAfterImage,
        }}
      >
        <ProductIllustration category={product.category} brand={product.brand} image={product.image} alt={product.title} />
      </Box>
      <Typography
        component="h3"
        sx={{
          fontSize: 15,
          fontWeight: 600,
          lineHeight: '22px',
          height: CARD.titleHeight,
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
        }}
        title={product.title}
      >
        {product.title}
      </Typography>
      <Box sx={{ height: CARD.specsHeight, mt: 0.5 }}>
        {product.specs.map((s) => (
          <Typography key={s} sx={{ fontSize: 13, lineHeight: '18px', color: 'text.secondary' }} noWrap>
            {s}
          </Typography>
        ))}
      </Box>
      <Typography sx={{ fontSize: 20, fontWeight: 700, color: 'primary.main', lineHeight: `${CARD.priceHeight}px`, mt: 1 }}>
        {formatPrice(product.price)}
      </Typography>
      <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: `${CARD.installmentsHeight}px`, mb: 1.5 }}>
        {installments(product.price)}
      </Typography>
      <AddToCartButton status={status} onClick={() => onAdd(product)} />
    </Box>
  );
}

ProductCard.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    brand: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    specs: PropTypes.arrayOf(PropTypes.string).isRequired,
    image: PropTypes.string,
  }).isRequired,
  status: PropTypes.oneOf(['idle', 'pending', 'added']).isRequired,
  onAdd: PropTypes.func.isRequired,
};
