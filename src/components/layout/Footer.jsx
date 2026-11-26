import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { STORE_NAME } from './Header';

export default function Footer() {
  return (
    <Box component="footer" sx={{ borderTop: 1, borderColor: 'divider', mt: 8 }}>
      <Container maxWidth="lg" sx={{ py: 3, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
        <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>© 2026 {STORE_NAME}</Typography>
        <Typography sx={{ fontSize: 13, color: 'primary.main' }}>Termos e condições · Política de Privacidade</Typography>
      </Container>
    </Box>
  );
}
