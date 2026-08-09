# Task Management Dashboard (Kanban) — Design

**Date:** 2026-08-09
**Status:** Approved
**Azure DevOps:** Epic 181 | Task 183 | Issue 184 | Project: 9thAugust
**Design Type:** HOW to build (architecture & implementation approach)
**Source:** Approved brainstorming design (2026-08-09)

---

## 1. Implementation Model

### 1.1 Context View

A single-page React application runs entirely in the browser. It owns all task
state in memory via React Context + `useReducer` and mirrors that state to
`localStorage` on every mutation. There is no server round-trip at any point.

```
+-----------------------------------------------------------------------+
|                          Browser (Single Page)                        |
|                                                                       |
|  +-------------------+     +--------------------------------------+    |
|  |  React UI Layer   |     |  State Layer                         |    |
|  |  (MUI Components) | <-- |  TaskContext + useReducer            |    |
|  |                   |     |    |                                 |    |
|  |  AppBar           |     |    v                                 |    |
|  |  KanbanBoard      |     |  taskReducer (pure)                  |    |
|  |  KanbanColumn     |     |    |                                 |    |
|  |  TaskCard         |     |    v                                 |    |
|  |  TaskDialog       |     |  useLocalStorage (effect)            |    |
|  |  ConfirmDialog    |     |    |                                 |    |
|  +-------------------+     |    v                                 |    |
|                            |  localStorage  <---- read/write ----+    |
|                            +--------------------------------------+    |
+-----------------------------------------------------------------------+
```

### 1.2 Service / Component Overall Architecture

```
main.tsx
  └─ ThemeProvider (MUI createTheme)
      └─ CssBaseline
          └─ TaskProvider  (Context + useReducer + useLocalStorage)
              └─ App
                  ├─ AppBar              — header + "Add Task" button
                  └─ KanbanBoard         — 3-column flex container
                      ├─ KanbanColumn (To Do)
                      │   └─ TaskCard[]
                      ├─ KanbanColumn (In Progress)
                      │   └─ TaskCard[]
                      └─ KanbanColumn (Done)
                          └─ TaskCard[]

  Dialogs (rendered on demand):
  ├─ TaskDialog      — create / edit form
  └─ ConfirmDialog   — delete confirmation
```

### 1.3 Implementation Design Documents

This design document is the single source of truth for the implementation
approach. It is consumed by `tasks.md` which breaks the work into ordered,
dependency-aware implementation tasks.

---

## 2. Technology Stack

| Layer            | Technology                                                         |
|------------------|--------------------------------------------------------------------|
| Build tool       | Vite 5                                                             |
| Framework        | React 18                                                           |
| Language         | TypeScript 5                                                       |
| UI library       | MUI v5 (`@mui/material`, `@emotion/react`, `@emotion/styled`)      |
| State management | React Context + `useReducer` (no external store: no Redux/Zustand) |
| Persistence      | Browser `localStorage` (key: `task-dashboard:tasks`)               |
| ID generation    | `crypto.randomUUID()`                                              |
| Styling          | MUI `sx` prop + layout components (`Stack`, `Box`, `Paper`)        |

**Rationale:** MUI v5 provides all required primitives (AppBar, Card, Dialog,
Menu, TextField) so no custom CSS files are needed. Context + useReducer is
sufficient for a single-domain store without the overhead of an external state
library. localStorage gives zero-config persistence appropriate for a
frontend-only single-user app.

---

## 3. Interface Design

### 3.1 Overall Design

The application exposes no external API. All "interfaces" are internal React
component contracts (props) and the reducer action protocol. The only external
boundary is the `localStorage` read/write performed by the `useLocalStorage`
hook.

### 3.2 Component Contract Inventory

| Component        | Props                                                                 | Internal State                          | Renders Children               |
|------------------|-----------------------------------------------------------------------|-----------------------------------------|-------------------------------|
| `AppBar`         | `onAddClick: () => void`                                              | none                                    | none                          |
| `KanbanBoard`    | none (reads from `TaskContext`)                                       | none                                    | `KanbanColumn` × 3            |
| `KanbanColumn`   | `title: string`, `status: TaskStatus`, `tasks: Task[]`                | none                                    | `TaskCard[]`                  |
| `TaskCard`       | `task: Task`                                                          | move menu anchor                        | none                          |
| `TaskDialog`     | `open: boolean`, `task?: Task` (edit mode), `onClose`, `onSubmit`     | `title`, `description` form fields      | none                          |
| `ConfirmDialog`  | `open: boolean`, `title: string`, `message: string`, `onConfirm`, `onCancel` | none                              | none                          |

