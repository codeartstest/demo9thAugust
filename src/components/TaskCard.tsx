import { useState, type MouseEvent } from "react";
import {
  Box,
  Card,
  CardContent,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import DriveFileMoveIcon from "@mui/icons-material/DriveFileMove";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import type { Task, TaskStatus } from "../types/task";
import { COLUMN_LABELS, COLUMN_ORDER } from "../types/task";

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onMove: (id: string, status: TaskStatus) => void;
}

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onMove,
}: TaskCardProps): JSX.Element {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [subMenuAnchor, setSubMenuAnchor] = useState<HTMLElement | null>(null);

  const handleOpenMenu = (event: MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setMenuAnchor(null);
    setSubMenuAnchor(null);
  };

  const handleOpenSubMenu = (event: MouseEvent<HTMLElement>) => {
    setSubMenuAnchor(event.currentTarget);
  };

  const handleCloseSubMenu = () => {
    setSubMenuAnchor(null);
  };

  const handleEdit = () => {
    handleCloseMenu();
    onEdit(task);
  };

  const handleDelete = () => {
    handleCloseMenu();
    onDelete(task);
  };

  const handleMove = (status: TaskStatus) => {
    handleCloseMenu();
    onMove(task.id, status);
  };

  return (
    <Card sx={{ width: "100%" }}>
      <CardContent>
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
          <Typography
            variant="subtitle1"
            component="h3"
            fontWeight={600}
            sx={{ flexGrow: 1, wordBreak: "break-word" }}
          >
            {task.title}
          </Typography>
          <IconButton size="small" onClick={handleOpenMenu} sx={{ mt: -0.5 }}>
            <MoreVertIcon fontSize="small" />
          </IconButton>
        </Box>
        {task.description && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mt: 0.5,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {task.description}
          </Typography>
        )}
      </CardContent>
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleCloseMenu}
      >
        <MenuItem onClick={handleEdit}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleOpenSubMenu}>
          <ListItemIcon>
            <DriveFileMoveIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Move To</ListItemText>
        </MenuItem>
        <Menu
          anchorEl={subMenuAnchor}
          open={Boolean(subMenuAnchor)}
          onClose={handleCloseSubMenu}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "left" }}
        >
          {COLUMN_ORDER.map((status) => (
            <MenuItem
              key={status}
              onClick={() => handleMove(status)}
              disabled={status === task.status}
            >
              <ListItemIcon>
                <ArrowForwardIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>{COLUMN_LABELS[status]}</ListItemText>
            </MenuItem>
          ))}
        </Menu>
        <Divider />
        <MenuItem onClick={handleDelete}>
          <ListItemIcon>
            <DeleteIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>
    </Card>
  );
}
