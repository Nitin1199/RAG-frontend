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

Tokens are kept in memory only, so a reload restores the session with a hidden call to Auth0 (`prompt=none`).

### Consent screen on every login, or signed out after every reload

Auth0 asks the user to confirm the application on each login when its callback is a `localhost` address. A hidden call cannot show that screen, so reload can fail too. For local development you can turn off **Non-Verifiable Callback URI End-User Confirmation** (Applications → your SPA → Settings → Advanced Settings → OAuth). Auth0 [strongly recommends](https://auth0.com/docs/secure/security-guidance/measures-against-app-impersonation) keeping it on in production.

If reload still signs you out, look for **Failed Silent Auth** in the Auth0 tenant logs. `login_required` usually means the browser is blocking the Auth0 cookie as third-party.

## Checks

```bash
npm run build   # type-check and production build
npm run lint
npm test        # unit tests (Node) and chat component tests (Vitest)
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

The Knowledge Base page (`/admin/knowledge`) lists and uploads documents. While any listed document is waiting or processing, the list is read again every 10 seconds. The list shows each document's current status. A document can be opened at `/admin/knowledge/<id>`, which shows every status change. Documents can be reindexed, given a new version or deleted.

Administration needs the backend's `status=active` user list. Dashboard counts are made by reading the user lists, because there is no count endpoint.