### 3.3 Reducer Action Protocol

The `TaskContext` exposes a `dispatch` function accepting the following actions.
The reducer is a pure function: `(state: Task[], action: Action) => Task[]`.

| Action        | Payload                                                        | Effect                                                        |
|---------------|----------------------------------------------------------------|---------------------------------------------------------------|
| `ADD_TASK`    | `{ title: string; description?: string }`                      | Appends a new task with status "todo", generated id & timestamp |
| `EDIT_TASK`   | `{ id: string; title: string; description?: string }`          | Updates title & description of the matching task; preserves status, createdAt |
| `DELETE_TASK` | `{ id: string }`                                               | Removes the task with the given id                            |
| `MOVE_TASK`   | `{ id: string; status: TaskStatus }`                           | Updates the status of the matching task                       |

---

## 4. Data Model

### 4.1 Design Goals

- Single source of truth: the in-memory `Task[]` held by `TaskContext`.
- `localStorage` is a mirror/cache, never read mid-session except on init.
- Immutable updates in the reducer to keep React re-renders predictable.
- All mutations flow through `dispatch`; components never mutate state directly.

### 4.2 Model Implementation

```typescript
// src/types/task.ts

export type TaskStatus = "todo" | "in-progress" | "done";

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  createdAt: string; // ISO 8601
}

export type Action =
  | { type: "ADD_TASK"; payload: { title: string; description?: string } }
  | { type: "EDIT_TASK"; payload: { id: string; title: string; description?: string } }
  | { type: "DELETE_TASK"; payload: { id: string } }
  | { type: "MOVE_TASK"; payload: { id: string; status: TaskStatus } };

export const COLUMN_ORDER: TaskStatus[] = ["todo", "in-progress", "done"];

export const COLUMN_LABELS: Record<TaskStatus, string> = {
  "todo": "To Do",
  "in-progress": "In Progress",
  "done": "Done",
};
```

### 4.3 State Shape

The context value shape consumed by components:

```typescript
interface TaskContextValue {
  tasks: Task[];
  addTask: (title: string, description?: string) => void;
  editTask: (id: string, title: string, description?: string) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, status: TaskStatus) => void;
}
```

`addTask`, `editTask`, `deleteTask`, `moveTask` are thin wrappers around
`dispatch` provided for ergonomic consumption by components.

---

## 5. Data Flow

### 5.1 Initialization Flow

```
main.tsx mounts
  -> ThemeProvider wraps app
  -> TaskProvider mounts
       -> useLocalStorage("task-dashboard:tasks", []) runs
            -> reads localStorage
            -> parse OK?  -> initial state = parsed tasks
            -> parse fail -> initial state = []
       -> useReducer(taskReducer, initial state)
       -> provides { tasks, addTask, ... } via context
  -> App renders
       -> KanbanBoard reads tasks from context
       -> distributes tasks to 3 KanbanColumns by status
```

### 5.2 Mutation Flow (example: Add Task)

```
User clicks "Add Task" (AppBar)
  -> App sets taskDialogOpen = true, editingTask = null
  -> TaskDialog opens (create mode)
User enters title, optional description, clicks Save
  -> TaskDialog validates title non-empty
  -> calls addTask(title, description)
       -> dispatch({ type: "ADD_TASK", payload: { title, description } })
       -> taskReducer appends new Task { id: crypto.randomUUID(), status: "todo", createdAt: new Date().toISOString(), ... }
       -> state updates -> TaskProvider re-renders
       -> useLocalStorage effect fires (state changed) -> writes to localStorage
  -> App sets taskDialogOpen = false
  -> TaskDialog closes
  -> KanbanBoard re-renders with new task in "To Do" column
```

### 5.3 Persistence Strategy

- **Read:** Once, synchronously, during `TaskProvider` initialization via the
  `useLocalStorage` initializer function passed to `useReducer`.
- **Write:** On every state change, via a `useEffect` in `TaskProvider` that
  watches `tasks` and writes the serialized array to `localStorage`.
- **Key:** `task-dashboard:tasks`
- **Format:** `JSON.stringify(Task[])`.
- **Failure handling:** Write failures are caught and logged to console; the
  in-memory state remains authoritative so the current session is unaffected.
  Corrupt/unparseable data on read falls back to an empty array.

---

## 6. Component Design

### 6.1 AppBar (`src/components/AppBar.tsx`)

- MUI `AppBar` + `Toolbar` + `Typography` (title) + `Button` ("Add Task").
- Stateless; receives `onAddClick` callback.
- Title: "Task Dashboard".

