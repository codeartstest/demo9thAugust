import { useState } from "react";
import { Box } from "@mui/material";
import { AppBar } from "./components/AppBar";
import { KanbanBoard } from "./components/KanbanBoard";
import { TaskDialog } from "./components/TaskDialog";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { useTasks } from "./context/TaskContext";
import type { Task } from "./types/task";

export function App(): JSX.Element {
  const { addTask, editTask, deleteTask, moveTask } = useTasks();

  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  const handleAddClick = () => {
    setEditingTask(null);
    setTaskDialogOpen(true);
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setTaskDialogOpen(true);
  };

  const handleDelete = (task: Task) => {
    setDeleteTarget(task);
  };

  const handleTaskDialogClose = () => {
    setTaskDialogOpen(false);
    setEditingTask(null);
  };

  const handleTaskDialogSubmit = (payload: {
    id?: string;
    title: string;
    description?: string;
  }) => {
    if (payload.id) {
      editTask(payload.id, payload.title, payload.description);
    } else {
      addTask(payload.title, payload.description);
    }
    handleTaskDialogClose();
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      deleteTask(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  const handleCancelDelete = () => {
    setDeleteTarget(null);
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <AppBar onAddClick={handleAddClick} />
      <Box sx={{ flex: 1, position: "relative" }}>
        <KanbanBoard onEdit={handleEdit} onDelete={handleDelete} onMove={moveTask} />
      </Box>
      <TaskDialog
        open={taskDialogOpen}
        task={editingTask}
        onClose={handleTaskDialogClose}
        onSubmit={handleTaskDialogSubmit}
      />
      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Task"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"? This action cannot be undone.`
            : ""
        }
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </Box>
  );
}