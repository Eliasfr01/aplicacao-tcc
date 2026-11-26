import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Download as DownloadIcon, ExpandMore as ExpandMoreIcon } from '@mui/icons-material';
import { DELAY_MS, TECHNIQUE_LABELS } from '../config/experiment';
import { loadArchive, useExperiment } from '../experiment/ExperimentContext';
import { groupSessions, summarizeByTechnique, worstDeviation } from '../experiment/summary';
import { download, fileStamp, toCSV, toJSON } from '../utils/exportData';

const fmt = (v, digits = 1) => (v === null || v === undefined ? '–' : v.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits }));
const dateTime = (iso) => (iso ? new Date(iso).toLocaleString('pt-BR') : '–');

function DownloadButtons({ records, prefix, size = 'medium' }) {
  const stamp = fileStamp();
  const disabled = !records.length;
  return (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      <Button size={size} variant="contained" startIcon={<DownloadIcon />} disabled={disabled} onClick={() => download(`${prefix}-${stamp}.csv`, toCSV(records), 'text/csv;charset=utf-8')}>
        CSV
      </Button>
      <Button size={size} variant="outlined" startIcon={<DownloadIcon />} disabled={disabled} onClick={() => download(`${prefix}-${stamp}-excel.csv`, toCSV(records, { excel: true }), 'text/csv;charset=utf-8')}>
        CSV (Excel pt-BR)
      </Button>
      <Button size={size} variant="outlined" startIcon={<DownloadIcon />} disabled={disabled} onClick={() => download(`${prefix}-${stamp}.json`, toJSON(records), 'application/json')}>
        JSON
      </Button>
    </Box>
  );
}

DownloadButtons.propTypes = { records: PropTypes.array.isRequired, prefix: PropTypes.string.isRequired, size: PropTypes.string };