### 6.2 KanbanBoard (`src/components/KanbanBoard.tsx`)

- MUI `Box` with `display: flex`, `gap`, horizontal scroll on overflow.
- Reads `tasks` from `TaskContext`.
- Partitions tasks by status and renders three `KanbanColumn` instances using
  `COLUMN_ORDER` and `COLUMN_LABELS`.
- Manages `TaskDialog` (open/close, create vs edit mode) and `ConfirmDialog`
  (delete target) state at this level so cards stay presentational.

### 6.3 KanbanColumn (`src/components/KanbanColumn.tsx`)

- MUI `Paper` + `Typography` (column title) + `Stack` (vertical list of cards).
- Props: `title`, `status`, `tasks`.
- Renders one `TaskCard` per task. Empty column shows only the header.

### 6.4 TaskCard (`src/components/TaskCard.tsx`)

- MUI `Card` + `CardContent` + `IconButton` (MoreVert icon) + `Menu`.
- Displays task title (and description if present, truncated).
- Menu items: "Edit", "Move To > {To Do, In Progress, Done}", "Delete".
- "Edit" → opens TaskDialog in edit mode (callback to parent).
- "Move To" → calls `moveTask` from context.
- "Delete" → opens ConfirmDialog (callback to parent).

### 6.5 TaskDialog (`src/components/TaskDialog.tsx`)

- MUI `Dialog` + `TextField` (title, required) + `TextField` (description,
  optional, multiline) + `Button` (Cancel, Save).
- Mode determined by presence of `task` prop: present → edit (pre-filled),
  absent → create (empty fields).
- Local state for form fields; resets when dialog opens.
- Save disabled when title is empty/whitespace.
- On Save: calls `onSubmit` with title + description; parent dispatches.

### 6.6 ConfirmDialog (`src/components/ConfirmDialog.tsx`)

- MUI `Dialog` + `DialogTitle` + `DialogContent` (message) + `DialogActions`
  (Cancel, Confirm).
- Generic/reusable: props drive title, message, and callbacks.
- Used for delete confirmation.

---

## 7. File Structure

```
src/
├── main.tsx                      # Vite entry; mounts ThemeProvider + App
├── App.tsx                       # Layout: AppBar + KanbanBoard
├── theme.ts                      # MUI theme config (createTheme)
├── types/
│   └── task.ts                   # Task, TaskStatus, Action, column constants
├── context/
│   ├── TaskContext.tsx           # Provider + useContext hook + action wrappers
│   └── taskReducer.ts            # Pure reducer: (state, action) => state
├── hooks/
│   └── useLocalStorage.ts        # Generic localStorage read/write hook
├── components/
│   ├── AppBar.tsx                # Header + Add Task button
│   ├── KanbanBoard.tsx           # 3-column container + dialog orchestration
│   ├── KanbanColumn.tsx          # Single column with task list
│   ├── TaskCard.tsx              # Task display + action menu
│   ├── TaskDialog.tsx            # Create/edit form dialog
│   └── ConfirmDialog.tsx         # Generic confirmation dialog
└── utils/
    └── storage.ts                # localStorage key constant + read/write helpers
```

---

## 8. Styling Approach

- **No custom CSS files.** All styling via MUI `sx` prop and layout components
  (`Stack`, `Box`, `Paper`, `Grid` if needed).
- **Theme** centralized in `src/theme.ts` via `createTheme` (primary/secondary
  palette, typography). Consumed by `ThemeProvider` in `main.tsx`.
- **CssBaseline** applied for consistent cross-browser baseline styles.
- Column color differentiation via MUI palette (e.g., To Do = default, In
  Progress = primary, Done = success) applied through `sx` on `Paper`.

---

## 9. Error Handling

| Scenario                              | Handling                                                    |
|---------------------------------------|-------------------------------------------------------------|
| localStorage read returns null        | Initialize with empty task list                             |
| localStorage read returns unparseable | Catch JSON.parse error, initialize with empty task list     |
| localStorage write throws (quota)     | Catch error, log to console, keep in-memory state intact    |
| Task title empty on submit            | Disable Save button; no dispatch fired                      |
| Edit/Move/Delete on non-existent id   | Reducer no-ops (task not found); state unchanged            |

---

## 10. Out of Scope (Design)

Reiterated from the specification to bound the implementation:

- No backend, API, or database.
- No drag-and-drop (move via menu only).
- No authentication or multi-user.
- No priorities, due dates, categories, search, or filters.
- No routing (single page).
- No external state library (Redux/Zustand) — Context + useReducer only.
- No custom CSS — MUI `sx` only.