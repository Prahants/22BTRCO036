import { useState, useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import Header from './components/Header';
import AppRoutes from './routes';
import { lightTheme, darkTheme } from './theme';
import { MockApiAdapter } from './api';
import { LocalStorageAdapter } from './api/persistence';
import { logger } from './api/logger';
import { Log, setAccessToken } from './utils/logger';

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [api] = useState(() => {
    const persistence = new LocalStorageAdapter();
    return new MockApiAdapter(persistence);
  });

  useEffect(() => {
    // Set access token for logging middleware (hardcoded for testing)
    setAccessToken("test_access_token_12345");
    
    // Log app initialization
    Log("frontend", "info", "page", "App initialized successfully");
    Log("frontend", "info", "component", "Theme provider and router setup complete");
  }, []);

  const handleToggleDarkMode = () => {
    setDarkMode(!darkMode);
    
    // Log theme toggle using the new middleware
    Log("frontend", "info", "component", `Theme toggled to ${!darkMode ? 'dark' : 'light'} mode`);
    
    try {
      logger.info('Theme toggled', { darkMode: !darkMode });
    } catch (error) {
      // Don't break the UI if logging fails
      if (process.env.NODE_ENV === 'development') {
        console.warn(`Logging failed for action: theme-toggle`, error);
      }
    }
  };

  return (
    <ThemeProvider theme={darkMode ? darkTheme : lightTheme}>
      <CssBaseline />
      <Router>
        <Header 
          darkMode={darkMode} 
          onToggleDarkMode={handleToggleDarkMode} 
        />
        <Box component="main" sx={{ flex: 1, minHeight: 'calc(100vh - 64px)' }}>
          <AppRoutes api={api} />
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;