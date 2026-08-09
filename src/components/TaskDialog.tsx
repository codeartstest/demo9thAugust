import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import type { Task } from "../types/task";

interface TaskDialogSubmitPayload {
  id?: string;
  title: string;
  description?: string;
}

interface TaskDialogProps {
  open: boolean;
  task?: Task | null;
  onClose: () => void;
  onSubmit: (payload: TaskDialogSubmitPayload) => void;
}

export function TaskDialog({
  open,
  task,
  onClose,
  onSubmit,
}: TaskDialogProps): JSX.Element {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (open) {
      setTitle(task?.title ?? "");
      setDescription(task?.description ?? "");
    }
  }, [open, task]);

  const trimmedTitle = title.trim();
  const isSaveDisabled = trimmedTitle.length === 0;

  const handleSubmit = () => {
    if (isSaveDisabled) {
      return;
    }
    const desc = description.trim();
    onSubmit({
      id: task?.id,
      title: trimmedTitle,
      description: desc.length > 0 ? desc : undefined,
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{task ? "Edit Task" : "Add Task"}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="Title"
          fullWidth
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          error={title.length > 0 && trimmedTitle.length === 0}
          helperText={
            title.length > 0 && trimmedTitle.length === 0
              ? "Title is required"
              : ""
          }
          sx={{ mb: 2 }}
        />
        <TextField
          margin="dense"
          label="Description (optional)"
          fullWidth
          multiline
          minRows={3}
          maxRows={6}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          color="primary"
          variant="contained"
          disabled={isSaveDisabled}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}