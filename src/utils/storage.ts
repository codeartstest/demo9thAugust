import type { Task } from "../types/task";

export const STORAGE_KEY = "task-dashboard:tasks";

export function readTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed as Task[];
  } catch {
    return [];
  }
}

export function writeTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Failed to write tasks to localStorage:", error);
  }
}