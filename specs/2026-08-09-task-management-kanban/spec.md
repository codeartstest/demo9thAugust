# Task Management Dashboard (Kanban) — Specification

**Date:** 2026-08-09
**Status:** Approved
**Azure DevOps:** Epic 181 | Task 183 | Issue 184 | Project: 9thAugust
**Spec Type:** WHAT to build (requirements only)

---

## 1. Purpose

Provide a frontend-only Kanban task management dashboard that allows a single user
to create, edit, delete, and move tasks across three status columns (To Do,
In Progress, Done). All task data persists locally in the user's browser so that
tasks survive page reloads. No backend, no authentication, no multi-user
collaboration.

## 2. User Stories

| ID  | As a…        | I want to…                                              | So that…                                          |
|-----|--------------|---------------------------------------------------------|---------------------------------------------------|
| US1 | user         | view tasks grouped into To Do, In Progress, and Done    | I can see the current state of all work            |
| US2 | user         | add a new task with a title and optional description     | I can capture work items to be done                |
| US3 | user         | edit an existing task's title and description            | I can correct or refine task details               |
| US4 | user         | delete a task after confirming                           | I can remove obsolete or mistaken entries          |
| US5 | user         | move a task to a different status column                | I can reflect progress as work advances            |
| US6 | user         | have my tasks saved automatically                        | I do not lose data when I close or reload the page |
| US7 | user         | see my previously saved tasks when I reopen the app      | my work continues across sessions                  |

## 3. Acceptance Criteria (EARS Format)

### 3.1 Board Display

- **AC1.1** The system shall display a board containing exactly three columns
  labeled "To Do", "In Progress", and "Done".
- **AC1.2** The system shall render every task in the column corresponding to its
  status.
- **AC1.3** When no tasks exist for a given status, the system shall display that
  column with a visible empty state (column header present, no task cards).
- **AC1.4** The system shall display a persistent header containing the
  application title and an "Add Task" action button.

### 3.2 Add Task

- **AC2.1** When the user activates the "Add Task" button, the system shall open a
  dialog containing a title input and an optional description input.
- **AC2.2** The system shall require a non-empty title; the description field is
  optional.
- **AC2.3** When the user submits the add-task dialog with a valid title, the
  system shall create a new task with status "To Do" and close the dialog.
- **AC2.4** If the user submits the add-task dialog with an empty title, the
  system shall prevent creation and indicate that the title is required.
- **AC2.5** When the user cancels the add-task dialog, the system shall close the
  dialog without creating a task.

### 3.3 Edit Task

- **AC3.1** When the user activates the edit action on a task, the system shall
  open a dialog pre-filled with that task's current title and description.
- **AC3.2** When the user submits the edit dialog with a valid non-empty title,
  the system shall update the task's title and description and close the dialog.
- **AC3.3** If the user submits the edit dialog with an empty title, the system
  shall prevent the update and indicate that the title is required.
- **AC3.4** When the user cancels the edit dialog, the system shall close the
  dialog without modifying the task.

### 3.4 Delete Task

- **AC4.1** When the user activates the delete action on a task, the system shall
  open a confirmation dialog identifying the task to be deleted.
- **AC4.2** When the user confirms the deletion, the system shall remove the task
  from the board and close the confirmation dialog.
- **AC4.3** When the user cancels the confirmation dialog, the system shall close
  the dialog without deleting the task.

### 3.5 Move Task

- **AC5.1** When the user activates the move action on a task, the system shall
  present a menu of the three status options (To Do, In Progress, Done).
- **AC5.2** When the user selects a target status that differs from the task's
  current status, the system shall move the task to the selected column.
- **AC5.3** When the user selects a target status equal to the task's current
  status, the system shall leave the task in its current column (no-op).

### 3.6 Persistence

- **AC6.1** When a task is created, edited, deleted, or moved, the system shall
  persist the complete current task list to browser local storage.
- **AC6.2** While the application is initializing, the system shall load the task
  list from browser local storage.
- **AC6.3** If browser local storage does not contain a previously saved task
  list, the system shall initialize with an empty task list.
- **AC6.4** If browser local storage contains data that cannot be parsed as a
  valid task list, the system shall initialize with an empty task list.

## 4. Business Rules

1. **BR1 (Title required):** A task title shall be a non-empty, trimmed string.
   Whitespace-only titles are invalid.
2. **BR2 (Description optional):** A task description is optional. When absent or
   empty, the task is valid.
3. **BR3 (Status domain):** A task status shall be one of exactly three values:
   "To Do", "In Progress", or "Done". No other statuses are permitted.
4. **BR4 (New task default status):** A newly created task shall always start in
   the "To Do" status. The user cannot choose the initial status at creation
   time.
5. **BR5 (Identity):** Each task shall have a unique identifier. No two tasks
   shall share the same identifier.
6. **BR6 (Creation timestamp):** Each task shall record the timestamp of its
   creation. This timestamp is set once at creation and is not modified by
   subsequent edits or moves.
7. **BR7 (Edit scope):** Editing a task modifies only its title and description.
   Editing shall not change the task's status, identifier, or creation timestamp.
8. **BR8 (Move scope):** Moving a task modifies only its status. Moving shall not
   change the task's title, description, identifier, or creation timestamp.

## 5. Data Constraints (Logical)

### 5.1 Task

1. **id:** Unique, non-empty identifier. Immutable after creation.
2. **title:** Non-empty trimmed string. Maximum length 200 characters.
3. **description:** Optional string. Maximum length 1000 characters when present.
4. **status:** One of {"todo", "in-progress", "done"}. Mutable via move action
   only.
5. **createdAt:** ISO 8601 timestamp string. Immutable after creation.

## 6. Roles & Boundaries

### 6.1 Actors

- **Single User:** The sole human actor who creates, edits, deletes, and moves
  tasks. There is no concept of multiple users or shared boards.

### 6.2 External Systems

- **Browser Local Storage:** The only external persistence store. The system
  reads from it on initialization and writes to it on every state change. No
  network calls, no remote API, no database.

### 6.3 Interaction Context

```
+-------------------+        read (on init)        +----------------------+
|                   | <--------------------------- |                      |
|  Browser Local    |                              |  Task Management     |
|  Storage          | ---------------------------> |  Dashboard (Kanban)  |
|                   |   write (on every change)    |                      |
+-------------------+                              +----------------------+
                                                          ^
                                                          |  create / edit /
                                                          |  delete / move
                                                          v
                                                   +----------------------+
                                                   |   Single User        |
                                                   +----------------------+
```

## 7. DFX Constraints

### 7.1 Performance

- The system shall render the board and all task cards within 1 second for a
  task list of up to 500 tasks.
- Persistence writes to local storage shall complete synchronously and shall not
  block the UI render of the triggering action.

### 7.2 Reliability

- The system shall not lose in-memory task state if a local-storage write fails;
  the current session continues with the in-memory state.

### 7.3 Compatibility

- The system shall operate in any modern evergreen browser that supports
  `localStorage` and ES2020 (Chrome, Edge, Firefox, Safari latest two versions).

## 8. Out of Scope

The following are explicitly excluded from this specification and shall not be
implemented:

1. Backend server, REST/GraphQL API, or remote database.
2. User authentication, authorization, or sessions.
3. Multi-user collaboration or real-time sync.
4. Drag-and-drop interaction for moving tasks (move is via menu selection only).
5. Task priorities, due dates, labels, categories, or tags.
6. Full-text search or filtering of tasks.
7. Routing or multiple pages (single-page application).
8. Undo/redo of actions.
9. Export/import of task data.
10. Notifications or reminders.