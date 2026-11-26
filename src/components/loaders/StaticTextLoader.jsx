import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

/**
 * Estratégia 2: Texto Estático (seção 4.2).
 * Mensagem fixa e centralizada, em tom neutro, sem nenhuma animação.
 */
export default function StaticTextLoader({ minHeight }) {
  return (
    <Box data-loader="static" aria-busy="true" sx={{ minHeight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Typography sx={{ fontSize: 18, color: 'text.secondary' }}>Carregando...</Typography>
    </Box>
  );
}

StaticTextLoader.propTypes = { minHeight: PropTypes.oneOfType([PropTypes.number, PropTypes.string]) };
