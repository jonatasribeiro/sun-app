# sun-app — CLAUDE.md

Mobile app do FinTree, construído na plataforma **Eitri** (micro-app framework da Calindra). Este é o principal ponto de contato do usuário com a plataforma.

> **Importante:** este projeto **não é React Native**. O Eitri renderiza via WebView — o ambiente de execução é web, não nativo. Isso significa que propriedades CSS padrão funcionam normalmente nos estilos inline (ex: `background: "linear-gradient(...)"`, `border`, `transition`). Não use suposições de React Native (ex: `StyleSheet`, `Platform`, `Dimensions`).

## Stack e versões

| Dependência | Versão | Papel |
|---|---|---|
| `eitri-luminus` | 2.22.6 | Biblioteca de componentes UI (DaisyUI + Tailwind) |
| `eitri-bifrost` | 5.0.0 | Bridge de API: navegação, HTTP, acesso ao host app |
| `eitri-commons` | 2.2.1 | Utilitários Eitri |
| `eitri-i18n` | via `i18n` dep | Internacionalização (wrapper de `react-i18next`) |

> Nunca instale pacotes npm diretamente. Dependências Eitri são gerenciadas via `eitri-app.conf.js`. Para adicionar libs de terceiros, consultar a documentação Eitri.

## Comandos

```bash
eitri start           # dev server — escanear QR no Eitri Play app
eitri test            # rodar testes (Jest)
eitri push-version    # subir versão ao Eitri Console
eitri publish -e <env-id>  # publicar em ambiente específico
```

## Estrutura de pastas

```
src/
  views/          # Telas da aplicação — uma por rota Eitri
  components/     # Componentes reutilizáveis
  services/       # Lógica de negócio e chamadas à trunk-api
  assets/
    images/       # .webp, .png, .jpg
    icons/        # .svg
    styles/
      global.css  # Classes CSS globais customizadas (ex: .btn-back). Importe onde necessário.
  locales/
    pt/translation.json   # Português (padrão)
    en/translation.json
    es/translation.json
  tests/          # Testes unitários Jest (*.test.js)
```

## Padrões e convenções

### Navegação

Use sempre `Eitri.navigation.navigate` para ir a outra tela e `Eitri.navigation.back()` para voltar:

```jsx
import Eitri from "eitri-bifrost";

// Ir para uma tela
Eitri.navigation.navigate({ path: "/NomePasta/NomeView" });

// Voltar
Eitri.navigation.back();
```

O path corresponde à estrutura de pastas dentro de `src/views/`. Exemplo: `src/views/Objectives/ObjectiveDetail.jsx` → `/Objectives/ObjectiveDetail`.

### Componentes UI (eitri-luminus 2.22.6)

Documentação: `https://cdn.83io.com.br/library/luminus-ui/doc/2.22.6/`

Importe sempre do `eitri-luminus`. Toda tela usa `<Page>` como raiz.

#### Catálogo completo de componentes

| Categoria | Componentes |
|---|---|
| **Basic** | `Page`, `View`, `Text`, `Image`, `Video`, `Markdown` |
| **Display** | `Accordion`, `Avatar`, `Badge`, `Card`, `Carousel` + `Carousel.Item`, `Chat`, `Timeline` |
| **Input** | `Button`, `Checkbox`, `Dropdown`, `FormControl`, `Select`, `TextInput` |
| **Feedback** | `Alert`, `Loading`, `Progress`, `Skeleton` + `SkeletonLine` + `SkeletonCircle`, `Toast`, `Tooltip` |
| **Layout** | `Artboard`, `Divider`, `Hero`, `Stack` |
| **Navigation** | `Breadcrumbs`, `Modal`, `Steps` |
| **Others** | `Fullscreen`, `HTMLRenderer`, `QRCode`, `Webview` |

> **Não existe** componente `Icon` nem `ScrollView` no Luminus 2.22.6.

#### Page

Raiz obrigatória de toda tela. Não aplica scroll automaticamente.

```jsx
<Page className="w-screen h-screen bg-[#f8faf7]">...</Page>
```

#### View

Container flexível. Suporta qualquer classe Tailwind. Para scroll, use `style={{ overflowY: "auto" }}` — funciona porque o ambiente é WebView (não React Native).

```jsx
// Scroll vertical
<View style={{ overflowY: "auto", flex: 1 }}>...</View>

// Posicionamento fixo (funciona no WebView)
<View style={{ position: "fixed", bottom: 0, left: 0, zIndex: 50 }}>...</View>

// Sticky
<View style={{ position: "sticky", top: 0, zIndex: 50 }}>...</View>
```

Métodos disponíveis via `ref`: `scrollIntoView(options?)`, `getScrollPosition()`, `setScrollPosition(x, y)`.

#### Text

Prop `render` define o elemento semântico HTML: `h1`, `h2`, `h3`, `h4`, `p`, `span`. Suporta BBCode.

```jsx
<Text render="h1" className="text-3xl font-bold text-primary">Título</Text>
<Text render="p" className="text-base" style={{ color: "#414942" }}>Parágrafo</Text>
```

