---
name: "Explore a Matemática"
description: "Laboratório interativo para experimentar, observar e explicar matemática."
colors:
  forest: "#194c40"
  forest-hover: "#286451"
  lime: "#e4f3bc"
  ink: "#203831"
  muted: "#65716b"
  paper: "#f7f8f3"
  line: "#dce2d9"
  surface: "#ffffff"
  button-hover: "#f0f5eb"
  purple: "#7557a4"
  orange: "#b76330"
  blue: "#3e7495"
  focus: "#9162d2"
  dark-paper: "#101113"
  dark-surface: "#191b1f"
  dark-stage: "#131518"
  dark-control: "#202328"
  dark-control-hover: "#30343b"
  dark-line: "#383b40"
  dark-control-line: "#555b64"
  dark-action: "#ffad33"
  dark-ink: "#f2f2f2"
  dark-muted: "#b2b6bc"
  dark-highlight: "#392b16"
  dark-highlight-ink: "#ffd08a"
  dark-focus: "#85bff5"
  print-ink: "#17211c"
typography:
  display:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(36px, 4vw, 60px)"
    fontWeight: 650
    lineHeight: 1.17
    letterSpacing: "-1.2px"
  headline:
    fontFamily: "Manrope, sans-serif"
    fontSize: "32px"
    fontWeight: 650
    lineHeight: 1.17
    letterSpacing: "-1.3px"
  title:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.55
    letterSpacing: "1.1px"
  body:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.55
  metric:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "23px"
    fontWeight: 650
    lineHeight: 1.55
  formula:
    fontFamily: "Georgia, serif"
    fontSize: "24px"
    letterSpacing: "0.5px"
rounded:
  field: "6px"
  select: "7px"
  button: "8px"
  card: "15px"
  workspace: "16px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  panel: "20px"
  wide: "24px"
components:
  button-primary:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.surface}"
    rounded: "{rounded.button}"
    padding: "10px 16px"
  button-primary-dark:
    backgroundColor: "{colors.dark-action}"
    textColor: "{colors.dark-paper}"
    rounded: "{rounded.button}"
    padding: "10px 16px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "10px 16px"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "10px 16px"
  input-studio:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "9px 10px"
  nav-task:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "12px 20px"
  chip-topic:
    textColor: "#607267"
    rounded: "5px"
    padding: "3px 7px"
  card-topic:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
  disclosure:
    textColor: "{colors.ink}"
    padding: "8px 0"
---

# Design System: Explore a Matemática

## Overview

**Creative North Star: "Laboratório de matemática"**

Um laboratório visual para experimentar, observar e explicar relações matemáticas. O tema claro preserva papel suave, verde profundo e superfícies brancas. O tema escuro Bloomberg solicitado usa grafite, ações em âmbar e texto claro, mantendo a mesma organização de tarefas e representações.

A geometria organiza o trabalho em Explorar, Construir e Preparar figura. Controles da tarefa ficam próximos da cena; opções de aparência e medidas aparecem por expansão progressiva. As figuras matemáticas usam SVG, com uma ou duas representações correspondentes e resultados abaixo.

A direção acima descreve a implementação e a orientação recebida; não acrescenta uma nova metáfora de marca. Registro extraído em 1 de dezembro de 2026 de `assets/style.css`, `index.html`, `assets/geometry-workbench.js` e `assets/geometry-workbench-render.js`. Não há PRODUCT.md neste projeto.

**Key Characteristics:**
- Dois temas sobre a mesma estrutura operacional.
- SVG como representação matemática manipulável.
- Controles por tarefa e opções avançadas recolhíveis.
- Prévia de impressão branca, independente do tema.

A evidência visual consultada está em `.impeccable/review/nested-desktop.jpg`, `mobile.jpg` e `figure-desktop.jpg`. O `finish-verdict.md` desse diretório registra **ship** limitado aos três P2 de `finish-review.md`; esta documentação não reabre a revisão nem certifica funcionalidades adicionais. `validation.md` registra 56 testes aprovados e verificações de navegador, sem inspeção do PNG baixado e sem auditoria completa de leitor de tela.

