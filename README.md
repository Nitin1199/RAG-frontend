# Azure AI Knowledge Assistant (frontend)

React + TypeScript + Vite frontend for [`../azure-foundry-chatbot`](../azure-foundry-chatbot).

## Run

```bash
npm install
cp .env.example .env   # then fill in your values
npm run dev            # http://localhost:5173
```

The port is fixed at 5173 because the backend's default CORS origin is `http://localhost:5173`.

## Sign-in setup

In Auth0:

1. Create a **Single Page Application**. Set its allowed callback URL, logout URL and web origin to `http://localhost:5173`.
2. On the API whose identifier is the backend's `AUTH0_AUDIENCE`, turn on **RBAC** and **Add Permissions in the Access Token**.
3. Make sure your user has the `access:rag` permission.
4. Allow the SPA to use the API: in **Applications → APIs → your API → Application Access**, grant your SPA **user-delegated** access with the `access:rag` permission. Without this, login fails with `Client "…" is not authorized to access resource server`.

`VITE_API_BASE_URL` is the backend (`http://localhost:3000`), not this app. Restart the dev server after changing `.env`.

Tokens are kept in memory only. After a reload, the browser may ask you to sign in again if it blocks third-party cookies.

## Checks

```bash
npm run build   # type-check and production build
npm run lint
```

## Layout

| Folder | Contents |
| --- | --- |
| `src/api` | HTTP client, error mapping, API calls |
| `src/routes` | Router and access guards |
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

All five phases are built: sign-in, chat, saved conversations and user administration.

Administration needs the backend's `status=active` user list. Dashboard counts are made by reading the user lists, because there is no count endpoint.
