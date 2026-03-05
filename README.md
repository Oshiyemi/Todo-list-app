# Taskflow Todo App

A polished, local-first todo application built with Next.js App Router. It supports advanced task planning (priorities, due dates, tags, recurrence, reminders), list and board views, bulk actions, and a lightweight guest profile experience without fake authentication claims.

## Screenshots

Add screenshots after running locally:

- `docs/screenshots/dashboard.png` - main workspace
- `docs/screenshots/board-view.png` - kanban board
- `docs/screenshots/task-dialog.png` - task editor modal

## Tech Stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS 4
- Radix UI primitives (via shadcn-style components)
- Sonner (toasts)
- Recharts (insights chart)
- Zod + React Hook Form (validation/forms)
- Vitest + Testing Library (tests)

## Features

- Local guest profile (display name + notification preference)
- Task model with title, description, status, priority, due date, tags
- Metadata fields: `createdAt`, `updatedAt`, `completedAt`
- Recurring tasks (daily/weekly/monthly) with next occurrence generation
- Reminder scheduling with browser notification opt-in
- Search, status/priority/tag filters, and sorting
- List view and board (kanban) view
- Drag-and-drop reordering (manual sort mode)
- Inline title editing and full detail modal editing
- Bulk actions: complete, delete, set priority
- Delete undo toasts and confirmation flow for clear completed
- Productivity widget: completed today/week, overdue count, 7-day trend
- Accessibility-focused interactions (keyboard submit/escape, labels, focus styles)

## Setup

1. Install dependencies:

```bash
pnpm install
```

2. Start dev server:

```bash
pnpm dev
```

3. Open the app:

```text
http://localhost:3000
```

## Quality Commands

```bash
pnpm lint
pnpm test
pnpm format
```

To auto-format:

```bash
pnpm format:write
```

## Architecture Notes

- `features/tasks/`
- `components/`
- `services/`
- `utils/`

### Highlights

- `features/tasks/hooks/useTasks.ts`
- `services/task-service.ts`
- `services/profile-service.ts`
- `services/notification-service.ts`
- `utils/validation.ts`

The task hook coordinates local persistence, filtering/sorting, recurrence, reminders, selection/bulk actions, and derived insights while UI stays component-focused.

## Security and Safety

- No API keys or secrets are hardcoded in frontend code
- `.env` files are gitignored and `.env.example` is present
- User input is sanitized before storage/rendering
- No `dangerouslySetInnerHTML` usage in task-rendering flows

## What I'd Improve Next

- Optional backend sync for multi-device support
- Calendar timeline view and recurring rule exceptions
- Offline-first conflict resolution strategy
- Richer analytics with longer trend windows and category segmentation
- E2E tests (Playwright) for interaction-heavy flows

## Changelog (Current Refactor)

- Added a feature-based architecture (`features/tasks`, `services`, `utils`)
- Upgraded task schema and added migration from legacy localStorage format
- Added list/board views, drag reorder, bulk actions, and advanced filters
- Added recurrence logic, reminder notifications, and productivity insights
- Added robust form validation and improved empty/loading states
- Added undo delete flows, clear-completed confirmation, and better accessibility
- Added lint/format/test tooling with initial hook-level test coverage