## Colors

### Primary

O verde profundo (`forest`) identifica ações e seleções no tema claro; `lime` apoia destaques. No tema escuro, `dark-action` assume ações primárias e estados selecionados, com texto `dark-paper`. Os valores normativos estão no frontmatter.

### Secondary

Roxo, laranja e azul distinguem conteúdos e séries. As faces da geometria têm paleta própria no renderizador SVG: bases verdes, faces laterais diferenciadas e face selecionada destacada. Esta paleta de dados não é substituída pela cor da ação principal.

### Neutral

`paper`, `surface`, `ink`, `muted` e `line` sustentam o tema claro. `dark-paper`, `dark-surface`, `dark-stage`, `dark-control`, `dark-ink`, `dark-muted` e as bordas correspondentes sustentam o escuro. A classe raiz `.high-contrast` troca as propriedades CSS e aplica seletores específicos; o nome interno não altera a designação visível “tema escuro Bloomberg”.

O foco é roxo no claro e azul no escuro. Seleção de texto, caret, scrollbars, placeholders, hover e controles nativos também recebem tratamento de tema. A regra escura faz parte dos textos herdarem a cor principal; `dark-muted` não representa automaticamente todo parágrafo.

A prévia usa branco e `print-ink`, com filtro desativado. Nas cenas de exploração escuras, os SVGs recebem `invert(.9) hue-rotate(165deg)`; as cores percebidas dos diagramas não são os hexadecimais originais do renderizador.

## Typography

**Display Font:** Manrope, sans-serif. **Body Font:** DM Sans, sans-serif. Ambas têm arquivos locais declarados em `assets/fonts.css`. Os pesos 650/750/800 aparecem no CSS; o conjunto local declara pesos discretos e `font-synthesis: none`. Não se presume uma fonte variável adicional.

### Hierarchy

- **Display:** título geral; o hero tem ajustes próprios de entrelinha e espaçamento. Não aplicar automaticamente essa escala ao laboratório.
- **Headline:** título do laboratório, com redução nos breakpoints móveis existentes.
- **Title:** cabeçalho do painel de controles da geometria, em caixa normal.
- **Body:** texto corrente; explicações da geometria têm largura máxima de 75ch.
- **Label:** campos e seletores do workbench; textos auxiliares usam 12px.
- **Metric:** resultados da geometria, com algarismos tabulares; no mobile passam a 21px.
- **Formula:** fórmulas legadas em Georgia; superfícies específicas usam MathML e famílias matemáticas próprias. Os rótulos das figuras são textos SVG.

## Layout

O laboratório usa largura máxima de 1600px e padding de 27px 3.5% 42px no desktop. A área de trabalho da geometria tem coluna de controles de 310px e visualização flexível; entre 641px e 900px a coluna é 265px. O painel possui limite de altura de 880px e rolagem interna no desktop.

A cena dupla usa duas colunas iguais; a cena sem segunda representação ocupa uma coluna. Entre 851px e 1100px, as representações são empilhadas. Abaixo de 601px também são empilhadas. Essas condições são as implementadas, não uma escala de breakpoints unificada.

Até 640px, a área de trabalho vira uma coluna; o botão “Ajustar exploração” revela os controles. O painel perde o limite de altura e usa o fluxo da página. Até 600px, os três modos dividem a largura e os resultados reduzem tamanho. A navegação principal permite rolagem horizontal no mobile. A captura de 390px registra a cena dupla empilhada e os controles recolhidos.

Grupos usam separadores finos, margens locais e gaps recorrentes de 6, 8, 12, 16, 20 e 24px. O CSS é a fonte do ritmo contextual; o frontmatter não estabelece uma nova grade obrigatória.

## Elevation & Depth

O workbench é plano: fundos, bordas e divisões estabelecem a hierarquia, sem sombra decorativa no canvas. No restante do produto há sombra localizada de paleta de curvas e anéis de indicação. O diálogo usa backdrop translúcido com blur de 4px. Esses efeitos ficam no sidecar, pois não cabem nos tokens de componente do formato.

