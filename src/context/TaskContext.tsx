import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import type { Task, TaskStatus } from "../types/task";
import { taskReducer } from "./taskReducer";
import { readTasks, writeTasks } from "../utils/storage";

interface TaskContextValue {
  tasks: Task[];
  addTask: (title: string, description?: string) => void;
  editTask: (id: string, title: string, description?: string) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, status: TaskStatus) => void;
}

const TaskContext = createContext<TaskContextValue | null>(null);

export function TaskProvider({ children }: { children: ReactNode }): JSX.Element {
  const [tasks, dispatch] = useReducer(taskReducer, undefined, readTasks);

  useEffect(() => {
    writeTasks(tasks);
  }, [tasks]);

  const value = useMemo<TaskContextValue>(
    () => ({
      tasks,
      addTask: (title, description) =>
        dispatch({ type: "ADD_TASK", payload: { title, description } }),
      editTask: (id, title, description) =>
        dispatch({ type: "EDIT_TASK", payload: { id, title, description } }),
      deleteTask: (id) => dispatch({ type: "DELETE_TASK", payload: { id } }),
      moveTask: (id, status) =>
        dispatch({ type: "MOVE_TASK", payload: { id, status } }),
    }),
    [tasks],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks(): TaskContextValue {
  const context = useContext(TaskContext);
  if (context === null) {
    throw new Error("useTasks must be used within a TaskProvider");
  }
  return context;
}