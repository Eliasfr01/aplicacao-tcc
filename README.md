# Aplicação experimental do TCC: loja virtual NexTech

Aplicação web do TCC **"Microinterações em lojas virtuais: impacto das estratégias de carregamento na percepção subjetiva do usuário"** (UFC Quixadá, 2026).

É uma loja virtual de tecnologia usada como instrumento de medição. O participante faz 6 missões de compra. Em cada uma, a filtragem e a inserção no carrinho sofrem um atraso controlado de 5 s, mostrado com uma das seis estratégias de carregamento. A ordem das estratégias segue o Quadrado Latino 6x6.

**Stack:** React 18 + JavaScript (ES6+, PropTypes) · Material UI v5 · Vite · Node.js

---

## Como rodar

Requisito: **Node.js 20.19 ou mais recente** (funciona com o Node 24 e o 26).

```bash
npm install        # uma vez, para instalar as dependências
npm run dev        # modo de desenvolvimento: http://localhost:5173
```

### No dia do experimento (recomendado)

Use a versão de produção. Ela é otimizada e mais estável para medir o tempo (RNF02/RNF05):

```bash
npm run build      # gera a pasta dist/
npm run preview    # serve a versão final em http://localhost:4173
```

Abra no **Google Chrome**, em tela cheia (F11). Use sempre o mesmo endereço e o mesmo navegador: os dados ficam salvos no `localStorage` desse navegador.

### Testes automáticos

```bash
npm test
```

Os testes conferem o Quadrado Latino contra a tabela da especificação, o catálogo (cada missão tem uma única resposta certa), o registro e a exportação.

---

## Roteiro do pesquisador

1. **Configuração:** digite o código do participante (`P01` a `P20`). A sequência do Quadrado Latino é sugerida automaticamente (P01→1 … P06→6, P07→1 …) e pode ser alterada. Clique em **Iniciar sessão**.
2. **Boas-vindas e termo:** o participante lê e clica em **Iniciar Teste**. O texto não menciona tempo de espera nem carregamento.
3. **6 missões:** cartão de missão → **Iniciar Missão** (o cronômetro começa) → filtra → adiciona ao carrinho → **Finalizar pedido** (o cronômetro para) → questionário de 3 perguntas → próxima missão.
4. **Fim:** tela de agradecimento. No canto inferior direito há um link discreto, **Área do pesquisador**, com o resumo da sessão e o download dos dados.

Na Área do pesquisador:
- **Sessão em andamento:** aparece quando há uma sessão incompleta, com download parcial.
- **Resumo geral:** médias por técnica de todas as sessões concluídas neste computador (tempo, cliques, cliques na espera, velocidade, estimativa, satisfação e % de produto certo), mais a conferência do atraso (RNF02). Os botões ali baixam **todas as sessões juntas** num único arquivo, que é o que vai para a análise.
- **Sessões realizadas:** lista de todas as sessões, da mais recente para a mais antiga. Ao clicar numa sessão, aparecem os resultados das 6 missões e os botões para baixar **só aquela sessão**.
- **Nova sessão:** prepara o próximo participante. Os dados concluídos ficam guardados.
- **Apagar dados salvos:** apaga todas as sessões e a sessão atual, mas pede confirmação. Baixe o CSV antes.

Se a página for recarregada por acidente:
- **durante uma missão:** ela recomeça pelo cartão de missão, e o campo `mission_restarts` registra isso;
- **durante o questionário:** o questionário volta, e o tempo já medido é mantido.

---

## Dados exportados

Os 11 primeiros campos são exatamente os do dicionário de dados (seção 6.2 da especificação):

| Campo | Descrição |
|---|---|
| `participant_id` | Código anônimo (P01…P20) |
| `latin_square_sequence` | Sequência do Quadrado Latino (1–6) |
| `mission_index` | Missão (1–6) |
| `technique_applied` | `blank`, `static`, `spinner`, `progress`, `optimistic`, `skeleton` |
| `task_time_ms` | Tempo de "Iniciar Missão" até "Finalizar pedido" (RF10) |
| `total_clicks` | Cliques durante toda a missão |
| `excess_clicks_delay` | Cliques durante as janelas de latência de 5 s |
| `perceived_speed_likert` | 1 = Muito lenta … 5 = Muito rápida |
| `estimated_time_sec` | Estimativa do participante, em segundos |
| `satisfaction_likert` | 1 = Muito insatisfeito … 5 = Muito satisfeito |
| `timestamp` | Fim da sessão (ISO 8601) |

Campos complementares, úteis para a análise e para comprovar o RNF02:

| Campo | Descrição |
|---|---|
| `mission_completed_at` | Fim desta missão (ISO 8601) |
| `filter_requests` / `cart_requests` | Quantas janelas de latência de cada tipo ocorreram |
| `first_filter_at_ms` / `first_cart_at_ms` | Instante da 1ª filtragem e da 1ª inserção, contado do início da missão |
| `delay_actual_mean_ms` | Duração real média das janelas (deve ficar em ~5000) |
| `delay_max_deviation_ms` | Maior desvio em relação a 5000 ms (RNF02: < 50) |
| `correct_product` | Se o produto da missão estava no carrinho (1/0) |
| `cart_product_ids` | Produtos no carrinho ao finalizar |
| `filters_applied` | Filtros aplicados, em ordem |
| `cart_closed_during_wait` | Vezes que o carrinho foi fechado com a inserção ainda em andamento |
| `mission_restarts` | Recomeços por recarregamento da página |

