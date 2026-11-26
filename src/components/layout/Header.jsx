import PropTypes from 'prop-types';
import AppBar from '@mui/material/AppBar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { ShoppingBagOutlined as ShoppingBagOutlinedIcon } from '@mui/icons-material';

export const STORE_NAME = 'NexTech';

export function Logo() {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box component="img" src="./favicon.svg" alt="" sx={{ width: 28, height: 28 }} />
      <Typography sx={{ fontWeight: 800, fontSize: 18, letterSpacing: 0.4, color: 'text.primary' }}>{STORE_NAME}</Typography>
    </Box>
  );
}

const NAV = ['Hardware', 'Periféricos', 'Monitores', 'Áudio'];

/** Barra superior com logotipo e ícone do carrinho com contador (Etapa 1, item 3). */
export default function Header({ cartCount, onCartClick }) {
  return (
    <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: 64, gap: 4 }}>
          <Logo />
          <Box component="nav" sx={{ display: { xs: 'none', md: 'flex' }, gap: 3 }}>
            {NAV.map((item) => (
              <Typography key={item} sx={{ fontSize: 14, color: 'text.secondary' }}>
                {item}
              </Typography>
            ))}
          </Box>
          <Box sx={{ flex: 1 }} />
          {onCartClick && (
            <IconButton
              onClick={onCartClick}
              aria-label={`Abrir carrinho, ${cartCount} ${cartCount === 1 ? 'item' : 'itens'}`}
              sx={{ border: 1, borderColor: 'divider', width: 44, height: 44 }}
            >
              <Badge badgeContent={cartCount} color="primary" showZero={false}>
                <ShoppingBagOutlinedIcon sx={{ color: 'primary.main' }} />
              </Badge>
            </IconButton>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}

Header.propTypes = {
  cartCount: PropTypes.number,
  onCartClick: PropTypes.func,
};
