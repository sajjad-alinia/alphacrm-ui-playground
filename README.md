# AlphaCRM UI Playground

Live demo: **https://sajjad-alinia.github.io/alphacrm-ui-playground/**

A small, standalone playground for evaluating the UI technologies planned for AlphaCRM. It is a
technical demo with **mock data only**: no backend, authentication, database or API calls.

It lets you compare:

- English / Persian (فارسی) / German with live RTL/LTR switching
- Six selectable shadcn/ui themes (3 light, 3 dark)
- A localized date picker: Gregorian (en, de) and Jalali (fa), with a calendar-independent value
- A TanStack Table customer list with sorting, search, pagination, row selection and dialogs

## Tech stack

Vite+ (`vp`), React 19, TypeScript (strict), Tailwind CSS v4, shadcn/ui + Radix UI, TanStack Table,
i18next / react-i18next, next-themes, lucide-react, DayPicker v10 (`@daypicker/react`,
`@daypicker/persian`).

## Local development

Requires Node.js and pnpm (version pinned in `package.json`).

```bash
pnpm install
pnpm exec vp dev       # http://localhost:5173 (base path "/")
```

## Checks, tests and build

```bash
pnpm exec vp check --deny-warnings   # format, lint, type-check
pnpm exec vp test run                # Vitest + React Testing Library
pnpm exec vp build                   # production build into dist/
pnpm exec vp preview                 # serve the production build
```

## Deployment (GitHub Pages)

Pushing to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which installs
dependencies with a frozen lockfile, runs check + tests, builds with `vp build`, and publishes
`dist/` with the official `actions/deploy-pages`. It can also be started manually (`workflow_dispatch`).

GitHub Pages serves the site under `/alphacrm-ui-playground/`, so [`vite.config.ts`](vite.config.ts)
sets `base` to that path for production builds only; `vp dev` and tests keep using `/`.
If you fork or rename the repository, change `REPO_NAME` in `vite.config.ts`.

Repository setting: **Settings → Pages → Source: GitHub Actions**.
