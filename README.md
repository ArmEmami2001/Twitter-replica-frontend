# ChirpSphere Frontend

React + Vite interface for the Django Twitter backend. Implements authentication, social feed, profiles, and chat with graceful WebSocket fallbacks.

## Prerequisites

- Node.js 18+
- Backend server running on `http://127.0.0.1:8000` (or update `.env`)

## Getting Started

```bash
cd Frontend
npm install
npm run dev
```

The dev server runs on `http://localhost:3000` to match the backend CORS allow-list.

## Environment

Create a `.env` in `Frontend/` to customise endpoints:

```
VITE_API_URL=http://127.0.0.1:8000
VITE_WS_URL=ws://127.0.0.1:8000
```

## Available Scripts

- `npm run dev` – start development server
- `npm run build` – type-check + production build
- `npm run preview` – preview production build

## Features

- **Auth:** registration, login (JWT), persisted sessions, profile bootstrap
- **Feed:** timeline, create/edit/delete posts, like/unlike, infinite scroll
- **Profiles:** stats, follow/unfollow, user timelines, search bar
- **Chat:** room list, unread counts, live updates (WebSocket with HTTP fallback)
- **UI:** Tailwind styling, reusable components, responsive layouts

## Project Structure

```
src/
  app/             # router & query client
  components/      # layout + UI primitives
  features/        # auth, feed, profile, chat domains
  hooks/           # custom hooks (e.g. chat socket)
  lib/             # axios, env, utilities
  store/           # zustand auth store
  types/           # shared DTO types
```

## Notes

- Tokens are stored with Zustand `persist`; logout clears storage and cache.
- WebSocket auth relies on backend session support; falls back to REST send if unavailable.
- Query invalidation keeps timelines and rooms in sync after mutations.
# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
