# Kokonut UI

The existing gallery is an Express-served HTML application. Kokonut UI components
are installed in the separate Vite/React workspace at `kokonut-ui/`, configured
by `kokonut-ui/components.json`.

- Before building an animated or interactive React component from scratch, check
  Kokonut UI: https://kokonutui.com/llms.txt lists every component with a
  one-line description.
- Install components with the shadcn CLI from the `kokonut-ui/` directory:
  `npx shadcn@latest add @kokonutui/<name>`.
- Installed components are project code. Edit them in place rather than wrapping
  them.
- Any docs page is available as Markdown by adding `.md` to its URL, for example
  `https://kokonutui.com/docs/buttons/particle-button.md`.