Os cartões de tópico deslocam-se 4px para cima em hover durante 0.2s. A preferência de movimento reduzido remove transições. Rotação e ampliação dos sólidos são manipulação funcional, sem animação decorativa adicional.

## Shapes

Campos têm cantos discretos; botões usam raio de 8px e o contêiner principal de trabalho usa 16px. Cartões de tópico usam 15px. Bordas finas separam áreas e mantêm legibilidade entre superfícies. O desenho matemático mantém sua própria geometria, traços e arestas ocultas tracejadas; a suavidade dos controles não muda a precisão da figura.

## Components

### Buttons

Botões gerais usam altura mínima de 44px, peso 600 e padding de 10px 16px. Primários são verdes no claro e âmbar no escuro; secundários usam superfície e borda. Quiet remove borda e fundo no claro; os seletores escuros recolocam superfície escura. Hover, foco visível de 3px com offset de 4px e desativação por opacidade 0.48 são estados existentes. Alguns controles compactos têm dimensões menores; esta documentação não afirma cobertura universal de alvo de 44px.

### Inputs / Fields

Campos da geometria usam rótulos de 14px, largura integral e padding de 9px 10px. Selects têm altura mínima de 44px; sliders mostram o valor em uma pequena superfície de destaque. No escuro, controles usam fundo e borda próprios. Os erros de construção oferecem texto de recuperação; não há novo token de validação inventado aqui.

### Navigation

A navegação principal marca a rota ativa com sublinhado. Os modos Explorar, Construir e Preparar figura são botões em grupo com `aria-pressed`; o selecionado tem preenchimento de ação. Os snippets são exemplos de estado visual, não implementações do roteamento.

### Chips / Cards

Etiquetas de tópico são pequenas, contornadas e informativas. Os cartões da página inicial reúnem desenho SVG, título, texto e etiquetas. A seleção de faces do laboratório usa botões de 14px, com estado pressionado, e mantém a mesma seleção nas representações.

### Mathematical workspace

A barra superior nomeia a experiência e oferece “Restaurar visualização”. SVGs com `viewBox="0 0 600 400"` representam a cena; controles de zoom e ampliação ficam na barra inferior. Resultados e explicação acompanham o desenho. Preparar figura mantém a prévia branca e oferece SVG vetorial e PNG transparente a 300 dpi, com dimensões físicas em centímetros; o download foi iniciado na validação registrada, mas o arquivo resultante não foi inspecionado.

Disclosure nativo agrupa aparência, medidas e cenas. O fluxo de figuras permite ajustar rótulos; a construção de cilindro/esfera usa r, h/2, R e marca de ângulo reto separados. A ocultação de respostas substitui medidas da seção por letras. A lista de cenas mantém a identidade da cena corrente após reordenação, conforme o verdict final.

### Format compatibility

O frontmatter usa somente os grupos canônicos. Temas são expressos por nomes de tokens e variantes, pois o formato não possui um grupo de temas. Bordas, min-height, filtros, foco, motion e media queries ficam nos snippets ou extensões do sidecar v2. Suas rampas tonais são amostras derivadas para o painel, não novas cores normativas nem estilos implementados. Não foi corrigido drift de outros módulos; a borda de curvas de funções mencionada pelo detector permanece fora desta documentação de alteração.

## Do's and Don'ts

### Do:
- Do preservar o verde do tema claro e o grafite/âmbar do tema escuro.
- Do manter os controles pertinentes à tarefa e agrupar opções avançadas em disclosure.
- Do relacionar as representações por seleção de faces e apresentar resultados junto da cena.
- Do preservar foco visível e a possibilidade de expandir a figura.
- Do manter a prévia de impressão branca e os arquivos de figura com fundo transparente.

### Don't:
- Don't aplicar o filtro escuro à prévia de impressão.
- Don't usar os tons da interface escura como cores fixas de exportação.
- Don't sobrepor r, h/2 e R no triângulo auxiliar do cilindro inscrito na esfera.
- Don't mostrar respostas numéricas na seção quando a ocultação estiver ativa.


