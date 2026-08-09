import { Box, Typography } from "@mui/material";
import type { Task, TaskStatus } from "../types/task";
import { COLUMN_LABELS, COLUMN_ORDER } from "../types/task";
import { useTasks } from "../context/TaskContext";
import { KanbanColumn } from "./KanbanColumn";

interface KanbanBoardProps {
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onMove: (id: string, status: TaskStatus) => void;
}

export function KanbanBoard({
  onEdit,
  onDelete,
  onMove,
}: KanbanBoardProps): JSX.Element {
  const { tasks } = useTasks();

  const tasksByStatus = (status: TaskStatus): Task[] =>
    tasks.filter((task) => task.status === status);

  return (
    <Box
      sx={{
        display: "flex",
        gap: 2,
        p: 2,
        overflowX: "auto",
        alignItems: "flex-start",
      }}
    >
      {COLUMN_ORDER.map((status) => (
        <KanbanColumn
          key={status}
          title={COLUMN_LABELS[status]}
          status={status}
          tasks={tasksByStatus(status)}
          onEdit={onEdit}
          onDelete={onDelete}
          onMove={onMove}
        />
      ))}
      {tasks.length === 0 && (
        <Typography
          variant="body1"
          color="text.secondary"
          sx={{ position: "absolute", left: "50%", top: "60%", transform: "translate(-50%, -50%)" }}
        >
          No tasks yet. Click "Add Task" to create your first task.
        </Typography>
      )}
    </Box>
  );
}