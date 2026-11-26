import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';

/**
 * Estratégia 3: Spinner (seção 4.3).
 * CircularProgress do MUI em rotação contínua, centralizado na área atualizada.
 */
export default function SpinnerLoader({ minHeight }) {
  return (
    <Box data-loader="spinner" aria-busy="true" sx={{ minHeight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <CircularProgress size={48} thickness={4} aria-label="Carregando" />
    </Box>
  );
}

SpinnerLoader.propTypes = { minHeight: PropTypes.oneOfType([PropTypes.number, PropTypes.string]) };
