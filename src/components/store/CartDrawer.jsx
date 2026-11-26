import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { Close as CloseIcon } from '@mui/icons-material';
import { DeleteOutline as DeleteOutlineIcon } from '@mui/icons-material';
import { ShoppingBagOutlined as ShoppingBagOutlinedIcon } from '@mui/icons-material';
import LoadingFeedback from '../loaders/LoadingFeedback';
import ProductIllustration from './ProductIllustration';
import { CART_ROW } from './cardLayout';
import { formatPrice } from '../../utils/format';
import { TECHNIQUES } from '../../config/experiment';

function CartRow({ product, onRemove }) {
  return (
    <Box data-cart-item={product.id} sx={{ display: 'flex', gap: 2, alignItems: 'center', height: CART_ROW.height }}>
      <Box sx={{ width: CART_ROW.thumb, height: CART_ROW.thumb, bgcolor: 'grey.100', borderRadius: 2, flexShrink: 0, overflow: 'hidden' }}>
        <ProductIllustration category={product.category} image={product.image} alt={product.title} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 600, lineHeight: '20px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {product.title}
        </Typography>
        <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>Quantidade: 1</Typography>
        <Typography sx={{ fontSize: 16, fontWeight: 700, color: 'primary.main' }}>{formatPrice(product.price)}</Typography>
      </Box>
      <IconButton aria-label={`Remover ${product.title}`} onClick={() => onRemove(product.id)} size="small">
        <DeleteOutlineIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}

CartRow.propTypes = { product: PropTypes.object.isRequired, onRemove: PropTypes.func.isRequired };

/**
 * Gaveta lateral do carrinho (RF03, RF05; Etapa 1 item 6).
 * Ao adicionar um produto, a gaveta abre e o feedback da rodada aparece dentro dela.
 * A gaveta pode ser fechada a qualquer momento, inclusive durante a espera: a inserção continua
 * em andamento e, ao terminar, o contador do carrinho e o botão do produto são atualizados.
 * Durante a espera, "Finalizar pedido" mantém a aparência normal e só ignora o clique.
 */
export default function CartDrawer({ open, onClose, items, loading, waitStartedAt, technique, onRemove, onCheckout }) {
  const subtotal = items.reduce((s, p) => s + p.price, 0);
  // na Optimistic UI nada fica bloqueado; nas demais, a gaveta espera a resposta
  const busy = loading && technique !== TECHNIQUES.OPTIMISTIC;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: { xs: '100%', sm: 420 }, display: 'flex', flexDirection: 'column' } }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', px: 3, py: 2 }}>
        <ShoppingBagOutlinedIcon color="primary" sx={{ mr: 1 }} />
        <Typography sx={{ fontSize: 20, fontWeight: 700, flex: 1 }}>Seu carrinho</Typography>
        <IconButton onClick={onClose} aria-label="Fechar carrinho">
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider />

      <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2 }}>
        {busy ? (
          <LoadingFeedback technique={technique} area="cart" minHeight={240} skeletonCount={items.length + 1} startedAt={waitStartedAt ?? undefined} />
        ) : items.length === 0 ? (
          <Typography sx={{ color: 'text.secondary', textAlign: 'center', mt: 6 }}>Seu carrinho está vazio.</Typography>
        ) : (
          items.map((p) => <CartRow key={p.id} product={p} onRemove={onRemove} />)
        )}
      </Box>

      <Divider />
      <Box sx={{ px: 3, py: 2.5 }}>
        <Typography sx={{ fontSize: 16, fontWeight: 700, mb: 1.5 }}>Resumo</Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, mb: 0.5 }}>
          <span>Subtotal ({items.length} {items.length === 1 ? 'item' : 'itens'})</span>
          <span>{formatPrice(subtotal)}</span>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, mb: 1, color: 'text.secondary' }}>
          <span>Frete</span>
          <span>Grátis</span>
        </Box>
        <Divider sx={{ mb: 1 }} />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, mb: 2 }}>
          <span>Total</span>
          <span>{formatPrice(subtotal)}</span>
        </Box>
        <Button variant="contained" size="large" fullWidth onClick={() => !busy && onCheckout()} disabled={items.length === 0}>
          Finalizar pedido
        </Button>
      </Box>
    </Drawer>
  );
}

CartDrawer.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  items: PropTypes.arrayOf(PropTypes.object).isRequired,
  loading: PropTypes.bool.isRequired,
  waitStartedAt: PropTypes.number,
  technique: PropTypes.string.isRequired,
  onRemove: PropTypes.func.isRequired,
  onCheckout: PropTypes.func.isRequired,
};
