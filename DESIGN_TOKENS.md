# Variáveis de estilo

O arquivo `src/styles/tokens.css` centraliza a identidade visual do frontend. As páginas e os componentes devem consumir essas variáveis com `var(...)`, permitindo ajustar a aparência do sistema em um único lugar.

As escalas derivadas de cada tipo de perfil ficam em `src/styles/profile-palettes.css`. Elas referenciam as cores-base de `tokens.css`, portanto acompanham suas alterações. A página `/design-system` mostra todas as paletas e seus usos; `/estilos` é um atalho para a mesma página.

```css
.card {
  color: var(--color-text-primary);
  background: var(--color-surface-raised);
  border: var(--border-width) solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-6);
  box-shadow: var(--shadow-card);
}

.button:focus-visible {
  box-shadow: var(--focus-ring);
}
```

## Referência do documento

Referência: `Plano_Implementacao_Rede_Social_10_meses.pdf`, especialmente as páginas 6 e 10. O documento distingue suas telas ilustrativas do design system que será aprovado no projeto. As cores abaixo foram extraídas dos elementos gráficos dessas ilustrações; não aparecem como uma tabela de valores HEX no texto do plano.

| Uso | Variável | Valor extraído |
| --- | --- | --- |
| Fundo do aplicativo | `--color-background` | `#14101F` |
| Campos e superfície elevada | `--color-surface-raised` | `#1F1930` |
| Borda | `--color-border` | `#2B2540` |
| Borda reforçada | `--color-border-strong` | `#2F2846` |
| Texto principal | `--color-text-primary` | `#ECE8FF` |
| Texto secundário | `--color-text-secondary` | `#BDB5DD` |
| Texto de apoio | `--color-text-muted` | `#A89FC8` |
| Lavanda de destaque | `--color-brand-soft` | `#B78CFF` |
| Início do gradiente da marca | `--color-brand-violet` | `#7C4DFF` |
| Final do gradiente da marca | `--color-brand-pink` | `#E0559A` |
| Perfil Casal | `--color-profile-couple` | `#9B5CFF` |
| Perfil Mulher | `--color-profile-woman` | `#FF4F9A` |
| Perfil Homem | `--color-profile-man` | `#3D8BFF` |
| Perfil Trans | `--color-profile-trans` | `#19C3B1` |

O gradiente `--gradient-profile-lgbt` preserva as seis cores do símbolo LGBT+ da página 10: `#FF4D4D`, `#FFA84D`, `#FDE14E`, `#4DD97B`, `#4EA5FF` e `#A54EFF`. As posições das cores também seguem o gradiente extraído. O gradiente da marca usa as duas cores da referência; sua inclinação de 110 graus é uma adaptação de implementação.

## Paletas completas por perfil

Cada tipo possui 11 tons: `50`, `100`, `200`, `300`, `400`, `500`, `600`, `700`, `800`, `900` e `950`. O tom `500` preserva a cor-base; os claros misturam essa cor com branco, e os profundos com o tom neutro escuro. São derivações de design desta implementação, não valores adicionais especificados no PDF.

| Perfil | Escala de variáveis | Cor-base |
| --- | --- | --- |
| Casal | `--profile-couple-50` a `--profile-couple-950` | `--color-profile-couple` |
| Mulher | `--profile-woman-50` a `--profile-woman-950` | `--color-profile-woman` |
| Homem | `--profile-man-50` a `--profile-man-950` | `--color-profile-man` |
| Trans | `--profile-trans-50` a `--profile-trans-950` | `--color-profile-trans` |
| LGBT+ | `--profile-lgbt-50` a `--profile-lgbt-950` | Violeta de apoio + espectro de seis cores |

Os tons `50–300` servem como apoios claros; `400–600` para destaques; `700–950` para superfícies profundas. Use os tokens de texto semânticos para conteúdo legível e mantenha os nomes dos tipos junto aos identificadores coloridos. O atributo `data-profile` define aliases `--profile-accent`, `--profile-soft` e `--profile-bright` usados por cards, avatares e radar.

