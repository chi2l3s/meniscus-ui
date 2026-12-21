# Meniscus UI

Meniscus is a shadcn/ui component registry with Liquid Glass controls, navigation and overlays. It uses the Radix distribution of shadcn/ui where available and the official Base UI Toast implementation. The catalog includes every entry in the [shadcn component directory](https://ui.shadcn.com/docs/components).

## Run the catalog

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open [localhost:4173](http://127.0.0.1:4173/). Every component page has a live demo, source and an install command. Press Ctrl+K or Command+K to search. The Appearance panel changes the theme, accent, glass strength, tint opacity, animation speed and motion preference. The panel saves choices locally.

```sh
npm run typecheck
npm run registry:build
npm run registry:check
npm run build
npm run preview
```

The official shadcn CLI builds `public/r/*.json` from `registry.json`. The Vite production build includes those endpoints in `dist/r/`. The catalog uses hash routing and can run on a static HTTP host. Keep the preview process running while installing from its registry. Stop the development server before starting the production preview on the same port.

## Install into another project

Start with React 19 and Tailwind CSS 4. Run `npx shadcn@latest init` if the project has no `components.json`. Install directly from the [public catalog](https://meniscus-ui.vercel.app/#components) in one command.

```sh
npx shadcn@latest add https://meniscus-ui.vercel.app/r/tabs.json
```

For coding assistants, share the [agent guide](https://meniscus-ui.vercel.app/AGENTS.md), [component index with exports](https://meniscus-ui.vercel.app/components.json) or [llms.txt](https://meniscus-ui.vercel.app/llms.txt).

To use short component names before directory approval, run this once per project. The CLI writes the namespace configuration for you.

```sh
npx shadcn@latest registry add "@meniscus=https://meniscus-ui.vercel.app/r/{name}.json"
npx shadcn@latest add @meniscus/tabs
```

Equivalent configuration in `components.json`:

```json
{
  "registries": {
    "@meniscus": "https://meniscus-ui.vercel.app/r/{name}.json"
  }
}
```

```sh
npx shadcn@latest add @meniscus/switch
npx shadcn@latest add @meniscus/tabs @meniscus/dropdown-menu
```

Each item declares its files and dependencies. Production builds resolve nested registry links to absolute URLs. For self-hosting, set `VITE_REGISTRY_ORIGIN` to the public origin before building. Shared glass rules are merged into the Tailwind entry stylesheet. For portals, define theme variables on the document root so both the trigger and the surface share the palette.

```tsx
import { Switch } from "@/components/ui/switch"

export function AmbientMode() {
  return <Switch aria-label="Ambient mode" defaultChecked />
}
```

## Material and interaction

The default button is 50 CSS pixels high. Standalone text fields use a 52 pixel minimum height. Larger action buttons, compact variants, pill-shaped controls and inset content groups follow the proportions in the [iOS 27 design kit](https://developer.apple.com/news/?id=e2lxw9l1). Keyboard focus changes the control’s fill and ink. Editable fields, code, table values and message content support text selection.

| Setting | Default | Purpose |
| --- | --- | --- |
| `--meniscus-pigment` | `#0088FF` light, `#0091FF` dark | Accent pigment used in the switch track |
| `--meniscus-glass` | `1` | Strength of refraction and blur. Use `0` to remove the optical effect |
| `--glass-clarity` | `.72` | Glass tint opacity from 0 to 1 |
| `--spring-release-duration` | `.45` | Unitless spring duration in seconds |
| `--spring-release-bounce` | `.4` | Release bounce, below 1 |
| `--meniscus-motion` | `1` | Motion duration multiplier. Use `0` for immediate updates |
| `data-meniscus-motion` | `system` | Set on `html` to `system`, `reduce`, or `full` |

- **Switch.** Canvas 2D evaluates the Sleep 3 capsule formula, two rim samples and pigment tint. Press to lift the lens, drag across the track, or use Space. If Canvas 2D is unavailable, the Radix switch uses a CSS track and thumb.
- **Tabs.** The selected capsule tracks the pointer and projects its release to a tab. The tab list retains Radix roving focus and keyboard activation. Holding the lens expands it and magnifies the backdrop.
- **Slider.** The thumb expands while held. Its optical layer draws from the slider’s own track palette, including horizontal, vertical and inverted ranges. Arrow keys move the thumb in the configured steps.
- **Dropdown Menu.** A spring retargets to the open or closed state. The button expands in place into a rounded panel. Text blur follows spring velocity and the refraction map is built once the panel settles. Pass an explicit sideOffset to place the panel beside the trigger. Keyboard dismissal restores focus through Radix.
- **Other overlays.** Menus, popovers, dialogs and sheets use a translucent light or dark panel with 16px backdrop blur. Compact glass controls use 6px blur. In Chromium, a Canvas 2D pass generates the rounded panel’s displacement map and an SVG filter applies it to the composited backdrop. Refraction is concentrated near the rim. Browsers without SVG backdrop support use colorless CSS blur. Both paths work without WebGL.
- **Toast.** Mount `<Toaster />` once near the application root. The top island groups active notifications in a scrollable list, newest first. Each notification has its own dismissal timer, close button and optional action. Set `data: { islandSize: "small" }` to choose a standalone toast size of `small`, `medium` or `large`. Set `placement="bottom"` to use the stacked presentation.
- **Scroll Area and Sidebar.** Scroll Area supports vertical, horizontal, and two-axis scrolling. Pass `contained` to `SidebarProvider` to keep the sidebar within its layout.
- Reduced motion takes precedence over springs and transition duration. Increased contrast and reduced transparency make glass surfaces opaque.

### React motion

Interactive controls import the shared engine through the registry. No custom element loader or motion provider is needed. The [motion lab](http://127.0.0.1:4173/motion/index.html) uses JavaScript built from the same TypeScript tokens and analytical spring. See [verification](tests/MOTION.md) for the browser checks. Set spring variables on the document root for portals, or scope them to a control.

Run `npm run registry:build` after changing the tokens. Existing shadcn projects own local copies, so review their diffs before replacing files.

## License

Meniscus UI's original code is available under the [MIT License](./LICENSE). Adapted shadcn code retains its [MIT notice](./LICENSE.shadcn.md). The React Bits ShapeGrid background in the documentation site has [separate terms](./public/react-bits-license.txt) and is excluded from the component registry.

## Sources

- The component sources and adapted examples come from the official [Radix Nova registry](https://ui.shadcn.com/r/styles/radix-nova/registry.json). Toast comes from the [Base Nova registry](https://ui.shadcn.com/r/styles/base-nova/toast.json). Data Table, Date Picker and Typography are installable Meniscus implementations of shadcn documentation recipes. See [the shadcn MIT license](./LICENSE.shadcn.md).
- [shadcn Registry](https://ui.shadcn.com/docs/registry) and [Namespaces](https://ui.shadcn.com/docs/registry/namespace)
- Apple Human Interface Guidelines on [Materials](https://developer.apple.com/design/human-interface-guidelines/materials), [Color](https://developer.apple.com/design/human-interface-guidelines/color#iOS-iPadOS-system-colors) and [Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- The local Sleep 3 renderer informed the optical model and spring tuning. Control metrics follow the iOS and iPadOS 27 Community kit. The CSS and SVG materials approximate the Figma glass shader. Typography uses SF Pro where installed and otherwise falls back to the system font.
- The catalog preview uses [React Bits ShapeGrid](https://reactbits.dev/backgrounds/shape-grid). Its [license](./public/react-bits-license.txt) ships with the catalog build.
