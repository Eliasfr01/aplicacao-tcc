import PropTypes from 'prop-types';
import Box from '@mui/material/Box';

/**
 * Estratégia 1: Página em Branco (seção 4.1).
 * A área afetada fica totalmente branca, sem animação nem mensagem.
 */
export default function BlankLoader({ minHeight }) {
  return <Box data-loader="blank" aria-busy="true" sx={{ minHeight, bgcolor: '#FFFFFF' }} />;
}

BlankLoader.propTypes = { minHeight: PropTypes.oneOfType([PropTypes.number, PropTypes.string]) };
