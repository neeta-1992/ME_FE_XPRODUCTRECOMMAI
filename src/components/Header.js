import { AppBar, Box, Button, IconButton, Toolbar, Typography } from '@mui/material';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import { Link, useLocation } from 'react-router-dom';

export default function Header({ mode, onToggleTheme }) {
  const onHistory = useLocation().pathname === '/history';
  return (
    <AppBar position="static" color="primary">
      <Toolbar sx={{ flexWrap: 'wrap', gap: 1, py: 1 }}>
        <Typography
          component="h1"
          sx={{ flexGrow: 1, fontWeight: 700, fontSize: { xs: '1.1rem', sm: '1.5rem' } }}
        >
          Product Recommendation AI
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Button component={Link} to={onHistory ? '/' : '/history'} color="inherit" variant="outlined">
            {onHistory ? 'Back to Chat' : 'Past Conversations'}
          </Button>
          <IconButton color="inherit" onClick={onToggleTheme} aria-label="Toggle theme">
            {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
