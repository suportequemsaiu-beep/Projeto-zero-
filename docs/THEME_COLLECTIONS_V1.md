# Projeto Zero — Guia oficial das coleções de temas

**Branch de referência:** `prototype/personal-beta`  
**Estado registrado:** 7 de dezembro de 2026  
**Escopo desta versão:** 4 temas originais + 12 temas novos = 16 temas no total.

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
| Celestial — `celestial` | `#191b38`, `#a98ad8`, `#e4d6ff` | Índigo noturno, constelações, fases lunares, planetas e órbitas. Atmosfera espacial; não usar livros ou decoração de biblioteca. |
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
| Ocean Atelier — `ocean-atelier` | `#d7eeee`, `#3f9da0`, `#d7b58c` | Paisagens costeiras, conchas, ondas, vidro marinho, mapas marítimos e aquarela. É o oceano visto da costa. |
| Dark Fairytale — `dark-fairytale` | `#241d2e`, `#864d69`, `#c8b7d7` | Contos góticos, castelos, mariposas, rosas escuras, espinhos, luas e molduras dramáticas. Não repetir a biblioteca do Dark Academia. |
| Paper Collage — `paper-collage` | `#efe1c9`, `#bd7857`, `#405c62` | Scrapbook artesanal, recortes de papel, bordas rasgadas, fitas, fotos, selos, carimbos e doodles. |
| Marine Life — `marine-life` | `#c9e5e1`, `#16838a`, `#ec9277` | Mundo subaquático com peixes, baleia, tartaruga, água-viva, recifes, conchas e bolhas. É vida marinha, não paisagem costeira. |

## 4. Regras de identidade e implementação

1. **Cada tema deve aparecer nas oito seções:** Visão geral, Agenda, Tarefas, Hábitos, Metas, Anotações, Financeiro e Aparência e dados. Não basta decorar apenas a tela inicial.
2. **A arte deve ser própria do tema:** usar as cenas SVG `.scene-*`, motivos `.motif-*`, fundos, ornamentos, cartões e controles correspondentes. Não aplicar o mesmo conjunto de ornamentos a todos.
3. **Não misturar identidades próximas:**
   - Ocean Atelier = costa, conchas, ondas e aquarela; Marine Life = animais e recifes subaquáticos.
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
- os 12 temas novos na lista `THEMES`;
- motivos vetoriais próprios para os 12 temas;
- cenas SVG próprias para os 12 temas;
- regras de paleta e identidade aplicadas ao restante do planner;
- revisão de contraste dos heróis e botões da coleção;
- animações de natação/flutuação do Marine Life;
- suporte a movimento reduzido.

O commit mais recente inspecionado durante a retomada é `636684ab16c34ca75b404abc0c7f295d600aa03f` (`Improve Pixel Quest action button contrast`). O build do GitHub Actions associado a esse commit terminou com sucesso. Antes de novas alterações, repetir a verificação de regressão das 8 seções nos 16 temas.
