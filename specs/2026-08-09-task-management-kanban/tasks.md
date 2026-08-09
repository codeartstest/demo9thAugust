# Task Management Dashboard (Kanban) — Implementation Tasks

**Date:** 2026-08-09
**Status:** Ready for implementation
**Azure DevOps:** Epic 181 | Task 183 | Issue 184 | Project: 9thAugust
**Source:** `spec.md` (WHAT) + `design.md` (HOW)

---

## Effort Legend

| Size | Meaning                                  |
|------|------------------------------------------|
| S    | Small — < 1 hour, single simple file     |
| M    | Medium — 1–3 hours, single complex file  |
| L    | Large — 3+ hours, multi-file or cross-cutting |

---

## Phase 1: Project Scaffolding & Foundation

These tasks establish the runnable project skeleton with all dependencies and
shared types. No UI is built in this phase.

### T1 — Initialize Vite + React + TypeScript project

- **Description:** Scaffold a Vite 5 project with the React + TypeScript
  template. Verify `npm run dev` starts the dev server and
  `npm run build` produces a production bundle.
- **Files:** `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`
- **Dependencies:** none
- **Effort:** S

### T2 — Install and configure MUI v5 dependencies

- **Description:** Install `@mui/material`, `@emotion/react`,
  `@emotion/styled`, and `@mui/icons-material`. Add a `ThemeProvider` wrapper
  and `CssBaseline` in `main.tsx`.
- **Files:** `package.json`, `src/theme.ts`, `src/main.tsx`
- **Dependencies:** T1
- **Effort:** S

### T3 — Define shared types and constants

- **Description:** Create the `Task`, `TaskStatus`, `Action` types and
  `COLUMN_ORDER`, `COLUMN_LABELS` constants exactly as specified in
  `design.md` §4.2.
- **Files:** `src/types/task.ts`
- **Dependencies:** T1
- **Effort:** S

### T4 — Implement localStorage utility helpers

- **Description:** Create `storage.ts` with the storage key constant
  (`task-dashboard:tasks`) and `readTasks()` / `writeTasks()` helper functions.
  `readTasks` must return `[]` on null or parse failure. `writeTasks` must
  catch and log errors without throwing.
- **Files:** `src/utils/storage.ts`
- **Dependencies:** T3
- **Effort:** S

---

## Phase 2: State Management Layer

Build the reducer, context provider, and persistence hook. After this phase the
app has a working state store (testable in isolation) but no UI.

### T5 — Implement the pure task reducer

- **Description:** Create `taskReducer` handling `ADD_TASK`, `EDIT_TASK`,
  `DELETE_TASK`, and `MOVE_TASK`. Use immutable updates. `ADD_TASK` generates
  `id` via `crypto.randomUUID()` and `createdAt` via
  `new Date().toISOString()`, sets `status` to `"todo"`. `EDIT_TASK` preserves
  `status` and `createdAt`. Unknown ids are no-ops.
- **Files:** `src/context/taskReducer.ts`
- **Dependencies:** T3
- **Effort:** M

### T6 — Implement the useLocalStorage hook

- **Description:** Create a generic `useLocalStorage<T>(key, initialValue)` hook
  that reads on init and writes via `useEffect` on value change. Use the
  `storage.ts` helpers for read/write. Return `[value, setValue]`.
- **Files:** `src/hooks/useLocalStorage.ts`
- **Dependencies:** T4
- **Effort:** M

### T7 — Implement TaskContext provider and consumer hook

- **Description:** Create `TaskProvider` that initializes state from
  `localStorage` (via `useLocalStorage` or a lazy `useReducer` initializer),
  wires `useReducer` with `taskReducer`, and exposes `{ tasks, addTask,
  editTask, deleteTask, moveTask }` through context. Export a `useTasks()` hook
  that throws if used outside the provider.
- **Files:** `src/context/TaskContext.tsx`
- **Dependencies:** T5, T6
- **Effort:** M

---

## Phase 3: UI Components

Build all presentational and container components. Each component is a single
file per the file structure in `design.md` §7.

### T8 — Implement ConfirmDialog component

- **Description:** Generic confirmation dialog using MUI `Dialog`,
  `DialogTitle`, `DialogContent`, `DialogActions`. Props: `open`, `title`,
  `message`, `onConfirm`, `onCancel`. Cancel and Confirm buttons trigger the
  respective callbacks.
- **Files:** `src/components/ConfirmDialog.tsx`
- **Dependencies:** T2
- **Effort:** S

### T9 — Implement TaskDialog component (create/edit)

- **Description:** MUI `Dialog` with two `TextField`s (title required,
  description optional multiline). Mode: create when `task` prop is absent,
  edit when present (pre-fill fields). Local form state reset on open. Save
  button disabled when title is whitespace-only. On Save calls `onSubmit({ id?,
  title, description })`.
