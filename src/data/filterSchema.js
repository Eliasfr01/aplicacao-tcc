/**
 * Filtros específicos de cada categoria.
 * Aparecem no painel lateral quando a categoria é escolhida, como em lojas reais.
 * `key` é o campo em `attributes` de cada produto (products.json); `order` define a
 * ordem de exibição das opções (as que não estiverem listadas vão para o fim).
 */
const filterSchema = {
  'Placas de Vídeo': [
    { key: 'memoria', label: 'Memória', order: ['6 GB', '8 GB', '12 GB', '16 GB'] },
    { key: 'chipset', label: 'Chipset', order: ['NVIDIA GeForce', 'AMD Radeon'] },
  ],
  'Fones de Ouvido': [
    { key: 'conexao', label: 'Conexão', order: ['Sem fio (Bluetooth)', 'Com fio'] },
    { key: 'tipo', label: 'Tipo', order: ['Fone de ouvido', 'Headset gamer'] },
  ],
  Teclados: [
    { key: 'tipo', label: 'Tipo de teclado', order: ['Mecânico', 'Membrana'] },
    { key: 'iluminacao', label: 'Iluminação', order: ['RGB', 'Branca', 'Azul', 'Sem iluminação'] },
    { key: 'padrao', label: 'Padrão de teclas', order: ['ABNT2', 'US'] },
  ],
  Monitores: [
    { key: 'taxa', label: 'Taxa de atualização', order: ['75 Hz', '100 Hz', '144 Hz', '180 Hz'] },
    { key: 'tamanho', label: 'Tamanho da tela', order: ['24"', '27"'] },
  ],
  Mouses: [
    { key: 'formato', label: 'Formato', order: ['Tradicional', 'Ambidestro', 'Ergonômico vertical'] },
    { key: 'dpi', label: 'Resolução do sensor (DPI)', order: ['800 DPI', '1000 DPI', '1600 DPI', '4000 DPI', '6400 DPI', '8000 DPI', '12400 DPI', '26000 DPI'] },
    { key: 'conexao', label: 'Conexão', order: ['Com fio', 'Sem fio'] },
  ],
  Processadores: [
    { key: 'nucleos', label: 'Núcleos', order: ['4 núcleos', '6 núcleos', '8 núcleos', '10 núcleos', '20 núcleos'] },
    { key: 'soquete', label: 'Soquete', order: ['AM4', 'AM5', 'LGA 1700'] },
  ],
};

export default filterSchema;
