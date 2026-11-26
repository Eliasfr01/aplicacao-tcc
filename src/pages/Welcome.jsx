import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { Memory as MemoryIcon } from '@mui/icons-material';
import { Headphones as HeadphonesIcon } from '@mui/icons-material';
import { DesktopWindowsOutlined as DesktopWindowsOutlinedIcon } from '@mui/icons-material';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

const TILES = [
  { title: 'Hardware', Icon: MemoryIcon, from: '#04111F', to: '#0B4F8A' },
  { title: 'Periféricos', Icon: HeadphonesIcon, from: '#06182B', to: '#0A6FC2' },
  { title: 'Setup em Geral', Icon: DesktopWindowsOutlinedIcon, from: '#081A30', to: '#0195FF' },
];

/**
 * Página inicial com boas-vindas e termo (Fase 1).
 * O texto não revela o que está sendo medido (tempo de espera / carregamento),
 * para não direcionar a atenção do participante (seção 2.5 do TCC).
 */
export default function Welcome({ onAccept }) {
  return (
    <>
      <Header />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
        {TILES.map(({ title, Icon, from, to }) => (
          <Box
            key={title}
            sx={{
              height: { xs: 160, md: 300 },
              background: `radial-gradient(circle at 70% 30%, ${to} 0%, ${from} 75%)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1.5,
              color: '#fff',
            }}
          >
            <Icon sx={{ fontSize: 56, opacity: 0.85 }} />
            <Typography sx={{ fontSize: 30, fontWeight: 600, letterSpacing: 4 }}>{title}</Typography>
          </Box>
        ))}
      </Box>

      <Container maxWidth="md" sx={{ py: { xs: 6, md: 9 } }}>
        <Typography variant="h2" sx={{ fontSize: { xs: 40, md: 56 }, mb: 5 }}>
          Bem-vindo(a)!
        </Typography>
        <Box sx={{ fontSize: 16, lineHeight: 1.7, color: 'text.primary', '& p': { mt: 0, mb: 2 } }}>
          <p>
            <strong>Seja muito bem-vindo(a) ao Teste de Usabilidade!</strong>
            <br />
            Gostaríamos de convidar você a usar a nossa loja virtual. Você vai realizar algumas missões de compra simples,
            como encontrar produtos e adicioná-los ao carrinho, e responder a algumas perguntas rápidas depois de cada uma.
            Não existem respostas certas ou erradas: quem está sendo avaliada é a loja, e não você. A sua opinião é
            fundamental para a nossa pesquisa!
          </p>
          <p>
            Sua privacidade é a nossa prioridade. Todos os dados coletados por meio das suas respostas são completamente
            anônimos, sem qualquer coleta de informações pessoais que possam identificá-lo(a), em rigoroso cumprimento à{' '}
            <strong>Lei Geral de Proteção de Dados (LGPD – Lei nº 13.709/2018)</strong>. Além disso, por se tratar apenas da
            interação com uma loja virtual seguida de um formulário de avaliação, este estudo apresenta risco mínimo,
            estando enquadrado nas diretrizes éticas da Resolução nº 466/2012 do Conselho Nacional de Saúde (CNS).
          </p>
          <p>
            Ao clicar no botão <strong>&quot;Iniciar Teste&quot;</strong> abaixo, você confirma que leu as informações e
            consente livremente em participar desta pesquisa.
          </p>
        </Box>
        <Box sx={{ textAlign: 'center', mt: 5 }}>
          <Button variant="contained" size="large" onClick={onAccept} sx={{ px: 6 }}>
            Iniciar Teste
          </Button>
        </Box>
      </Container>
      <Footer />
    </>
  );
}

Welcome.propTypes = { onAccept: PropTypes.func.isRequired };
