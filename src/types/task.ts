export type TaskStatus = "todo" | "in-progress" | "done";

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  createdAt: string;
}

export type Action =
  | { type: "ADD_TASK"; payload: { title: string; description?: string } }
  | {
      type: "EDIT_TASK";
      payload: { id: string; title: string; description?: string };
    }
  | { type: "DELETE_TASK"; payload: { id: string } }
  | { type: "MOVE_TASK"; payload: { id: string; status: TaskStatus } };

export const COLUMN_ORDER: TaskStatus[] = ["todo", "in-progress", "done"];

export const COLUMN_LABELS: Record<TaskStatus, string> = {
  todo: "To Do",
  "in-progress": "In Progress",
  done: "Done",
};