# Projeto Zero — Guia oficial das coleções de temas

**Branch de referência:** `prototype/personal-beta`  
**Estado atualizado:** 9 de dezembro de 2026  
**Escopo atual:** 4 temas originais + 18 temas novos = 22 temas no total.

Este documento preserva as identidades visuais aprovadas. Antes de alterar um tema, consulte sua paleta, seus elementos próprios e as distinções descritas aqui. Não transforme os temas em simples variações de cor.

## 1. Temas originais

| Tema | Identidade que deve ser preservada |
|---|---|
| Luxury | Papelaria branca, dourado legível, molduras metálicas e geometria refinada. Branco é a base; creme é apenas secundário. |
| Coquette | Rosa blush evidente, laços, corações, renda e detalhes delicados. Não deixar o tema quase branco. |
| Dark Academia | Carvão, vinho, biblioteca, livros, selos e ornamentos editoriais. Manter escuro e legível. |
| Botanical | Verde herbário, folhas, galhos e ilustrações botânicas visíveis. Não deixar o fundo genérico ou branco. |

## 2. Primeira coleção nova

| Tema / ID | Paleta de referência (swatches) | Elementos e linguagem visual exclusivos |
|---|---|---|
| Sistema Solar — `celestial` | `#191b38`, `#a98ad8`, `#e4d6ff` | Sol central, planetas com cores próprias, órbitas, luas e constelações. Manter caráter didático e lúdico, sem misturar com a exploração por astronauta. |
| Mediterranean — `mediterranean` | `#f3eddb`, `#2356a2`, `#e6b83f` | Azul-cobalto, azulejos, limões, cerâmica, arcos e padrões geométricos mediterrâneos. |
| Retro 70s — `retro-70s` | `#e8c98d`, `#c65d32`, `#276c69` | Flower Power, flores psicodélicas, ondas, raios solares e formas arredondadas setentistas. |
| Y2K Chrome Pop — `y2k-chrome-pop` | `#dfe2f5`, `#9b83e8`, `#52cbd7` | Cromado, gradientes iridescentes, pixels, janelas de interface e nostalgia digital dos anos 2000. Não confundir com Pixel Quest. |

## 3. Segunda coleção nova

| Tema / ID | Paleta de referência (swatches) | Elementos e linguagem visual exclusivos |
|---|---|---|
| Enchanted Forest — `enchanted-forest` | `#23372d`, `#9a7545`, `#d0b67a` | Floresta de fantasia, cogumelos, lanternas, vagalumes, portais e pequenas casas. É fantasia acolhedora, não botânica realista. |
| Scandinavian Folk — `scandinavian-folk` | `#f0e7d4`, `#315a83`, `#b94f42` | Arte popular nórdica, flores estilizadas, pássaros, simetria e padrões tradicionais. |
| Pixel Quest — `pixel-quest` | `#171d32`, `#8bdf82`, `#9279db` | Pixel art, mapas em grade, caminhos, sprites e interface de RPG retrô. Não usar cromado como elemento dominante. |
| Art Deco — `art-deco` | `#102f2a`, `#c39a4d`, `#e7d6ac` | Esmeralda, ouro, arcos escalonados, leques, raios e geometria arquitetônica dos anos 1920. Distinguir do Luxury: aqui a geometria é protagonista. |
| Football Club — `football-club` | `#142c22`, `#4f915f`, `#d3ae65` | Estádio, gramado, placar e bola de futebol. Identidade de clube esportivo; não usar como tema infantil genérico. |
| Dark Fairytale — `dark-fairytale` | `#241d2e`, `#864d69`, `#c8b7d7` | Contos góticos, castelos, mariposas, rosas escuras, espinhos, luas e molduras dramáticas. Não repetir a biblioteca do Dark Academia. |
| Paper Collage — `paper-collage` | `#efe1c9`, `#bd7857`, `#405c62` | Scrapbook artesanal, recortes de papel, bordas rasgadas, fitas, fotos, selos, carimbos e doodles. |
| Marine Life — `marine-life` | `#c9e5e1`, `#16838a`, `#ec9277` | Mundo subaquático com peixes, baleia, tartaruga, água-viva, recifes, conchas e bolhas. É vida marinha, não paisagem costeira. |
| Mundo dos Dinossauros — `dinosaur-world` | `#e8efcf`, `#6f9453`, `#c87f46` | Dinossauros amigáveis, fósseis, pegadas, samambaias, ovos e vulcões; aventura pré-histórica. |
| Reino das Princesas — `princess-kingdom` | `#f8e7f2`, `#c28bb7`, `#8c75b7` | Castelos, coroas, joias, bandeirolas, estrelas e arabescos de conto de fadas; manter contraste. |
| Mundo dos Carros — `cars-adventure` | `#f7e4d9`, `#dc5544`, `#317ca8` | Carros de corrida antropomórficos originais, expressões amigáveis, pistas e bandeiras. Linguagem divertida de animação, separada do automobilismo profissional. |
| Astronauta — `astronaut` | `#e7f0f6`, `#477baf`, `#e17d52` | Astronauta, foguete, satélites, capacete, crateras e missões; foco no personagem explorador. |
| Fórmula 1 — `formula-one` | `#252a31`, `#e34c4b`, `#e2c16c` | Carro monoposto, curvas de autódromo, zebras, bandeira quadriculada e boxes; automobilismo esportivo, não desenho animado. |