A página 6 determina que as cores dos tipos de perfil sejam usadas no anel da foto, nas bolhas do radar e nos filtros. Ao aplicar essas cores, preserve também o nome ou um ícone identificável: a cor não deve ser a única forma de distinguir uma opção.

## Decisões desta implementação

O documento não especifica uma família tipográfica para o aplicativo, uma escala de tamanhos, espaçamentos, raios ou duração de transições. Estes valores são decisões iniciais do frontend e podem ser ajustados após a validação visual:

- **Tipografia:** Inter hospedada no próprio projeto, com `system-ui` como alternativa. A fonte embutida no PDF é DejaVu Sans, mas isso não é apresentado como uma exigência da interface. Corpo e títulos compartilham a família para manter consistência.
- **Tamanhos:** escala de `0.75rem` a `2rem`, com títulos fluidos em `--font-size-page` e `--font-size-hero`. O texto principal usa `--font-size-md` (`1rem`); `xs` fica reservado a informação secundária.
- **Pesos e leitura:** regular 400, médio 500, semibold 600 e bold 700; entrelinha de 1.6 para leitura e 1.12 para títulos.
- **Espaçamento:** escala baseada em quatro pixels, expressa em `rem`. Por exemplo, `--space-4` é `1rem` e `--space-8` é `2rem`, respeitando a preferência de tamanho de fonte do navegador.
- **Superfícies:** `--color-surface` e `--color-surface-hover` são derivações da paleta escura para distinguir camadas e interação sem alterar a identidade.
- **Estados:** sucesso, erro e atenção têm cores claras próprias. As versões com transparência são destinadas aos fundos de avisos; os textos devem usar as cores de estado ou de texto correspondentes.
- **Formas e dimensões:** controles com altura de `3.25rem`, raios de `0.5rem` a `2rem`, largura máxima de conteúdo de `76rem` e formulário de `26rem`. Essas medidas são limites de composição, não larguras mínimas de tela.
- **Foco:** `--focus-ring` oferece uma sombra reutilizável; combine com contorno ou borda visível quando o componente precisar de maior contraste. Não remova a indicação de foco do teclado sem substituí-la.
- **Movimento:** transições de 160 e 240 milissegundos, zeradas automaticamente quando o usuário prefere movimento reduzido.
- **Profundidade:** sombras discretas e camadas nomeadas para navegação e diálogos.

## Organização e uso

| Grupo | Prefixo ou variável | Aplicação |
| --- | --- | --- |
| Cores semânticas | `--color-*` | Fundo, texto, borda, estado e tipos de perfil |
| Gradientes | `--gradient-*` | Marca, destaque suave e perfil LGBT+ |
| Tipografia | `--font-*`, `--line-height-*`, `--letter-spacing-*` | Família, escala, pesos e leitura |
| Espaçamento | `--space-*` | Margens, preenchimento e intervalos |
| Formas | `--radius-*`, `--border-width` | Cantos e bordas |
| Dimensões | `--size-*`, `--layout-*` | Controles, ícones, avatares e composição |
| Interação | `--motion-*`, `--focus-ring` | Transições e foco |
| Profundidade | `--shadow-*`, `--z-*` | Sombras e sobreposição |

Prefira as cores semânticas ao escolher estilos: um campo deve usar `--color-surface-raised`, não uma cor de perfil. As variáveis `--color-profile-*` identificam tipos de perfil; as cores de estado identificam resultados e alertas.

`--gradient-brand` preserva o gradiente ilustrado no documento. Os botões usam `--gradient-action`, que aplica uma sobreposição escura de 14% para manter o texto branco com contraste de pelo menos 4.5:1 em toda a extensão. `--color-control-border` distingue os campos interativos do fundo com contraste de pelo menos 3:1; `--color-border` permanece disponível para separadores e bordas decorativas. Essas adaptações de acessibilidade são decisões desta implementação.

Valores de media queries não aceitam `var(...)` em CSS padrão. As larguras de quebra responsiva podem aparecer diretamente nas regras, enquanto dimensões, espaços, fontes e cores dos componentes continuam consumindo os tokens.
