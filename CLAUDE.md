# Contexto do projeto (para o Claude)

Aplicação experimental do TCC de José Elias Farias Rocha (Ciência da Computação, UFC Quixadá, orientadora Prof.ª Dr.ª Andréia Libório Sampaio): "Microinterações em lojas virtuais: impacto das estratégias de carregamento na percepção subjetiva do usuário".

Fontes de verdade, nesta ordem:
1. `docs/especificacao.pdf`: Especificação de Requisitos e Fluxo Operacional (RF01–RF13, RNF01–RNF06, seções 4–7).
2. `docs/tcc.pdf`: capítulo 4 (metodologia).
3. Figma "Protótipo loja virtual - portifólio": só para a identidade visual. A Figura 10 do TCC é uma versão antiga e deve ser ignorada.

## Stack (não trocar sem pedir)
- React 18 + JavaScript (ES6+), com PropTypes em todos os componentes. Sem TypeScript.
- Material UI **v5**: o TCC cita v5. Importe ícones com named imports de `@mui/icons-material`, porque o import por caminho quebra no Vite 8.
- Vite 8, Vitest. Sem back-end: a API é simulada em `src/services/api.js`.
- Textos da interface em português do Brasil.

## Decisões já tomadas com o autor
- **Tempo da tarefa:** conforme a RF10, de "Iniciar Missão" até "Finalizar pedido".
- **Termo de boas-vindas:** não pode revelar que tempo de espera ou carregamento estão sendo avaliados.
- **Filtros:** ficam em painel lateral à esquerda, com rolagem própria e botão "Aplicar filtros" sempre visível (pedido do autor).
- **Filtros adaptáveis:** a categoria é de escolha única e revela filtros específicos (`src/data/filterSchema.js` + `attributes` em products.json). Toda missão precisa ser resolvível pelos filtros do painel (há teste).
- **Carrinho:** a gaveta pode ser fechada durante a espera (pedido do autor); cada fechamento conta em `cart_closed_during_wait`.
- **Optimistic UI no filtro:** mostra o resultado na hora, e os 5 s correm em segundo plano.
- **Carregamento ao adicionar ao carrinho:** a gaveta abre e o feedback da rodada aparece dentro dela.
- **Sem PIN** na área do pesquisador; o acesso é um link discreto na tela final e na tela de configuração.
- **Sem questionário final** após as 6 missões, porque o debriefing é verbal.
- **Controles não mudam de aparência durante a espera:** são apenas ignorados, para não somar feedback à técnica.

## Invariantes do experimento
- O atraso é de 5000 ms (`src/config/experiment.js`). Cada janela registra a duração real; o desvio deve ficar abaixo de 50 ms.
- O Quadrado Latino precisa bater com a tabela da seção 6.1 (há teste em `src/experiment/experiment.test.js`).
- Cada missão precisa ter exatamente um produto correto no catálogo (`targetId` em `src/data/missions.js`).
- Os 11 primeiros campos do CSV seguem a ordem do dicionário de dados (seção 6.2).
- Nenhum dado pessoal é coletado (RNF04).

## Comandos
- `npm run dev`: desenvolvimento.
- `npm test`: testes.
- `npm run build && npm run preview`: versão usada no experimento.
