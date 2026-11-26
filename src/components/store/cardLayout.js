/**
 * Medidas compartilhadas entre o cartão de produto real e o seu esqueleto,
 * para que o Skeleton Screen respeite rigorosamente as dimensões finais (seção 4.6).
 */
export const CARD = {
  imageRadius: 12,
  gapAfterImage: 1.5, // unidades do tema (8 px)
  titleHeight: 44, // 2 linhas de 15 px
  specsHeight: 36, // 2 linhas de 13 px
  priceHeight: 28,
  installmentsHeight: 18,
  buttonHeight: 38,
};

/** Linha de item no carrinho (gaveta lateral). */
export const CART_ROW = {
  thumb: 72,
  height: 96,
};

export const GRID_COLUMNS = { xs: 1, sm: 2, md: 3 };

/**
 * Altura da área de resultados durante o carregamento: ocupa a parte visível da tela
 * abaixo do título, para que texto, spinner e barra fiquem centralizados no que o
 * participante está vendo.
 */
export const RESULTS_MIN_HEIGHT = 'calc(100vh - 220px)';
