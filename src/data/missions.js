/**
 * Missões de compra (seção 5.2 da especificação).
 * A ordem do conteúdo das missões é fixa; o que varia entre participantes é a técnica
 * de carregamento aplicada em cada rodada (Quadrado Latino).
 *
 * Cada missão tem exatamente um produto correto no catálogo (targetId).
 * Os distratores estão comentados para facilitar a revisão.
 */
const missions = [
  {
    index: 1,
    title: 'Placa de vídeo',
    text: 'Encontre uma placa de vídeo da marca MSI com 8 GB de memória e adicione ao carrinho.',
    targetId: 'gpu-01', // distratores: ASUS e Gigabyte com 8 GB; MSI com 12 e 16 GB
  },
  {
    index: 2,
    title: 'Fone de ouvido',
    text: 'Encontre um fone de ouvido sem fio que custe entre R$ 200 e R$ 400 e adicione ao carrinho.',
    targetId: 'fone-01', // distratores: com fio na faixa; sem fio abaixo e acima da faixa
  },
  {
    index: 3,
    title: 'Teclado',
    text: 'Encontre um teclado mecânico com iluminação RGB e padrão ABNT2 e adicione ao carrinho.',
    targetId: 'tec-01', // distratores: mecânico RGB padrão US; membrana RGB ABNT2; mecânico luz branca ABNT2
  },
  {
    index: 4,
    title: 'Monitor',
    text: 'Encontre um monitor gamer com taxa de atualização acima de 144 Hz e adicione ao carrinho.',
    targetId: 'mon-02', // distratores: dois monitores de exatamente 144 Hz
  },
  {
    index: 5,
    title: 'Mouse',
    text: 'Encontre um mouse ergonômico vertical com sensor óptico de 4000 DPI e adicione ao carrinho.',
    targetId: 'mouse-01', // distrator: vertical de 1600 DPI
  },
  {
    index: 6,
    title: 'Processador',
    text: 'Encontre um processador de 8 núcleos compatível com o soquete AM5 e adicione ao carrinho.',
    targetId: 'cpu-03', // distratores: 8 núcleos AM4; 6 núcleos AM5
  },
];

export default missions;