### Visor de Funções

Funções compartilha a barra inferior de Geometria (`studio-toolbar`): instruções à esquerda e reduzir zoom, restaurar janela, ampliar zoom, expandir e AR à direita. No celular, as instruções ocupam uma linha própria e os botões mantêm alvos de 44px. As cores das curvas permanecem na barra superior e as exportações abaixo da barra de visualização.

AR apresenta as curvas válidas da janela atual como tubos sobre o plano cartesiano, com eixos e valores; a malha acompanha a configuração do gráfico. Usa o mesmo model-viewer local e os modos WebXR/Quick Look de Geometria. A prévia mantém fundo claro nos dois temas para preservar a leitura de curvas pretas sem alterar suas cores. O link para celular conserva a configuração de Funções. A projeção no ambiente depende de aparelho compatível; a prévia permanece disponível no desktop.


O diálogo AR de Funções oferece os atalhos “Paralelo ao chão” e “Perpendicular ao chão”, inclinação contínua de 0° a 90° e altura inicial de 0 a 150 cm. A geometria e suas normais são transformadas antes da exportação; uma marca no chão preserva a referência de altura no posicionamento nativo. O link para celular guarda inclinação e altura. No iPhone, esses ajustes acontecem na prévia, antes de reabrir o Quick Look; os gestos na câmera controlam o deslocamento na superfície, o giro e a escala.

### Explorações de Funções no desktop

A partir de 901px e com ponteiro preciso, uma faixa no visor oferece transformações, derivada/tangente/secante, integral com sinal e área geométrica, até cinco trechos, composição e inversa numérica em domínio restrito. Resultados aproximados são identificados e casos indefinidos recebem orientação de recuperação. O clique próximo de uma curva seleciona a expressão, destaca o traço e foca seus controles; a lista de curvas oferece o mesmo caminho por teclado. Tangente e limites de integração podem ser arrastados. Trechos distinguem extremos abertos e fechados. Os ajustes acompanham o compartilhamento; áreas e extremidades são incluídas na exportação SVG/PNG.

Os visores de Funções e Geometria usam no desktop a mesma barra inferior: reduzir zoom, ampliar zoom, restaurar, expandir e AR, com ícones de traço e alvos de 44px. O layout e as interações existentes no celular são preservados: a faixa nova e os gestos novos não ficam ativos, e os botões retomam o conteúdo e a ordem anteriores quando a janela deixa o tamanho de desktop.

No desktop, as explorações agora têm atalhos visíveis acima da área de trabalho. A curva selecionada, os ajustes e os resultados ficam no topo do painel lateral; deixam de consumir a altura do gráfico. Em tela expandida, os atalhos permanecem visíveis e os ajustes continuam ao lado do gráfico. No celular, esses elementos não são inseridos na interface.

O botão desktop “Recolher painel” / “Mostrar painel” mantém os atalhos visíveis e libera a largura da visualização sem perder os ajustes. A função de origem e as comparações ficam em disclosures próprios; ao escolher uma exploração, os controles da função de origem são recolhidos para priorizar os parâmetros ativos. Títulos redundantes e a dica repetida da lateral foram retirados apenas do desktop. Ao entrar no tamanho de celular, os agrupamentos são desfeitos e a estrutura original dos controles é restaurada.

Ao clicar em um atalho no desktop, o painel lateral abre automaticamente no início dos ajustes da exploração. A derivada, a equação da tangente e a taxa média são exibidas em blocos centralizados, com quatro casas decimais e vírgula decimal; Enter confirma os campos de exploração. Os parâmetros de transformação usam linhas alinhadas com símbolo, nome, valor editável e slider sincronizado. Os textos do painel lateral usam 13px no desktop, com hierarquia por peso. As regras novas não se aplicam ao celular.