## 4. Regras de identidade e implementação

1. **Cada tema deve aparecer nas oito seções:** Visão geral, Agenda, Tarefas, Hábitos, Metas, Anotações, Financeiro e Aparência e dados. Não basta decorar apenas a tela inicial. O conjunto infantil é complementar: não transforma o planner inteiro em produto exclusivamente infantil.
2. **A arte deve ser própria do tema:** usar as cenas SVG `.scene-*`, motivos `.motif-*`, fundos, ornamentos, cartões e controles correspondentes. Não aplicar o mesmo conjunto de ornamentos a todos.
3. **Não misturar identidades próximas:**
   - Football Club = estádio, gramado e linguagem de clube esportivo; Marine Life = animais e recifes subaquáticos.
   - Y2K Chrome Pop = cromado e interfaces dos anos 2000; Pixel Quest = pixel art e RPG.
   - Botanical = herbário realista; Enchanted Forest = fantasia, cogumelos e magia.
   - Luxury = papelaria branca e dourado refinado; Art Deco = arquitetura geométrica esmeralda e ouro.
   - Dark Academia = biblioteca e estudo; Dark Fairytale = fantasia gótica.
4. **Contraste vem antes da decoração:** títulos, datas, horários, campos, estados selecionados, desabilitados e botões devem continuar legíveis. Ornamentos não podem encobrir conteúdo nem roubar o foco.
5. **Elementos decorativos ficam atrás da interface:** SVG de cenário e animações devem usar `pointer-events: none`, não bloquear botões/campos e respeitar os limites de tela.
6. **Marine Life — movimento já implementado:** peixe nada horizontalmente (34 s), baleia nada na direção contrária (52 s), tartaruga cruza a tela (64 s) e água-viva flutua (13 s). A cena inclui recifes, peixe estático, concha e bolhas. As animações devem continuar atrás dos controles e obedecer `prefers-reduced-motion: reduce`.
7. **Responsividade:** verificar celular estreito, celular padrão, tablet e desktop. A identidade deve continuar reconhecível sem causar rolagem horizontal, cortes ou controles invisíveis.
8. **Não implementar pagamento nesta etapa:** os 16 temas permanecem selecionáveis na beta pessoal. Loja, preços, bloqueio e desbloqueio ficam para uma fase posterior, após validação visual e funcional.

## 5. Estado salvo encontrado na branch

A branch `prototype/personal-beta` já contém:
- os 18 temas novos na lista `THEMES`;
- motivos vetoriais próprios para os 18 temas;
- cenas SVG próprias para os 18 temas;
- regras de paleta e identidade aplicadas ao restante do planner;
- revisão de contraste dos heróis e botões da coleção;
- animações de natação/flutuação do Marine Life;
- suporte a movimento reduzido.

O commit de referência da auditoria concluída em 7 de dezembro de 2026 é `b4ba1e2ccbd416283eb59c4306646ad27a74a994`. A branch preserva as quatro identidades originais e os doze temas adicionais.


## 6. Auditoria visual e funcional — 7 de dezembro de 2026

**Nota de escopo:** a bateria de 960 verificações abaixo é o registro histórico da coleção de 16 temas, anterior à troca de Ocean Atelier por Football Club e à adição da coleção lúdica. Ela não deve ser interpretada como validação completa dos 22 temas atuais.

