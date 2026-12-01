# Explore a Matemática

Versão publicada no GitHub Pages, com geometria espacial e funções revisadas. A migração para o Netlify fica para depois da revisão de estatística e probabilidade.

## Abrir para revisar

Descompacte o ZIP e abra **index.html** no navegador. Mantenha a pasta `assets` junto desse arquivo. A cópia inclui o JavaScript reunido em `assets/app.bundle.js` e as fontes locais; não exige instalação nem conexão para explorar.

Para desenvolver com recarregamento manual, usando Node.js 20 ou superior:

```sh
npm start
```

Abra `http://127.0.0.1:4173`. Para outra porta: `PORT=4175 npm start`.

## Oficina de geometria e tema Bloomberg · dezembro de 2026

A geometria agora se organiza por tarefa: **Explorar**, **Construir** e **Preparar figura**. O botão de tema alterna o modo claro com o tema escuro inspirado no Bloomberg: superfícies grafite, texto claro e ações em âmbar. A prévia para impressão permanece branca.

- **Sólido e planificação:** faces correspondentes selecionáveis na figura ou pelos botões; bases regulares triangulares, quadradas, pentagonais e hexagonais, incluindo troncos de pirâmides regulares.
- **Comparar sólidos:** mesma altura, raio/lado, área da base, base e altura, ou volume. As figuras compartilham a escala. A esfera não oferece vínculo por área da base; um cubo pode se converter em prisma retangular quando os dois vínculos exigem dimensões distintas.
- **Área e volume:** bases e superfície lateral respondem às parcelas da fórmula. Valores com π e radicais, ou aproximações decimais.
- **Plano móvel:** inclinação, direção e deslocamento; seção isolada com lados, área e perímetro. Nos sólidos curvos, cortes e medidas são aproximações de malha, identificadas na interface.
- **Construir:** escolha dois pontos para um segmento ou três para um plano/ângulo. Pontos adicionais por coordenadas. Distâncias, ângulos retos e relações de paralelismo/perpendicularidade entre os dois últimos segmentos; planos colineares são rejeitados.
- **Preparar figura:** nomes e posições de rótulos, extremidades dos segmentos, espessura, medidas individuais, respostas ocultas e arestas ocultas tracejadas. PNG transparente a 300 dpi e SVG em centímetros. Medidas personalizadas, como `4√2`, são texto editorial informado pelo professor.
- **Escala:** fator k, comprimentos k, áreas k² e volumes k³; inclui troncos e pontos adicionais.
- **Inscritos e circunscritos:** esfera no cubo, cilindro na esfera e cone no cilindro, com relações de medidas e elementos auxiliares.
- **Cavalieri:** prisma reto/oblíquo com igualdade analítica das seções em todas as alturas; cilindro/cone como contraponto com seções diferentes.
- **Cenas:** até 40 configurações com título e etapa (Hipótese, Experimento, Conclusão), navegação e reordenação. Salvas neste navegador, exportáveis/importáveis em JSON. A importação acrescenta cenas e valida formato, tamanho e limites. Rotação, abertura, revolução e corte paralelo também podem ser guardados.

As experiências anteriores estão em **Explorar → Rotação, revolução e abertura**. Restaurar visualização repõe câmera, zoom e destaques; Reiniciar repõe a exploração. A sequência de aula permanece guardada.

As fontes novas ficam em `assets/geometry-workbench-model.js`, `geometry-workbench-render.js` e `geometry-workbench.js`. Os testes de `tests/workbench.test.mjs` verificam conservação de áreas, vínculos, seções, escala, Cavalieri, construções e arquivos de cenas. As capturas de revisão ficam em `.impeccable/review/`.

## O que mudou nesta rodada

### Geometria espacial

- Área em **u.a.** e volume em **u.v.** em todas as visualizações.
- Cubo, prisma e pirâmide com faces articuladas, de 0% a 100% de abertura.
- Cilindro e cone com desenrolamento contínuo da superfície lateral e abertura das bases.
- A largura b aparece como medida no prisma retangular.
- Pirâmide: diagonal da base, triângulo do apótema lateral e triângulo da aresta lateral, com ângulo reto e cálculo pelo teorema de Pitágoras.
- Cilindro, cone e esfera gerados por rotação de uma figura plana, entre 0° e 360°, em torno do eixo x ou y.
- Esfera: calota/segmento esférico e cunha, com raio, altura ou ângulo ajustáveis.
- Vistas frontal, traseira, laterais direita/esquerda, superior, inferior e perspectiva 3D. A escolha funciona também na planificação e na revolução; arrastar ou usar as setas ativa a rotação livre.
- Rotação por arraste ou setas, zoom pelo scroll do mouse ou botões, faces, arestas, vértices, medidas, geratriz e exportação SVG.

### Funções

