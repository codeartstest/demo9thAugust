# Task Management Dashboard (Kanban) — Design

**Date:** 2026-08-09
**Status:** Approved
**Author:** PM Agent (brainstorming)
**Azure DevOps Epic:** 181 | **Task:** 183 | **Issue:** 184

---

## Overview

Frontend-only Kanban task management dashboard. No backend. Tasks persist to
browser `localStorage`. Built with Vite + React 18 + TypeScript + MUI v5.

## Stack

| Layer | Technology |
|-------|-----------|
| Build | Vite 5 |
| Framework | React 18 |
| Language | TypeScript 5 |
| UI | MUI v5 (@mui/material, @emotion/react, @emotion/styled) |
| State | React Context + useReducer (no external store) |
| Persistence | localStorage (key: `task-dashboard:tasks`) |

## Features

- Kanban board with 3 columns: **To Do**, **In Progress**, **Done**
- Add task (dialog with title + optional description)
- Edit task (dialog pre-filled)
- Delete task (with confirmation dialog)
- Move task between columns (via card menu — select target column)
- Auto-persist to localStorage on every state change
- Load from localStorage on app init (empty list if unavailable)

## Architecture

```
App
 └─ ThemeProvider (MUI)
     └─ CssBaseline
         └─ TaskProvider (Context + useReducer)
             └─ Layout
                 ├─ AppBar — title + "Add Task" button
                 └─ KanbanBoard
                     ├─ KanbanColumn (To Do)
                     │   └─ TaskCard[]
                     ├─ KanbanColumn (In Progress)
                     │   └─ TaskCard[]
                     └─ KanbanColumn (Done)
                         └─ TaskCard[]
```

## State

```typescript
type TaskStatus = "todo" | "in-progress" | "done";

interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  createdAt: string;
}

type Action =
  | { type: "ADD_TASK"; payload: { title: string; description?: string } }
  | { type: "DELETE_TASK"; payload: { id: string } }
  | { type: "MOVE_TASK"; payload: { id: string; status: TaskStatus } }
  | { type: "EDIT_TASK"; payload: { id: string; title: string; description?: string } };
```

## Components

| Component | MUI Base | Responsibility |
|-----------|----------|----------------|
| `AppBar` | AppBar + Toolbar + Button | Header, "Add Task" button |
| `KanbanBoard` | Box (flex) | 3-column layout container |
| `KanbanColumn` | Paper + Typography + Stack | Single column with title + task list |
| `TaskCard` | Card + CardContent + IconButton | Task title, delete btn, move menu |
| `TaskDialog` | Dialog + TextField + Button | Create/edit task form |
| `ConfirmDialog` | Dialog + Button | Delete confirmation |

## File Structure

```
src/
├── main.tsx
├── App.tsx
├── theme.ts
├── types/
│   └── task.ts
├── context/
│   ├── TaskContext.tsx
│   └── taskReducer.ts
├── hooks/
│   └── useLocalStorage.ts
├── components/
│   ├── AppBar.tsx
│   ├── KanbanBoard.tsx
│   ├── KanbanColumn.tsx
│   ├── TaskCard.tsx
│   ├── TaskDialog.tsx
│   └── ConfirmDialog.tsx
└── utils/
    └── storage.ts
```

## Styling

MUI `sx` prop + layout components (`Stack`, `Box`, `Paper`). No custom CSS
files. Theme centralized in `theme.ts`.

## Out of Scope

- Backend / API
- Drag-and-drop (can add @hello-pangea/dnd later)
- User authentication
- Task priorities, due dates, categories, search
- Multi-user collaboration
- Routing (single page)