A auditoria foi executada sobre a versão local compilada do commit `b4ba1e2ccbd416283eb59c4306646ad27a74a994`.

- **Responsividade e navegação:** 16 temas × 6 larguras (320, 390, 760, 768, 1024 e 1440 px) × 8 seções = **960 verificações**. Não foram encontrados cortes laterais, controles fora da tela, cenas/motivos trocados, navegação ausente ou erros de execução.
- **Identidade visual:** as oito seções exibem o motivo correspondente ao tema selecionado; a tela de Aparência e dados mantém os 16 cartões disponíveis.
- **Contraste:** os textos auxiliares foram ajustados em Coquette, Botanical, Mediterranean, Y2K Chrome Pop, Ocean Atelier e Marine Life. A verificação de contraste dos textos auxiliares sobre fundo principal, cartão e superfície suave ficou acima de 4,5:1 nos 16 temas; o menor resultado medido foi 4,57:1. Os botões principais testados também ficaram acima de 4,5:1.
- **Marine Life:** os percursos dos animais foram reposicionados para que os movimentos apareçam por trás de cartões/painéis translúcidos, em vez de ficarem escondidos pelo cartão de boas-vindas. Foram testadas cinco larguras (320, 390, 768, 1280 e 1440 px); peixe, baleia, tartaruga e água-viva apresentaram movimento. Todos os quatro movimentos são desativados quando `prefers-reduced-motion: reduce` está ativo. A camada SVG e os nadadores não interceptam cliques.
- **Build:** `npm run build` passou com Vite 8.4.1; os checks do GitHub Actions associados ao commit de referência terminaram com sucesso.
- **Publicação:** a auditoria e as correções estão salvas na branch `prototype/personal-beta`. A prévia da Vercel não foi criada nesta rodada porque a API de implantação retornou limite temporário de chamadas. A produção não foi alterada por esta auditoria.

Correções de contraste e movimento registradas nos commits seguintes:
- `d88eb5f` — contraste de Botanical e superfícies translúcidas/percurso da vida marinha;
- `0b5d5cb` — reposicionamento dos quatro nadadores;
- `ae9c772` — entrada inicial do peixe na trajetória visível;
- `b4ba1e2` — contraste final dos textos auxiliares de cinco temas.

Antes de qualquer nova mudança visual, repetir a auditoria das 8 seções nos 22 temas e preservar os resultados de referência.


## 7. Barra inferior móvel — continuidade da solicitação Instagram (7 de dezembro de 2026)

A solicitação é manter a barra de navegação acompanhando a tela do celular, não posicionada no fim do conteúdo, e aproximar seu acabamento do exemplo do Instagram enviado anteriormente: barra compacta, translúcida, com o cenário do tema aparecendo ao redor/através dela.

A implementação existente na branch já fixa a navegação ao viewport e usa o formato de dock/pílula com ícones, rótulos e o botão central Mais. Nesta retomada, concluí o ajuste de transparência para deixar a arte de fundo mais aparente:
- superfície da barra: opacidade de 88% para 76%;
- blur do vidro: 22px para 18px, com saturação 1.18;
- mantém posição fixa, margem lateral de 12px, distância inferior respeitando safe-area, z-index acima do conteúdo e espaço inferior na página para evitar cobrir os últimos controles;
- o dock continua oculto no desktop, onde permanece a navegação lateral.

Validação local no commit de estilo:
- `npm run build`: sucesso;
- **64 testes**: 16 temas × larguras 320, 360, 390 e 430 px. Barra fixed, visível após rolagem, sem overflow horizontal, mudança de seção funcional e sem erros de runtime;
- **32 testes** do menu radial: 16 temas × larguras 320 e 390 px. Mais abre o menu, os quatro itens ficam visíveis após a animação, cada opção navega e fecha o menu;
- menu radial e barra inferior não bloquearam a navegação testada.

A imagem original de referência do Instagram está em uma conversa anterior e não foi recuperada nesta sessão; a implementação segue o pedido textual e o padrão translúcido/compacto já existente. A prévia hospedada não foi atualizada nesta rodada: o endpoint de deploy da Vercel retornou limite temporário da API do GitHub, e os deployments de preview existentes redirecionam para SSO. Nenhuma alteração de produção foi feita.
