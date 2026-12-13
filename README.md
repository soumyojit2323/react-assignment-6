# Taskflow — Assignment 6

A responsive React task manager built with Vite, React Router, and Lucide icons. Tasks are stored in the browser's `localStorage`.

## Run locally

```sh
npm install
npm run dev
```

Run the production build with `npm run build`; check code style with `npm run lint`.

## Pages

- `/dashboard` — task totals, priority summary, and recent tasks
- `/tasks` — searchable task list with status, priority, and category filters
- `/add-task` — create tasks (the due date defaults to August 28, 2026)
- `/tasks/:id` — task details and completion controls
- `/completed` — closed tasks, protected by the demo access switch in the sidebar

The `public/_redirects` and `vercel.json` files configure SPA fallbacks for Netlify and Vercel deployments.