- Ordem: afim, quadrática, exponencial, logística, logarítmica, trigonométrica e modular.
- Família como primeira escolha, função principal com coeficientes e até cinco campos de comparação. Expressões podem usar a, b, c e d para acompanhar os controles. Cores junto ao gráfico e visibilidade individual.
- Botão de reprodução/pausa em cada coeficiente. A animação para ao trocar de exploração ou ocultar a aba.
- Coordenadas ao passar o ponteiro, arraste com o botão esquerdo para mover a janela, zoom pelo scroll ou botões e janela manual dos eixos x/y (Enter ou Aplicar janela).
- Ímã nas interseções próximas ao ponteiro, incluindo tangências. Cálculo numérico na janela visível, com rejeição de falsos cruzamentos em assíntotas; curvas coincidentes não geram pontos isolados.
- Fórmulas das famílias compostas em MathML local, com frações, expoentes e índices. Botão Limpar funções remove comparações e mantém a curva principal.
- b é identificado como coeficiente linear na afim e amplitude no seno/cosseno (amplitude geométrica |b|); na tangente, escala vertical. Interface compacta para projeção a 100%; controles laterais com rolagem própria.
- Domínio natural por padrão. A restrição opcional do domínio é diferente da janela visível do gráfico.
- Seno, cosseno e tangente na forma **a + b · trig(cx + d)**. Eixo x em radianos; máximos/mínimos e assíntotas tracejados; fórmula e cálculo do período.
- A função logística também está acessível por um atalho na função exponencial.
- Informações algébricas e tabela de valores da equação selecionada.

### Gráfico para avaliações

- Até cinco expressões, oito cores, pontos com rótulos e projeções nos eixos.
- Eixo x numérico ou em radianos; nomes dos eixos sem itálico, com negrito opcional; janela e dimensões em centímetros.
- Símbolo y à esquerda do eixo vertical e x abaixo do horizontal em todos os gráficos. Zero oculto por padrão, com opção de exibição no editor de avaliações. Nomes dos eixos com margens próprias. Malha recortada no mesmo retângulo dos eixos. Passos independentes nos eixos (incluindo pi/2), com espaçamento automático quando vazios. Graduações muito densas omitem rótulos para evitar sobreposição.
- Modo de graduação regular ou somente valores dos pontos destacados, com separação de milhares por espaço. Marcadores nos eixos aparecem inteiros; rótulos e números recebem espaço livre das linhas.
- Enter também aplica largura/altura em centímetros.
- Frações de radianos compostas em SVG (numerador e denominador empilhados) e cálculo do período com frações MathML.
- Fixar pontos especiais: localiza zeros, interseções e extremos na janela atual. Pontos fixados mantêm suas coordenadas e são incluídos no SVG/PNG; podem ser removidos individualmente.
- Espessura independente por curva entre 0,25 e 6 pt, preservada nas exportações.
- Domínio e opção de mostrar equação junto de cada expressão. Malha opcional; traços finos e fonte Calibri quando instalada (Arial/sans-serif como alternativa). A Calibri não é redistribuída no projeto.
- Exportação **SVG vetorial em centímetros e PNG a 300 dpi com fundo transparente**, sem marca d’água. O PNG inclui metadados de resolução física.
- Use `x^2`, `2x`, `sen(x)`, `cos(x)`, `tan(x)`, `sqrt(x)`, `ln(x)`, `log(x)`, `exp(x)`, `abs(x)` ou `|x|`. `log` usa base 10; `ln`, base e. Aceita pi e vírgula decimal. Por exemplo: `2sen(x) + 1`.
- Expressões aritméticas passam por um analisador próprio, sem executar JavaScript. Limite de 240 caracteres por expressão e 12 pontos destacados.

O diálogo **Sobre o projeto** contém somente os dois parágrafos solicitados, sem links externos.

Estatística e probabilidade permanecem disponíveis com suas funções anteriores, aguardando a próxima rodada de alterações.

## Editar e verificar

Os módulos legíveis ficam em `assets/`. Depois de editar JavaScript, gere novamente o arquivo usado pelo navegador:

```sh
npm run build
npm test
```

A geração usa esbuild 0.28.2 pelo npm e pode precisar de internet na primeira execução. O site pronto não depende de serviços externos.

Os 56 grupos de testes verificam cálculos, distribuições, planificações, conservação de áreas, calota e cunha, sólidos de revolução, domínios, períodos, expressões livres e SVG. Os fluxos principais também foram conferidos no navegador, incluindo comparações digitadas, cinco campos, cores, zoom por scroll, coordenadas, tipografia e exportação PNG.

## Estrutura

