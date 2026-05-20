# Multi-Project RAG — Frontend

React + TypeScript UI for the Multi-Project RAG system. Pairs with the FastAPI backend in the companion repo.

## Stack

- **React** 18 + **TypeScript** + **Vite**
- **TailwindCSS**
- **Zustand** — typed state stores
- **Axios** — typed HTTP client
- **React Router**
- **pnpm** as the package manager

## Layout

```
frontend/
├── index.html
├── package.json
├── pnpm-lock.yaml          (generated on first install)
├── .npmrc                  pnpm settings
├── tsconfig.json           Project references
├── tsconfig.app.json       App TS config (strict)
├── tsconfig.node.json      Build-tools TS config
├── vite.config.ts          Dev proxy /api → http://localhost:8000
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── pages/
    │   ├── ChatPage.tsx
    │   ├── AdminLoginPage.tsx
    │   └── AdminPanelPage.tsx
    ├── components/
    │   ├── ChatWindow.tsx
    │   ├── ChatInput.tsx
    │   ├── ProjectSwitcher.tsx
    │   ├── ProjectCreator.tsx
    │   ├── DocumentUploader.tsx
    │   ├── RelationsManager.tsx
    │   └── SessionExportImport.tsx
    ├── layouts/
    │   └── MainLayout.tsx
    ├── services/
    │   └── api.ts          Axios client + endpoint wrappers + API types
    ├── store/              Typed Zustand stores
    │   ├── useSessionStore.ts
    │   ├── useAdminStore.ts
    │   └── useProjectStore.ts
    ├── hooks/
    │   └── useHeartbeat.ts
    └── utils/
        └── download.ts
```

## Setup

```bash
# install pnpm once if you don't have it
npm install -g pnpm   # or: corepack enable && corepack prepare pnpm@latest --activate

pnpm install
pnpm dev              # http://localhost:5173
```

Vite proxies `/api/*` to `http://localhost:8000` (see `vite.config.ts`). Start the backend first.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Start Vite dev server on `:5173` |
| `pnpm build` | Type-check then build to `dist/` |
| `pnpm preview` | Serve the production build |
| `pnpm typecheck` | TypeScript-only check (no emit) |

## Features

- **Project switcher** — list projects with chunk counts; click to switch.
- **Chat** — messages and citations rendered per project; memory isolated per project within a session.
- **Admin login** — single-admin enforcement; heartbeat ping every 30s.
- **Admin panel** — create project, upload PDF/DOCX/TXT/CSV, manage relations, delete project.
- **Export session** — downloads conversational memory as JSON.
- **Import session** — restores memory; backend silently drops references to missing projects.

## Backend dependency

The backend expects:

- `GET /projects`
- `POST /session/create`, `POST /session/end`, `POST /chat`, `POST /project/switch`
- `GET /session/export`, `POST /session/import`
- Admin: `/admin/login`, `/admin/heartbeat`, `/admin/logout`, `/admin/status`
- Admin write: `/project/create`, `/project/upload`, `/project/relation/{add,remove}`, `DELETE /project/delete/{id}`

API request/response types live in [`src/services/api.ts`](./src/services/api.ts) and mirror the backend Pydantic schemas. Keep them in sync.

The admin session id is stored in `localStorage` and sent on every request as the `X-Admin-Session` header.

## Notes

- Sessions are RAM-only on the backend. They die on server restart or 30 minutes of inactivity. Use **Export session** to keep history.
- Only an admin can create projects, upload documents, or change relations. Regular users can only chat and switch.
- `tsconfig.app.json` has `strict: true` plus `noUnusedLocals` / `noUnusedParameters`. Keep it that way — it catches drift between API types and components.
