import { Paper, Stack, Typography } from "@mui/material";
import type { Task, TaskStatus } from "../types/task";
import { TaskCard } from "./TaskCard";

interface KanbanColumnProps {
  title: string;
  status: TaskStatus;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onMove: (id: string, status: TaskStatus) => void;
}

function columnAccent(status: TaskStatus): string {
  switch (status) {
    case "todo":
      return "#9e9e9e";
    case "in-progress":
      return "#1976d2";
    case "done":
      return "#2e7d32";
    default:
      return "#9e9e9e";
  }
}

export function KanbanColumn({
  title,
  status,
  tasks,
  onEdit,
  onDelete,
  onMove,
}: KanbanColumnProps): JSX.Element {
  const accent = columnAccent(status);

  return (
    <Paper
      elevation={1}
      sx={{
        flex: "1 1 0",
        minWidth: 280,
        maxWidth: 360,
        display: "flex",
        flexDirection: "column",
        borderTop: `4px solid ${accent}`,
        bgcolor: "background.default",
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2, py: 1.5 }}
      >
        <Typography variant="h6" component="h2" sx={{ color: accent }}>
          {title}
        </Typography>
        <Typography
          variant="subtitle2"
          sx={{
            color: "common.white",
            bgcolor: accent,
            borderRadius: 999,
            px: 1.25,
            py: 0.25,
            minWidth: 28,
            textAlign: "center",
          }}
        >
          {tasks.length}
        </Typography>
      </Stack>
      <Stack spacing={1.5} sx={{ px: 1.5, pb: 2, overflowY: "auto" }}>
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onEdit={onEdit}
            onDelete={onDelete}
            onMove={onMove}
          />
        ))}
      </Stack>
    </Paper>
  );
}