O editor por partes usa um cabeçalho por trecho com ação compacta de remoção, expressão em largura total, limites centralizados em duas colunas e opções de extremidade alinhadas. Mantém os nomes acessíveis por trecho e a edição por Enter; todas as mudanças permanecem restritas ao desktop.

Integral e área compartilha o padrão centralizado dos resultados da derivada: integral com sinal, área geométrica e soma dos retângulos em blocos com quatro casas decimais. Os limites aceitam confirmação com Enter. No desktop, os campos de transformação são mais compactos e as linhas repetidas foram removidas; as seções recolhíveis usam um único separador superior e espaçamento uniforme. O celular continua sem essas mudanças.

Composição e Inversa usam resultados centralizados no desktop, com referências numéricas em quatro casas decimais. A composição identifica a ordem escolhida e apresenta uma referência em x = 0; a inversa separa domínio original e domínio da inversa. Na Integral, rótulos ficam à esquerda e os números na mesma linha à direita, mantendo quatro casas e reduzindo a altura do bloco. O celular permanece inalterado.

Derivada e tangente e Inversa também usam resultados compactos no desktop, com rótulos à esquerda e valores ou equações ao lado. Mantêm quatro casas decimais e a mesma tipografia, permitindo quebra da equação sem sobrepor o rótulo. As notas da inversa ocupam a largura completa. O celular permanece inalterado.

Por partes compacta expressão e limites ao lado dos rótulos; Composição e Inversa seguem resultados em duas colunas e campos compactos. Ajustes restritos ao desktop com ponteiro preciso.

Função de origem coloca coeficiente, descrição, valor e animação na mesma linha, com slider abaixo. Comparar funções aproxima expressão, visibilidade e remoção. Regras apenas no desktop com ponteiro preciso.

Janela do gráfico usa limites em linhas com valor à direita; posições dos eixos mantêm rótulo e setas na mesma linha; pontos especiais alinham tipo e seleção. Divisórias e espaçamentos seguem os demais controles. Exclusivo do desktop com ponteiro preciso.

Gráfico para avaliações usa rótulos e campos lado a lado no desktop: domínio, espessura, eixos, coordenadas e tamanho físico. Campos numéricos compactos e alinhados; opções e botões mantêm função e acessibilidade. Celular preservado.

No desktop, avaliações usa divisória única no topo das seções, títulos com 10px de respiro e conteúdo aberto com 10px ao final. O rótulo da seleção de família é “Família”; o celular mantém o rótulo e os espaçamentos originais.

Avaliações confirma campos com Enter no desktop; coordenadas usam a ação Inserir ponto. Expressões aceitam o subconjunto LaTeX de frações, raízes, potências e comandos matemáticos comuns, convertido para o parser aritmético seguro. Mobile mantém entrada e eventos anteriores.

Resultados da derivada usam rótulos curtos e tangente na forma T(x)=mx+b, preservando quatro casas decimais e uma linha por resultado no desktop. Valores extremos permitem rolagem horizontal sem quebra de equação.

Integral, Composição e Inversa usam uma linha por resultado, rótulos compactos e quatro casas decimais. Notas explicativas podem quebrar normalmente; números extremos têm rolagem horizontal. Desktop somente.

Comparar funções, Por partes e Composição aceitam o mesmo subconjunto de LaTeX de avaliações no desktop, com confirmação por Enter. Conversão restrita aos campos de expressão; mobile preservado.

Ordem dos atalhos: Só gráfico, Transformações, Composta, Inversa, Por partes, Derivada e tangente, Integral e área. Composta substitui o nome Composição na interface.

Comparar funções, Por partes e Composta exibem prévia matemática nativa em MathML, derivada da mesma árvore do parser seguro. Atualiza durante digitação; expressões incompletas mostram orientação discreta. Desktop somente.

Avaliações inclui prévias matemáticas durante digitação. Campos de expressão oferecem atalhos Raiz, Fração e Potência com seleção do argumento; legendas de explorações centralizadas com azul, roxo e laranja vibrantes. Desktop somente.