#### Button

Cor controlada exclusivamente via `className` com classes DaisyUI. **`style={{ backgroundColor }}` não sobrescreve o estilo do componente.**

```jsx
// Variantes DaisyUI disponíveis:
<Button className="btn btn-primary">Principal</Button>
<Button className="btn btn-secondary">Secundário</Button>
<Button className="btn btn-accent">Acento</Button>
<Button className="btn btn-danger">Perigo</Button>
<Button className="btn btn-ghost">Ghost</Button>
<Button className="btn btn-circle">Circular</Button>

// Para cor customizada fora do tema, use um wrapper View estilizado
// ou sobrescreva com classe Tailwind arbitrária: className="bg-[#ffffff] text-[#2D7A4F]"
```

Props: `className`, `onClick`, `disabled`, `linkToModal`, `id`.

> **Button ignora classes de layout flex no próprio elemento.** Para empilhar ícone + texto verticalmente, envolva o conteúdo num `View`:
> ```jsx
> <Button className="btn btn-ghost px-3 py-1">
>   <View className="flex flex-col items-center gap-1">
>     <Text>🏠</Text>
>     <Text>Home</Text>
>   </View>
> </Button>
> ```

#### Image

```jsx
<Image src={importedAsset} className="w-full h-60 object-cover" />
<Image src="https://..." className="w-48 h-48 rounded-full" />
```

#### Carousel

Componente de carrossel com suporte a swipe nativo, controlado por `config` e opcionalmente por `ref`.

```jsx
import { Carousel } from "eitri-luminus";
import { useRef, useState } from "react";

const ref = useRef();
const [current, setCurrent] = useState(0);

<Carousel
  ref={ref}
  config={{
    showArrows: false,       // oculta setas nativas
    showIndicators: false,   // oculta dots nativos
    loop: false,
    autoPlay: false,
    interval: 3000,          // ms (para autoPlay)
    onChange: setCurrent,    // callback com índice atual
    currentSlide: 0,         // controle programático
  }}
>
  <Carousel.Item className="w-full">Slide 1</Carousel.Item>
  <Carousel.Item className="w-full">Slide 2</Carousel.Item>
</Carousel>

// Métodos do ref:
ref.current.next()
ref.current.prev()
ref.current.goToSlide(2)
ref.current.getCurrentIndex()
ref.current.startAutoPlay()
ref.current.stopAutoPlay()
```

#### Sem Icon — use emoji como substituto

Não há componente `Icon` no Luminus 2.22.6. Use emoji como fallback até que ilustrações finais sejam fornecidas:

| Material Symbol | Substituto |
|---|---|
| `notifications` | 🔔 |
| `home` | 🏠 |
| `account_balance` | 🏦 |
| `track_changes` | 🎯 |
| `person` | 👤 |
| `nature` / `eco` | 🌿 🌱 🌳 |

#### Estilização: CSS padrão funciona

O ambiente é WebView — use CSS normal no `style` prop:

```jsx
// Gradiente
style={{ background: "linear-gradient(135deg, #096138, #2D7A4F)" }}

// Glassmorphism
style={{ backgroundColor: "rgba(248,250,247,0.9)", backdropFilter: "blur(20px)" }}

// Aspect ratio
style={{ aspectRatio: "4/5" }}

// Gradiente sobre imagem
style={{ background: "linear-gradient(to top, rgba(9,97,56,0.8), transparent)" }}
```

#### Tema DaisyUI (eitri-app.conf.js)

O tema `fintree` está configurado em `eitri-app.conf.js`. Classes DaisyUI como `text-primary`, `bg-primary`, `btn-primary` usam esses tokens. Para cores fora do tema, use Tailwind arbitrary values:

```jsx
className="bg-[#f1f4f0] text-[#414942]"
```

#### Tipografia

As fontes **Plus Jakarta Sans** e **Inter** são carregadas globalmente via `@import` no `src/assets/styles/global.css`, que é importado em `src/providers/__main__.jsx`. Estão disponíveis em todo o app sem necessidade de import adicional.

- `Inter` é a fonte padrão (`*` no CSS global)
- `Plus Jakarta Sans` está disponível via classe `.font-headline` ou `style={{ fontFamily: "Plus Jakarta Sans" }}`

Para adicionar outras fontes globais, edite `src/assets/styles/global.css`.

#### TextInput

Componente de entrada de texto. Suporta masking e `type` HTML (`number`, `text`, `email`).

**`onChange` recebe um evento DOM** — use `e.target.value`, não o argumento diretamente:

```jsx
<TextInput
  value={value}
  onChange={(e) => setValue(e.target.value)}
  placeholder="0"
  type="number"
  onSubmit={() => handleSubmit()}
/>
```

Props principais: `value`, `defaultValue`, `placeholder`, `disabled`, `onChange`, `onSubmit`, `mask`, `variant` (`"text"` | `"mask"`), `insideLeft`, `insideRight`, `submitOnFill`, `nextInputId`, `previousInputId`.

Para inputs minimalistas (borda inferior apenas), zere o estilo padrão via `style`:

