import type { Action, Task } from "../types/task";

export function taskReducer(state: Task[], action: Action): Task[] {
  switch (action.type) {
    case "ADD_TASK": {
      const newTask: Task = {
        id: crypto.randomUUID(),
        title: action.payload.title,
        description: action.payload.description,
        status: "todo",
        createdAt: new Date().toISOString(),
      };
      return [...state, newTask];
    }
    case "EDIT_TASK": {
      return state.map((task) =>
        task.id === action.payload.id
          ? {
              ...task,
              title: action.payload.title,
              description: action.payload.description,
            }
          : task,
      );
    }
    case "DELETE_TASK": {
      return state.filter((task) => task.id !== action.payload.id);
    }
    case "MOVE_TASK": {
      return state.map((task) =>
        task.id === action.payload.id
          ? { ...task, status: action.payload.status }
          : task,
      );
    }
    default:
      return state;
  }
}