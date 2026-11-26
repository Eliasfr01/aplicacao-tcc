import PropTypes from 'prop-types';
import Button from '@mui/material/Button';
import { AddShoppingCartOutlined as AddShoppingCartIcon } from '@mui/icons-material';
import { Check as CheckIcon } from '@mui/icons-material';
import { CARD } from './cardLayout';

/**
 * Botão "Adicionar ao carrinho" com três estados (Etapa 2, item 6):
 * - idle: pronto para adicionar
 * - pending: requisição em andamento (técnicas não otimistas). Mantém a aparência
 *   de "idle" de propósito: o único feedback da espera deve ser a técnica da rodada.
 * - added: produto no carrinho. Na Optimistic UI esse estado aparece em 0 ms;
 *   nas demais técnicas, só depois dos 5.000 ms.
 */
export default function AddToCartButton({ status, onClick }) {
  const added = status === 'added';
  return (
    <Button
      fullWidth
      variant={added ? 'outlined' : 'contained'}
      color={added ? 'primary' : 'secondary'}
      startIcon={added ? <CheckIcon /> : <AddShoppingCartIcon />}
      onClick={onClick}
      sx={{ height: CARD.buttonHeight }}
    >
      {added ? 'Adicionado' : 'Adicionar ao carrinho'}
    </Button>
  );
}

AddToCartButton.propTypes = {
  status: PropTypes.oneOf(['idle', 'pending', 'added']).isRequired,
  onClick: PropTypes.func.isRequired,
};