Atalhos LaTeX incluem seno, cosseno, tangente, logaritmo, módulo e π. Legendas das explorações oferecem seletor de cor persistido por curva. Composta diferencia curva principal azul, auxiliar rosa vibrante e resultado roxo. Desktop somente.

Atalhos LaTeX em grade de cinco colunas com abreviações sen, cos, tan, log, |x| e xⁿ; títulos e nomes acessíveis completos. Prévia centralizada em caixa de borda discreta, apenas no desktop.

Por partes mantém os atalhos LaTeX em cinco colunas e duas linhas; a regra de botões de largura total vale apenas para ações diretas do trecho, sem afetar os atalhos internos.

Coeficientes de afim e quadrática aceitam frações aritméticas e LaTeX no desktop, preservando o texto digitado e avaliando pelo parser seguro. Enter confirma ou mostra validação; celular mantém campos numéricos.

Revisão dos comentários no desktop: seções recolhidas com altura uniforme de 40px; domínio principal sem respiros duplicados. Transformações mostra apenas a e b para escalas e dispensa descrição textual do resultado. Campos de expressão e curva selecionada centralizados. Composta inclui fórmula resultante em caixa suave. Legendas oferecem checkboxes independentes para mostrar/ocultar curvas, preservando cor e ajustes; marcas acompanham sua curva. Quantidade dos retângulos aparece em um valor compacto ao lado do slider. Celular preservado.

A barra inferior do visor reúne zoom, restaurar, expandir, AR, SVG e PNG na mesma linha no desktop, sem a dica de gestos. No celular, o agrupamento é desfeito e a estrutura anterior retorna.

Derivada e tangente, Integral e área e Inversa compartilham a caixa de destaque da Composta: fundo suave, borda completa discreta, raio de 8px e espaçamento interno de 12px por 8px. Mantêm linhas compactas e quatro casas decimais; erros não recebem a caixa de resultado. Fórmula simbólica da origem centralizada no espaço disponível, sem deslocar Mostrar. Desktop somente.

Desktop: enquadramento por amostragem com Ajustar às curvas; desfazer/refazer até 80 estados; recolhimento junto à legenda principal; ponto de avaliação editável na Composta; curvas diferenciadas por tracejado. Rótulos numéricos sem máscara opaca e resultados da Composta em caixa suave. Celular preservado.

Seletores de traço contínuo, tracejado e pontilhado junto às cores de curvas principais e explorações, persistidos no estado compartilhado e no histórico. Recolher painel usa evento próprio após mudança de posição. Curva selecionada com fonte 15px e peso 650. Dicas de arraste e palavra auxiliar removidas do desktop.

Troncos mantêm as mesmas larguras compactas dos campos dimensionais de pirâmides e cones antes/depois da seleção; campos adicionais quebram a linha sem ampliar controles anteriores. Desktop somente.

Geometria inicia com Mostrar vértices desmarcado e Manter π e radicais marcado. Reiniciar retoma esses padrões; escolhas explícitas de cenas e links continuam respeitadas.

Geometria Explorar mantém campos dimensionais de 124×54px, entradas de 38×32px e seletores de 160px entre sólidos; abertura e transparência têm largura fixa. Faixa reserva 120px para opções condicionais, com quebra de linha previsível. Construir, Comparar sólidos e celular preservam seus layouts específicos.

Faixa de ajustes de Explorar reduzida à altura do conteúdo, com rótulos acima dos campos, espaçamento regular e seletores de sólidos inteiramente visíveis. Removida a faixa promocional do guia do professor da página inicial conforme solicitado.

Comparar sólidos (desktop com ponteiro fino): ambos os painéis usam três colunas com legendas centralizadas, campos de 32px e intervalos de 8/12px. Os textos dos seletores são centralizados na área útil anterior à seta. As regras móveis permanecem preservadas.

Comparação no desktop: Base e seu seletor ficam lado a lado; tronco, triângulos e transparência compartilham uma única linha abaixo das dimensões. Seletores de eixo de revolução e dos sólidos inscritos usam o mesmo alinhamento central na área anterior à seta. Estrutura móvel preservada.
