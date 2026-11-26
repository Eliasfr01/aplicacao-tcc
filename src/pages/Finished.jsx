import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { CheckCircleOutline as CheckCircleOutlineIcon } from '@mui/icons-material';
import Header from '../components/layout/Header';

/** Fase 6 (seção 5.6): agradecimento e acesso discreto à área do pesquisador. */
export default function Finished({ onOpenResearcher }) {
  return (
    <>
      <Header />
      <Container maxWidth="sm" sx={{ py: 12, textAlign: 'center' }}>
        <CheckCircleOutlineIcon color="primary" sx={{ fontSize: 72, mb: 2 }} />
        <Typography variant="h4" component="h1" sx={{ mb: 2 }}>
          Obrigado pela sua participação!
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: 17, lineHeight: 1.6 }}>
          Você concluiu todas as missões. Suas respostas foram registradas de forma anônima. Por favor, aguarde as
          orientações do pesquisador.
        </Typography>
      </Container>
      <Box sx={{ position: 'fixed', bottom: 12, right: 16 }}>
        <Button size="small" onClick={onOpenResearcher} sx={{ color: 'text.disabled', fontWeight: 400 }}>
          Área do pesquisador
        </Button>
      </Box>
    </>
  );
}

Finished.propTypes = { onOpenResearcher: PropTypes.func.isRequired };