- `index.html`: página de entrada, funciona também por abertura local.
- `assets/app.js`: navegação e laboratórios de estatística/probabilidade.
- `assets/geometry-model.js`: geometrias, troncos e cálculos de partes da esfera.
- `assets/geometry-lab.js`: controles e renderização dos sólidos.
- `assets/function-math.js`: famílias e analisador de expressões.
- `assets/functions-lab.js`: interface de funções e editor livre.
- `assets/plot.js`: traçado, coordenadas e exportação.
- `assets/plot-utils.js`: zoom, translação, centímetros e resolução física do PNG.
- `assets/graph-analysis.js`: interseções numéricas para o ímã.
- `assets/app.bundle.js`: arquivo gerado; não editar diretamente.
- `assets/style.css`, `fonts.css` e arquivos TTF: estilo e fontes locais.
- `tests/`: testes matemáticos e de exportação.
- `scripts/serve.mjs`: servidor local de desenvolvimento.

## Convenções dos modelos

- Sólidos retos; pirâmide de base quadrada com vértice sobre o centro.
- A esfera não possui planificação plana exata sem deformação. Essa opção permanece indisponível; sua construção por revolução é explorável.
- Superfícies curvas usam malhas visuais; as medidas exibidas usam fórmulas analíticas. No teste, a diferença de área das malhas desenvolvidas ficou abaixo de 0,2%.
- A calota é a superfície curva; seu volume é o volume do segmento esférico correspondente. Na cunha, a área total inclui os dois cortes semicirculares, exceto na volta completa.
- As animações de revolução exibem o volume varrido e a área do sólido completo, com rótulos distintos.
- As curvas são amostradas numericamente e refinadas perto de variações rápidas; a figura é um modelo visual, não uma demonstração. Para funções muito oscilatórias, ajuste a janela.
- O estado permanece ao navegar entre laboratórios na mesma aba. Recarregar reinicia a sessão; o botão Compartilhar inclui os parâmetros no link. Um link `file://` só é útil no mesmo computador; após a publicação, o compartilhamento usa o endereço público.
- Fontes DM Sans e Manrope locais, com licenças SIL OFL na pasta `assets`. Sem analytics, contas ou chamadas a APIs durante as explorações.

## Revisão de gráficos e troncos

- Comparações aceitam Enter; a seção de propriedades e tabela foi removida das famílias.
- Gráficos para avaliações iniciam em 15 × 10 cm. Controles de posição movem os nomes dos eixos e os rótulos dos pontos; os ajustes persistem no compartilhamento e na exportação.
- Gráficos permitem arraste, zoom por roda e pinça com dois ponteiros. A transição de dois para um toque preserva a janela sem saltos.
- Dimensões principais dos sólidos chegam a 20. Cone e pirâmide oferecem troncos com base menor ajustável, planificação dinâmica e métricas próprias; o cone também admite revolução de um trapézio.
- Fórmulas de área e volume são linhas MathML separadas. A diagonal da base quadrada mantém a forma exata a√2.
- Testes automatizados cobrem gestos de dois ponteiros. A inspeção visual cobre navegador e largura de celular; não substitui um teste de toque em aparelho físico.

## AR · realidade aumentada

O botão **AR** na barra 3D prepara o sólido principal com suas dimensões e abre uma prévia. Toque em **AR** nessa prévia para iniciar a câmera em aparelhos compatíveis: Chrome/Android com WebXR e ARCore; Safari/iPhone ou iPad com Quick Look. A câmera só é solicitada ao iniciar AR. No computador, é possível copiar o link da configuração para abri-lo no celular.

A geometria é gerada localmente em GLB, com escala inicial de 1 unidade = 5 cm. O usuário pode redimensionar no ambiente. O componente oficial `@google/model-viewer` 4.2.0 é distribuído em `assets/vendor/`, com licença Apache 2.0, e só carrega ao tocar em AR. No iOS, ele converte o modelo para USDZ no próprio aparelho. Scene Viewer não é utilizado porque os modelos dinâmicos são gerados no navegador, sem endereço público de arquivo.

Nas experiências de sólidos inscritos, AR mostra o sólido interno com as dimensões calculadas. A primeira versão leva o sólido completo; cortes inclinados, planificações, rótulos, seleções e construções auxiliares permanecem no laboratório. O rastreamento da câmera e o posicionamento físico exigem validação em celular real; as verificações nesta entrega cobrem os arquivos 3D, dimensões, prévia e interface responsiva.

## Cores, transparência e arestas no 3D

Em **Cor e transparência**, escolha Bases e faces (bases verdes e laterais em cores distintas), uma das cinco cores ou uma cor personalizada. O controle de transparência vai de 0% a 85%, com arestas independentes. As mesmas opções estão na prévia AR e são preservadas no link da configuração. Na esfera, os contornos do AR são linhas de referência, não arestas.

O modelo AR usa materiais com cor e transparência e arestas tubulares, exportadas como superfícies para compatibilidade com Quick Look. A câmera e a aparência no ambiente ainda exigem conferência em aparelho real; a prévia foi verificada no navegador.