- **Files:** `src/components/TaskDialog.tsx`
- **Dependencies:** T2, T3
- **Effort:** M

### T10 — Implement AppBar component

- **Description:** MUI `AppBar` + `Toolbar` with a `Typography` title
  ("Task Dashboard") and a `Button` ("Add Task") aligned to the right. Props:
  `onAddClick`. Stateless.
- **Files:** `src/components/AppBar.tsx`
- **Dependencies:** T2
- **Effort:** S

### T11 — Implement TaskCard component

- **Description:** MUI `Card` + `CardContent` showing task title and (if
  present) description. An `IconButton` (MoreVert) opens a `Menu` with items:
  "Edit", "Move To ▸ {To Do, In Progress, Done}", "Delete". Props: `task`,
  `onEdit(task)`, `onDelete(task)`, `onMove(id, status)`. Move items call
  `onMove` directly; Edit and Delete delegate to parent callbacks.
- **Files:** `src/components/TaskCard.tsx`
- **Dependencies:** T2, T3
- **Effort:** M

### T12 — Implement KanbanColumn component

- **Description:** MUI `Paper` + `Typography` (column title) + `Stack`
  (vertical, spacing). Props: `title`, `status`, `tasks`, plus `onEdit`,
  `onDelete`, `onMove` forwarded to each `TaskCard`. Empty column renders only
  the header. Apply status-based color via `sx`.
- **Files:** `src/components/KanbanColumn.tsx`
- **Dependencies:** T11
- **Effort:** S

### T13 — Implement KanbanBoard component (container + dialog orchestration)

- **Description:** Reads `tasks` from `TaskContext` via `useTasks()`. Partitions
  tasks by status and renders three `KanbanColumn` instances using
  `COLUMN_ORDER` / `COLUMN_LABELS`. Manages `TaskDialog` state (open, editing
  task) and `ConfirmDialog` state (delete target). Wires `addTask`/`editTask`/
  `deleteTask`/`moveTask` from context to dialog submit handlers and card
  callbacks. Layout via MUI `Box` (flex, gap, horizontal scroll on overflow).
- **Files:** `src/components/KanbanBoard.tsx`
- **Dependencies:** T7, T8, T9, T12
- **Effort:** L

---

## Phase 4: Application Assembly

Wire everything together into a runnable application.

### T14 — Implement App root component

- **Description:** Create `App.tsx` that renders `AppBar` (with `onAddClick`
  opening the TaskDialog — note: dialog state lives in KanbanBoard, so App
  delegates the add-task trigger; alternatively lift dialog state to App per
  implementation preference) and `KanbanBoard`. Ensure layout fills the
  viewport below the AppBar.
- **Files:** `src/App.tsx`
- **Dependencies:** T10, T13
- **Effort:** S

### T15 — Wire main.tsx entry point

- **Description:** In `main.tsx`, mount `ThemeProvider` (from `theme.ts`) →
  `CssBaseline` → `TaskProvider` → `App` into the root DOM node. Verify the app
  renders an empty board on first load (no localStorage data).
- **Files:** `src/main.tsx`
- **Dependencies:** T2, T7, T14
- **Effort:** S

---

## Phase 5: Verification

### T16 — End-to-end manual verification

- **Description:** Verify all acceptance criteria from `spec.md` §3: add task,
  edit task, delete task (with confirm), move task between all columns, reload
  page and confirm persistence, corrupt localStorage manually and confirm
  graceful fallback to empty board.
- **Files:** none (manual)
- **Dependencies:** T15
- **Effort:** M

---

## Task Dependency Graph

```
T1 ──┬──> T2 ──┬──> T8 ──────────────────────────┐
     │         │                                 │
     ├──> T3 ──┼──> T5 ──┐                       │
     │         │          │                       │
     │         ├──> T9 ───┼───────────┐           │
     │         │          │           │           │
     │         └──> T10 ──┼───────┐   │           │
     │                    │       │   │           │
     └──> T4 ──> T6 ──────┼──> T7 ─┼──> T13 ─────┼──> T14 ──> T15 ──> T16
                          │       │               │
                          │       │               │
                          └──> T11 ──> T12 ───────┘
```

## Summary

| Phase | Tasks          | Purpose                                      |
|-------|----------------|----------------------------------------------|
| 1     | T1–T4          | Project skeleton, deps, types, storage utils |
| 2     | T5–T7          | Reducer, localStorage hook, context provider |
| 3     | T8–T13         | All UI components (dialogs, cards, board)    |
| 4     | T14–T15        | App assembly and entry point wiring          |
| 5     | T16            | End-to-end verification against spec ACs     |

**Total tasks:** 16
**Estimated effort:** 6×S + 7×M + 1×L + 2×S(verify) ≈ 2–3 developer-days