- **CSV:** usa vírgula e ponto decimal. Serve para R, Python, SPSS e Google Planilhas.
- **CSV (Excel pt-BR):** usa ponto e vírgula e vírgula decimal. Abre direto no Excel em português.

---

## Onde mudar cada coisa

| O quê | Arquivo |
|---|---|
| Atraso (5000 ms), passo da barra (100 ms), falha simulada | `src/config/experiment.js` |
| Texto das missões e produto correto de cada uma | `src/data/missions.js` |
| Catálogo (48 produtos e seus atributos) | `src/data/products.json` |
| Filtros específicos de cada categoria | `src/data/filterSchema.js` |
| Cores e fontes (extraídas do Figma) | `src/theme.js` |
| Texto de boas-vindas / termo | `src/pages/Welcome.jsx` |
| Perguntas do questionário | `src/components/experiment/PostMissionSurvey.jsx` |

**Fotos dos produtos:** por enquanto, cada categoria usa uma ilustração neutra. Para usar fotos reais:
1. Coloque os arquivos em `public/products/` (ex.: `gpu-01.webp`).
2. Acrescente ao produto em `products.json` o campo `"image": "products/gpu-01.webp"`.

**Demonstrar o rollback da Optimistic UI:** abra a aplicação com `?falha=1` no endereço (ex.: `http://localhost:4173/?falha=1`). Toda requisição falha, e a interface desfaz a ação e avisa o usuário. Nunca use esse parâmetro no experimento.

---

## Estrutura

```
src/
├── config/experiment.js        parâmetros do experimento
├── data/                       catálogo (JSON) e missões
├── experiment/
│   ├── ExperimentContext.jsx   orquestrador: fases, persistência, registros
│   ├── latinSquare.js          Quadrado Latino 6x6
│   ├── monitor.js              cronômetro e monitor de cliques
│   └── records.js              montagem dos registros exportados
├── services/
│   ├── api.js                  API simulada (filtrar, adicionar ao carrinho)
│   └── latency.js              injetor de latência (5000 ms medidos)
├── components/
│   ├── loaders/                os 6 padrões de feedback (um componente cada)
│   ├── store/                  cartão de produto, filtros, carrinho, useShop
│   ├── experiment/             cartão de missão e questionário
│   └── layout/                 cabeçalho e rodapé
└── pages/                      configuração, boas-vindas, loja, fim, área do pesquisador
```

---

## Decisões de implementação (para o texto do TCC)

- **Sem servidor separado.** A "API" é simulada no próprio navegador e responde após exatamente 5000 ms. Assim o atraso não sofre a variação da rede (RNF02). Nos testes, o desvio medido ficou abaixo de 1 ms. O Node.js é o ambiente de execução e de gerenciamento de pacotes (npm).
- **Filtros adaptáveis.** A categoria é de escolha única. Ao escolhê-la, aparecem os filtros específicos dela: memória e chipset (placas de vídeo); conexão e tipo (fones); tipo, iluminação e padrão (teclados); taxa de atualização e tamanho (monitores); formato, DPI e conexão (mouses); núcleos e soquete (processadores). O painel tem rolagem própria, e os botões ficam sempre visíveis.
- **Botão "Aplicar filtros".** O participante monta a seleção e aplica tudo de uma vez. Cada aplicação é uma microinteração crítica com uma janela de 5 s, então uma missão bem-sucedida tem 1 filtragem e 1 inserção no carrinho.
- **Nenhum sinal visual além da técnica.** Durante a espera, filtros e botões mantêm a aparência normal (não ficam acinzentados) e apenas ignoram o clique. Caso contrário, a condição "Tela em Branco" deixaria de ser ausência total de feedback.
- **Onde o feedback aparece:**
  - **Filtragem:** na área da grade de produtos.
  - **Inserção no carrinho:** a gaveta do carrinho abre e o feedback aparece dentro dela. O participante pode fechar a gaveta durante a espera: a inserção continua e, ao terminar, o contador e o botão do produto são atualizados. Cada fechamento durante a espera é registrado em `cart_closed_during_wait`. Na Optimistic UI, o item aparece na hora (0 ms), o botão muda para "Adicionado" e o contador sobe, enquanto a requisição de 5 s segue em segundo plano.
  - **Optimistic UI na filtragem:** o resultado aparece na hora, e a requisição de 5 s segue em segundo plano.
- **Cliques excedentes na Optimistic UI.** Como a interface não trava, os cliques durante a janela de 5 s incluem cliques produtivos (abrir o carrinho, finalizar). Vale considerar isso na análise de `excess_clicks_delay` dessa técnica.
- **Pergunta de estimativa.** A pergunta fala em "a espera pelo carregamento", no singular, embora cada missão tenha duas esperas de 5 s. A redação pode ser ajustada em `PostMissionSurvey.jsx`, se a orientadora preferir "cada carregamento".
- **Versão do Node.** A especificação cita 26.13.1 e o TCC cita 24.13.0. A aplicação funciona nas duas, então vale alinhar o texto com a versão instalada na máquina do laboratório (`node -v`).
