const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const formatPrice = (value) => brl.format(value);

/** "12x de R$ 166,66 sem juros", como em lojas reais (validade ecológica, RNF01). */
export function installments(value, max = 10) {
  const n = value >= 1000 ? max : value >= 300 ? 5 : value >= 100 ? 2 : 1;
  if (n === 1) return 'à vista no Pix ou cartão';
  return `ou ${n}x de ${brl.format(value / n)} sem juros`;
}