/** Tabela das 6 missões de uma sessão. */
function MissionTable({ records }) {
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Missão</TableCell>
            <TableCell>Técnica</TableCell>
            <TableCell align="right">Tempo (s)</TableCell>
            <TableCell align="right">Cliques</TableCell>
            <TableCell align="right">Cliques na espera</TableCell>
            <TableCell align="right">Velocidade</TableCell>
            <TableCell align="right">Estimativa (s)</TableCell>
            <TableCell align="right">Satisfação</TableCell>
            <TableCell align="center">Produto certo</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {records.map((r) => (
            <TableRow key={r.mission_index}>
              <TableCell>{r.mission_index}</TableCell>
              <TableCell>{TECHNIQUE_LABELS[r.technique_applied]}</TableCell>
              <TableCell align="right">{fmt(r.task_time_ms / 1000)}</TableCell>
              <TableCell align="right">{r.total_clicks}</TableCell>
              <TableCell align="right">{r.excess_clicks_delay}</TableCell>
              <TableCell align="right">{r.perceived_speed_likert}</TableCell>
              <TableCell align="right">{fmt(r.estimated_time_sec)}</TableCell>
              <TableCell align="right">{r.satisfaction_likert}</TableCell>
              <TableCell align="center">{r.correct_product ? 'Sim' : 'Não'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

MissionTable.propTypes = { records: PropTypes.array.isRequired };

/** Médias por técnica considerando todas as sessões concluídas. */
function TechniqueSummary({ records }) {
  const rows = summarizeByTechnique(records);
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Técnica</TableCell>
            <TableCell align="right">N</TableCell>
            <TableCell align="right">Tempo médio (s)</TableCell>
            <TableCell align="right">Cliques</TableCell>
            <TableCell align="right">Cliques na espera</TableCell>
            <TableCell align="right">Velocidade (1–5)</TableCell>
            <TableCell align="right">Estimativa (s)</TableCell>
            <TableCell align="right">Satisfação (1–5)</TableCell>
            <TableCell align="right">Produto certo</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.technique}>
              <TableCell>{TECHNIQUE_LABELS[r.technique]}</TableCell>
              <TableCell align="right">{r.n}</TableCell>
              <TableCell align="right">{fmt(r.taskTimeSec)}</TableCell>
              <TableCell align="right">{fmt(r.totalClicks)}</TableCell>
              <TableCell align="right">{fmt(r.excessClicks)}</TableCell>
              <TableCell align="right">{fmt(r.perceivedSpeed, 2)}</TableCell>
              <TableCell align="right">{fmt(r.estimatedSec)}</TableCell>
              <TableCell align="right">{fmt(r.satisfaction, 2)}</TableCell>
              <TableCell align="right">{r.correctRate === null ? '–' : `${Math.round(r.correctRate * 100)}%`}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

TechniqueSummary.propTypes = { records: PropTypes.array.isRequired };

function DelayCheck({ records }) {
  const worst = worstDeviation(records);
  if (worst === null) return null;
  return (
    <Alert severity={worst < 50 ? 'success' : 'warning'} sx={{ mb: 2 }}>
      Maior desvio do atraso: {fmt(worst)} ms em relação aos {DELAY_MS} ms (RNF02 exige menos de 50 ms).
    </Alert>
  );
}

DelayCheck.propTypes = { records: PropTypes.array.isRequired };

/**
 * Seção administrativa (Fase 6, RF13):
 * - sessão em andamento (se houver), com download parcial;
 * - resumo geral com médias por técnica de todas as sessões concluídas e download conjunto;
 * - lista de todas as sessões concluídas, cada uma com seus resultados e download individual.
 */
export default function ResearcherArea({ onBack }) {
  const { session, records, phase, reset, clearAllData } = useExperiment();
  const [archive, setArchive] = useState(loadArchive);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const sessions = useMemo(() => groupSessions(archive), [archive]);
  const participants = [...new Set(archive.map((r) => r.participant_id))];
  const inProgress = session && phase !== 'finished';

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" component="h1">
          Área do pesquisador
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {onBack && (
            <Button variant="text" onClick={onBack}>
              Voltar
            </Button>
          )}
          <Button
            variant="contained"
            color="secondary"
            onClick={() => {
              reset();
              onBack?.();
            }}
          >
            Nova sessão
          </Button>
        </Box>
      </Box>

      {inProgress && (
        <Paper variant="outlined" sx={{ p: 3, mb: 4, borderColor: 'warning.light' }}>
          <Typography variant="h6" sx={{ mb: 0.5 }}>
            Sessão em andamento: {session.participantId} · Sequência {session.sequence}
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: 14, mb: 2 }}>
            {records.length} de 6 missões concluídas. Ela entra na lista abaixo quando a 6ª missão terminar.
          </Typography>
          {records.length > 0 && (
            <>
              <MissionTable records={records} />
              <Box sx={{ mt: 2 }}>
                <DownloadButtons records={records} prefix={`sessao-${session.participantId}-parcial`} size="small" />
              </Box>
            </>
          )}
        </Paper>
      )}

      <Paper variant="outlined" sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" sx={{ mb: 0.5 }}>
          Resumo geral
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: 14, mb: 2 }}>
          {sessions.length} sessão(ões) concluída(s) neste computador · {participants.length} participante(s) · {archive.length} registro(s)
        </Typography>
        {sessions.length === 0 ? (
          <Typography sx={{ color: 'text.secondary', py: 2 }}>Nenhuma sessão concluída ainda.</Typography>
        ) : (
          <>
            <DelayCheck records={archive} />
            <Typography sx={{ fontSize: 14, fontWeight: 700, mb: 1 }}>Médias por técnica (todas as sessões)</Typography>
            <TechniqueSummary records={archive} />
          </>
        )}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap', mt: 3 }}>
          <Box>
            <Typography sx={{ fontSize: 13, color: 'text.secondary', mb: 1 }}>Baixar todas as sessões juntas:</Typography>
            <DownloadButtons records={archive} prefix="experimento-todas-sessoes" />
          </Box>
          <Button color="error" disabled={!archive.length && !session} onClick={() => setConfirmClear(true)}>
            Apagar dados salvos
          </Button>
        </Box>
      </Paper>

      <Typography variant="h6" sx={{ mb: 1.5 }}>
        Sessões realizadas
      </Typography>
      {sessions.length === 0 && <Typography sx={{ color: 'text.secondary' }}>As sessões concluídas aparecerão aqui.</Typography>}
      {sessions.map((s, i) => {
        const correct = s.records.filter((r) => r.correct_product).length;
        return (
          <Accordion key={s.key} variant="outlined" defaultExpanded={i === 0} disableGutters sx={{ mb: 1, borderRadius: 2, '&:before': { display: 'none' } }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', width: '100%', pr: 1 }}>
                <Typography sx={{ fontWeight: 700, minWidth: 48 }}>{s.participantId}</Typography>
                <Chip size="small" label={`Sequência ${s.sequence}`} />
                <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>Concluída em {dateTime(s.finishedAt)}</Typography>
                <Box sx={{ flex: 1 }} />
                <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                  {s.records.length} missões · produto certo em {correct}/{s.records.length}
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <DelayCheck records={s.records} />
              <MissionTable records={s.records} />
              <Box sx={{ mt: 2 }}>
                <DownloadButtons records={s.records} prefix={`sessao-${s.participantId}`} size="small" />
              </Box>
            </AccordionDetails>
          </Accordion>
        );
      })}

      <Dialog open={confirmClear} onClose={() => setConfirmClear(false)}>
        <DialogTitle>Apagar todos os dados salvos?</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>
            Isso remove definitivamente deste navegador as {sessions.length} sessão(ões) concluída(s) ({archive.length} registros)
            {session ? ` e também a sessão atual (${session.participantId})` : ''}. Baixe o CSV antes. Para confirmar, digite{' '}
            <strong>APAGAR</strong>.
          </Typography>
          <TextField fullWidth value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmClear(false)}>Cancelar</Button>
          <Button
            color="error"
            disabled={confirmText !== 'APAGAR'}
            onClick={() => {
              clearAllData();
              setArchive([]);
              setConfirmClear(false);
              setConfirmText('');
              onBack?.(); // volta para a tela de nova sessão
            }}
          >
            Apagar
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

ResearcherArea.propTypes = { onBack: PropTypes.func };
