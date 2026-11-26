import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { ScienceOutlined as ScienceOutlinedIcon } from '@mui/icons-material';
import { TECHNIQUE_LABELS } from '../config/experiment';
import { getTechniqueOrder, suggestSequence } from '../experiment/latinSquare';
import { loadArchive } from '../experiment/ExperimentContext';

/**
 * Fase 1 (seção 5.1): o pesquisador informa o código anônimo do participante e a
 * sequência do Quadrado Latino. Nenhum dado pessoal é pedido (RNF04).
 */
export default function ResearcherSetup({ onStart, onOpenData }) {
  const [participantId, setParticipantId] = useState('');
  const [sequence, setSequence] = useState('');

  const idValid = /^P\d{2,3}$/.test(participantId);
  const effectiveSequence = sequence || (idValid ? suggestSequence(participantId) : '');
  const order = useMemo(() => (effectiveSequence ? getTechniqueOrder(effectiveSequence) : []), [effectiveSequence]);
  const alreadyCollected = useMemo(
    () => idValid && loadArchive().some((r) => r.participant_id === participantId),
    [idValid, participantId],
  );

  const submit = (e) => {
    e.preventDefault();
    if (idValid && effectiveSequence) onStart(participantId, Number(effectiveSequence));
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper variant="outlined" sx={{ p: { xs: 3, sm: 5 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, color: 'primary.main' }}>
          <ScienceOutlinedIcon />
          <Typography sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: 13, letterSpacing: 0.6 }}>
            Uso exclusivo do pesquisador
          </Typography>
        </Box>
        <Typography variant="h5" sx={{ mb: 3 }}>
          Nova sessão experimental
        </Typography>

        <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <TextField
            label="Código do participante"
            value={participantId}
            onChange={(e) => setParticipantId(e.target.value.toUpperCase().replace(/\s/g, ''))}
            placeholder="P01"
            helperText={participantId && !idValid ? 'Use o formato P01, P02 … P20.' : 'Identificador anônimo.'}
            error={Boolean(participantId) && !idValid}
            autoFocus
          />
          <TextField
            select
            label="Sequência do Quadrado Latino"
            value={effectiveSequence}
            onChange={(e) => setSequence(e.target.value)}
            helperText={!sequence && idValid ? 'Sugerida a partir do código; pode ser alterada.' : ' '}
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <MenuItem key={n} value={n}>
                Sequência {n}
              </MenuItem>
            ))}
          </TextField>

          {order.length > 0 && (
            <Box>
              <Typography sx={{ fontSize: 13, color: 'text.secondary', mb: 1 }}>Técnica em cada missão:</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {order.map((t, i) => (
                  <Chip key={t} size="small" label={`${i + 1}. ${TECHNIQUE_LABELS[t]}`} />
                ))}
              </Box>
            </Box>
          )}

          {alreadyCollected && (
            <Alert severity="warning">Já existem dados salvos para {participantId}. Confira o código antes de continuar.</Alert>
          )}

          <Button type="submit" variant="contained" size="large" disabled={!idValid || !effectiveSequence}>
            Iniciar sessão
          </Button>
        </Box>
      </Paper>
      <Box sx={{ textAlign: 'center', mt: 2 }}>
        <Button variant="text" onClick={onOpenData}>
          Dados coletados
        </Button>
      </Box>
    </Container>
  );
}

ResearcherSetup.propTypes = { onStart: PropTypes.func.isRequired, onOpenData: PropTypes.func.isRequired };
