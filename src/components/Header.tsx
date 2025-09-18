import React, { useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Tooltip,
  Box,
  useTheme,
} from '@mui/material';
import {
  Link as RouterLink,
  useLocation,
} from 'react-router-dom';
import {
  Brightness4,
  Brightness7,
  Link,
  Analytics,
} from '@mui/icons/material';
import { Log } from '../utils/logger';

interface HeaderProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const Header: React.FC<HeaderProps> = ({ darkMode, onToggleDarkMode }) => {
  const theme = useTheme();
  const location = useLocation();

  useEffect(() => {
    Log("frontend", "info", "component", `Header component mounted. Current path: ${location.pathname}`);
  }, [location.pathname]);

  const navItems = [
    { path: '/', label: 'Shorten', icon: <Link /> },
    { path: '/stats', label: 'Statistics', icon: <Analytics /> },
  ];

  return (
    <AppBar 
      position="static" 
      elevation={2}
      sx={{ 
        mb: 3,
        borderRadius: theme.shape.borderRadius,
        backgroundColor: theme.palette.background.paper,
        color: theme.palette.text.primary,
      }}
    >
      <Toolbar>
        <Typography
          variant="h6"
          component="div"
          sx={{ 
            flexGrow: 1, 
            fontWeight: 700,
            color: theme.palette.primary.main,
          }}
        >
          URL Shortener
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {navItems.map((item) => (
            <Button
              key={item.path}
              component={RouterLink}
              to={item.path}
              startIcon={item.icon}
              variant={location.pathname === item.path ? 'contained' : 'text'}
              size="small"
              sx={{
                borderRadius: '12px',
                textTransform: 'none',
                fontWeight: 500,
              }}
            >
              {item.label}
            </Button>
          ))}

          <Tooltip title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
            <IconButton
              onClick={onToggleDarkMode}
              color="inherit"
              sx={{ 
                ml: 1,
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: '12px',
              }}
            >
              {darkMode ? <Brightness7 /> : <Brightness4 />}
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;