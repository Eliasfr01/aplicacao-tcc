import { useState } from 'react';
import PropTypes from 'prop-types';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';

/**
 * Janela de avaliação imediata (RF12, seção 5.4).
 * Três perguntas obrigatórias; o envio fica bloqueado enquanto faltar alguma resposta.
 * O modal não fecha com Esc nem com clique fora.
 */

function Likert({ id, label, value, onChange, minLabel, maxLabel, error }) {
  return (
    <Box component="fieldset" sx={{ border: 0, p: 0, m: 0, mb: 2.5 }}>
      <Typography component="legend" id={id} sx={{ fontSize: 16, fontWeight: 600, mb: 1 }}>
        {label}
      </Typography>
      <ToggleButtonGroup
        exclusive
        fullWidth
        value={value}
        onChange={(_, v) => v !== null && onChange(v)}
        aria-labelledby={id}
        color="primary"
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <ToggleButton
            key={n}
            value={n}
            sx={{
              fontSize: 18,
              fontWeight: 700,
              py: 0.75,
              borderColor: error ? 'error.main' : undefined,
              '&.Mui-selected': { bgcolor: 'primary.main', color: '#fff', '&:hover': { bgcolor: 'primary.dark' } },
            }}
          >
            {n}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.75 }}>
        <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>1 = {minLabel}</Typography>
        <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>5 = {maxLabel}</Typography>
      </Box>
    </Box>
  );
}

Likert.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.number,
  onChange: PropTypes.func.isRequired,
  minLabel: PropTypes.string.isRequired,
  maxLabel: PropTypes.string.isRequired,
  error: PropTypes.bool,
};

export default function PostMissionSurvey({ open, missionIndex, onSubmit }) {
  const [speed, setSpeed] = useState(null);
  const [seconds, setSeconds] = useState('');
  const [satisfaction, setSatisfaction] = useState(null);
  const [tried, setTried] = useState(false);

  const parsedSeconds = Number(String(seconds).replace(',', '.'));
  const secondsValid = seconds !== '' && Number.isFinite(parsedSeconds) && parsedSeconds >= 0 && parsedSeconds <= 600;
  const complete = speed !== null && satisfaction !== null && secondsValid;

  const submit = (e) => {
    e.preventDefault();
    setTried(true);
    if (!complete) return;
    onSubmit({
      perceivedSpeed: speed,
      estimatedSeconds: Math.round(parsedSeconds * 10) / 10,
      satisfaction,
    });
    setSpeed(null);
    setSeconds('');
    setSatisfaction(null);
    setTried(false);
  };

  return (
    <Dialog open={open} maxWidth="sm" fullWidth disableEscapeKeyDown aria-labelledby="survey-title">
      <DialogContent sx={{ p: { xs: 3, sm: 4 } }}>
        <Box component="form" onSubmit={submit} noValidate>
          <Typography sx={{ fontSize: 14, fontWeight: 700, color: 'primary.main', textTransform: 'uppercase', letterSpacing: 0.5, mb: 1 }}>
            Missão {missionIndex + 1} concluída
          </Typography>
          <Typography id="survey-title" sx={{ fontSize: 22, fontWeight: 700, mb: 0.5 }}>
            Conte como foi a sua experiência
          </Typography>
          <Typography sx={{ fontSize: 14, color: 'text.secondary', mb: 3 }}>
            Responda pensando apenas na missão que você acabou de fazer.
          </Typography>

          <Likert
            id="q-speed"
            label="1. Como você avalia a velocidade de resposta da loja nesta missão?"
            value={speed}
            onChange={setSpeed}
            minLabel="Muito lenta"
            maxLabel="Muito rápida"
            error={tried && speed === null}
          />

          <Box sx={{ mb: 1 }}>
            <Typography component="label" htmlFor="q-seconds" sx={{ display: 'block', fontSize: 16, fontWeight: 600, mb: 1 }}>
              2. Quanto tempo, em segundos, você acha que durou a espera pelo carregamento?
            </Typography>
            <TextField
              id="q-seconds"
              value={seconds}
              onChange={(e) => setSeconds(e.target.value.replace(/[^0-9.,]/g, ''))}
              inputProps={{ inputMode: 'decimal', 'aria-describedby': 'q-seconds-help' }}
              InputProps={{ endAdornment: <InputAdornment position="end">segundos</InputAdornment> }}
              placeholder="Ex.: 3"
              error={tried && !secondsValid}
              helperText={tried && !secondsValid ? 'Informe um número de segundos (pode ser 0).' : ' '}
              FormHelperTextProps={{ id: 'q-seconds-help' }}
              size="small"
              sx={{ width: 220 }}
            />
          </Box>

          <Likert
            id="q-satisfaction"
            label="3. Qual o seu nível de satisfação com a resposta visual da loja nesta missão?"
            value={satisfaction}
            onChange={setSatisfaction}
            minLabel="Muito insatisfeito"
            maxLabel="Muito satisfeito"
            error={tried && satisfaction === null}
          />

          {tried && !complete && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              Responda todas as perguntas para continuar.
            </Alert>
          )}
          <Button type="submit" variant="contained" size="large" fullWidth>
            Enviar respostas
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

PostMissionSurvey.propTypes = {
  open: PropTypes.bool.isRequired,
  missionIndex: PropTypes.number.isRequired,
  onSubmit: PropTypes.func.isRequired,
};
