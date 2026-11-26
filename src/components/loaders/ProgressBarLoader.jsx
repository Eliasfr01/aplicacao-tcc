import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import { DELAY_MS, PROGRESS_STEP_MS } from '../../config/experiment';

/**
 * Estratégia 4: Barra de Progresso (seção 4.4).
 * LinearProgress determinado, alimentado por um contador a cada 100 ms.
 * O valor vem do tempo real decorrido (performance.now), e não de um contador de passos,
 * para que a barra fique sincronizada com os 5.000 ms mesmo se algum passo atrasar.
 *
 * `startedAt` (performance.now() do início da requisição) faz a barra continuar do ponto
 * certo se o componente for montado de novo no meio da espera, por exemplo quando o
 * participante fecha e reabre o carrinho.
 */
const percent = (start) => Math.min(100, ((performance.now() - start) / DELAY_MS) * 100);

export default function ProgressBarLoader({ minHeight, width = '60%', startedAt }) {
  const [start] = useState(() => startedAt ?? performance.now());
  const [value, setValue] = useState(() => percent(start));

  useEffect(() => {
    const id = setInterval(() => setValue(percent(start)), PROGRESS_STEP_MS);
    return () => clearInterval(id);
  }, [start]);

  return (
    <Box data-loader="progress" aria-busy="true" sx={{ minHeight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <LinearProgress
        variant="determinate"
        value={value}
        aria-label="Carregando"
        sx={{
          width,
          height: 8,
          borderRadius: 4,
          bgcolor: 'grey.200',
          // transição igual ao passo do contador: preenchimento contínuo, sem "saltos"
          '& .MuiLinearProgress-bar': { borderRadius: 4, transition: `transform ${PROGRESS_STEP_MS}ms linear` },
        }}
      />
    </Box>
  );
}

ProgressBarLoader.propTypes = {
  minHeight: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  startedAt: PropTypes.number,
};
