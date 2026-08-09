import { AppBar as MuiAppBar, Button, Toolbar, Typography } from "@mui/material";

interface AppBarProps {
  onAddClick: () => void;
}

export function AppBar({ onAddClick }: AppBarProps): JSX.Element {
  return (
    <MuiAppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="h1" sx={{ flexGrow: 1 }}>
          Task Dashboard
        </Typography>
        <Button color="inherit" variant="outlined" onClick={onAddClick}>
          Add Task
        </Button>
      </Toolbar>
    </MuiAppBar>
  );
}