```jsx
<TextInput
  value={value}
  onChange={(e) => setValue(e.target.value)}
  style={{
    border: "none",
    borderBottom: "2px solid #096138",
    borderRadius: 0,
    backgroundColor: "transparent",
    outline: "none",
  }}
/>
```

#### Loading

Indicador de carregamento inline. Use dentro de `Button` para estados de submissão:

```jsx
import { Loading } from "eitri-luminus";
<Button disabled={loading}>{loading ? <Loading /> : "Enviar"}</Button>
```

#### Skeleton

Para estados de carregamento de listas/cards:

```jsx
import { Skeleton } from "eitri-luminus";
<View className="w-full h-24 rounded-[1.5rem] overflow-hidden">
  <Skeleton className="w-full h-full" />
</View>
```

### HTTP / trunk-api

Use `Eitri.http` para todas as chamadas à trunk-api. Nunca use `fetch` ou `axios` diretamente:

```jsx
import Eitri from "eitri-bifrost";

// GET
const response = await Eitri.http.get("/objectives");
const data = response.data;

// POST
const response = await Eitri.http.post("/objectives", { title, targetAmount });
```

A base URL da trunk-api deve ser configurada centralmente (não hard-code por tela). Crie um `src/services/api.js` para encapsular configuração e interceptors se necessário.

### Internacionalização (i18n)

**Toda string visível ao usuário deve usar chave de tradução.** Nunca escreva texto literal em JSX:

```jsx
import { useTranslation } from "eitri-i18n";

export default function MyView() {
  const { t } = useTranslation();
  return <Text>{t("myView.title")}</Text>;
}
```

Adicione a chave nos três arquivos de tradução: `pt/translation.json` (obrigatório), `en/translation.json`, `es/translation.json`. O fallback é `pt-BR`.

Estrutura de chaves por domínio:

```json
{
  "objectives": { "title": "...", "empty": "..." },
  "strategies": { ... },
  "portfolio": { ... },
  "rebalancing": { ... },
  "marketplace": { ... }
}
```

### Services

Services em `src/services/` encapsulam toda lógica que não é UI. Cada domínio tem seu próprio service:

```js
// src/services/ObjectivesService.js
import Eitri from "eitri-bifrost";

export default class ObjectivesService {
  static async list() {
    const response = await Eitri.http.get("/objectives");
    return response.data;
  }

  static async create(payload) {
    const response = await Eitri.http.post("/objectives", payload);
    return response.data;
  }
}
```

Nunca faça chamadas HTTP diretamente em views ou components.

### Componentes reutilizáveis

Coloque em `src/components/`. Cada componente em arquivo próprio. Use PascalCase para nomes de arquivo e componente. Receba `props`, não acessem serviços diretamente — deixe isso para as views:

```jsx
// src/components/ObjectiveCard.jsx
export default function ObjectiveCard({ objective, onPress }) {
  const { t } = useTranslation();
  return (
    <View className="card bg-base-100 shadow p-4" onClick={onPress}>
      <Text render="h3">{objective.title}</Text>
      <Text render="p">{t("objectives.progress", { value: objective.progress })}</Text>
    </View>
  );
}
```

### Testes

Testes ficam em `src/tests/`. Nomeie como `NomeDoArquivo.test.js`. Teste services e lógica pura — não views. Use Jest:

```js
import ObjectivesService from "../services/ObjectivesService";

describe("ObjectivesService", () => {
  test("...", () => { ... });
});
```

## Domínios do FinTree a implementar

Implemente nesta ordem de prioridade:

1. **Objectives** — listar, criar, detalhar objetivos financeiros do usuário
2. **Strategies** — visualizar alocação alvo de um objetivo
3. **Portfolio** — posições reais do usuário por corretora
4. **Rebalancing** — sugestões de compra/venda para reequilibrar
5. **Marketplace** — explorar e seguir estratégias de analistas

## Design e UI

As regras de design do projeto estão em `../UI/DESIGN.md`. Consulte esse arquivo antes de criar ou modificar qualquer componente visual. Ele define paleta de cores, tipografia, espaçamentos, padrões de componentes e tom visual do produto.

Os logos da marca estão em `../UI/Logos/`. Sempre use os arquivos dessa pasta — nunca recrie ou substitua os logos.

## Restrições críticas

- **Confirmação explícita antes de qualquer operação de rebalanceamento.** Exibir tela de resumo com o que será executado, exigir confirmação do usuário. Requisito regulatório (CVM).
- **Contexto pedagógico em rebalanceamentos.** Após uma sugestão de operação, mostrar brevemente *por que* aquele ativo está sendo comprado/vendido (ex: "BOVA11 está 3% abaixo do alvo da estratégia"). Usuários que entendem o que está acontecendo têm menor churn.
- **Formatação de moeda.** Sempre usar `Intl.NumberFormat` com locale e moeda corretos. Para BRL: `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
- **Sem lógica de negócio no cliente.** Cálculos de alocação, performance e rebalanceamento são responsabilidade da trunk-api. O app apenas exibe e confirma.
