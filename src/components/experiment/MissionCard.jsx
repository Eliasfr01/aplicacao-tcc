import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Typography from '@mui/material/Typography';
import { FlagOutlined as FlagOutlinedIcon } from '@mui/icons-material';
import { TOTAL_MISSIONS } from '../../config/experiment';

/**
 * Cartão de Missão (RF08). O cronômetro só começa no clique em "Iniciar Missão".
 * Não pode ser fechado de outra forma.
 */
export default function MissionCard({ open, mission, onStart }) {
  return (
    <Dialog open={open} maxWidth="sm" fullWidth disableEscapeKeyDown aria-labelledby="mission-title">
      <DialogContent sx={{ p: { xs: 3, sm: 5 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'primary.main', mb: 2 }}>
          <FlagOutlinedIcon fontSize="small" />
          <Typography sx={{ fontSize: 14, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' }}>
            Missão {mission.index} de {TOTAL_MISSIONS}
          </Typography>
        </Box>
        <Typography id="mission-title" sx={{ fontSize: 24, fontWeight: 700, lineHeight: 1.3, mb: 2 }}>
          {mission.text}
        </Typography>
        <Box sx={{ bgcolor: 'grey.100', borderRadius: 2, p: 2, mb: 4 }}>
          <Typography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.6 }}>
            Use os filtros da loja para encontrar o produto. Depois de adicioná-lo, abra o carrinho e clique em{' '}
            <strong>Finalizar pedido</strong>.
          </Typography>
        </Box>
        <Button variant="contained" size="large" fullWidth onClick={onStart} autoFocus>
          Iniciar Missão
        </Button>
      </DialogContent>
    </Dialog>
  );
}

MissionCard.propTypes = {
  open: PropTypes.bool.isRequired,
  mission: PropTypes.shape({ index: PropTypes.number.isRequired, text: PropTypes.string.isRequired }).isRequired,
  onStart: PropTypes.func.isRequired,
};
