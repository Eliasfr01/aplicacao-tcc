import { createTheme } from '@mui/material/styles';

// Cores e tipografia extraídas do protótipo no Figma ("Protótipo loja virtual - portifólio").
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#0195FF', dark: '#0077D1', light: '#4DB3FF', contrastText: '#FFFFFF' },
    secondary: { main: '#0B4F8A', contrastText: '#FFFFFF' },
    text: { primary: '#1E2939', secondary: '#5B6472' },
    background: { default: '#FFFFFF', paper: '#FFFFFF' },
    divider: '#E4E8EE',
    grey: { 100: '#F1F4F9', 200: '#E4E8EE' },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Figtree", "Segoe UI", Roboto, Arial, sans-serif',
    h1: { fontFamily: '"Montserrat", sans-serif', fontWeight: 700 },
    h2: { fontFamily: '"Montserrat", sans-serif', fontWeight: 700 },
    h3: { fontFamily: '"Montserrat", sans-serif', fontWeight: 700 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999, paddingInline: 20 } },
    },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: 12 } } },
    MuiCheckbox: { defaultProps: { size: 'small' } },
    MuiRadio: { defaultProps: { size: 'small' } },
  },
});

export default theme;
