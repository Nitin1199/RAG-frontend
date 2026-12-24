# Azure AI Knowledge Assistant (frontend)

React + TypeScript + Vite frontend for [`../azure-foundry-chatbot`](../azure-foundry-chatbot).

## Run

```bash
npm install
cp .env.example .env   # values are used from Phase 2
npm run dev            # http://localhost:5173
```

The port is fixed at 5173 because the backend's default CORS origin is `http://localhost:5173`.

## Checks

```bash
npm run build   # type-check and production build
npm run lint
```

## Layout

| Folder | Contents |
| --- | --- |
| `src/routes` | Router definition |
| `src/pages` | One component per route |
| `src/components/layout` | Sidebar, header, mobile navigation |
| `src/components/chat` | Chat thread, messages, Markdown, sources, composer |
| `src/components/conversations` | Conversation list |
| `src/components/common` | Shared pieces |
| `src/components/ui` | shadcn/ui components |
| `src/context`, `src/hooks`, `src/lib`, `src/config` | Theme, current user, preferences, constants |
| `src/types` | Shapes shared with the backend API |

Only UI preferences (theme, sidebar state) are kept in `localStorage`.

## Status

Phase 1 of 5: layout, design and chat components. No sign-in or API calls yet, so admin links are hidden.
