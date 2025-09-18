import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Snackbar,
  Alert,
} from '@mui/material';
import { MockApiAdapter } from '../api';
import ShortenFormCard from '../components/ShortenFormCard';
import ShortenedList from '../components/ShortenedList';
import { logger, safeLog } from '../api/logger';
import { Log } from '../utils/logger';

interface ShortenPageProps {
  api: MockApiAdapter;
}

interface Notification {
  id: string;
  message: string;
  severity: 'success' | 'error' | 'warning' | 'info';
}

const ShortenPage: React.FC<ShortenPageProps> = ({ api }) => {
  const [urls, setUrls] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    Log("frontend", "info", "page", "ShortenPage component mounted");
  }, []);

  const showNotification = (message: string, severity: Notification['severity']) => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, message, severity }]);
    
    // Auto-remove notification after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(notif => notif.id !== id));
    }, 5000);
  };

  const handleUrlCreated = (shortUrl: any) => {
    setUrls(prev => [shortUrl, ...prev]);
    showNotification('URL shortened successfully!', 'success');
    
    Log("frontend", "info", "page", `URL shortened successfully: ${shortUrl.shortcode}`);
    
    safeLog('url-created', () => {
      logger.info('URL shortened', { 
        shortcode: shortUrl.shortcode, 
        longUrl: shortUrl.longUrl 
      });
    });
  };

  const handleError = (error: Error) => {
    showNotification(error.message, 'error');
    
    Log("frontend", "error", "page", `URL creation failed: ${error.message}`);
    
    safeLog('url-creation-error', () => {
      logger.error('URL creation failed', { error: error.message });
    });
  };

  const handleUrlDeleted = (shortcode: string) => {
    setUrls(prev => prev.filter(url => url.shortcode !== shortcode));
    showNotification('URL deleted successfully!', 'success');
    
    Log("frontend", "info", "page", `URL deleted successfully: ${shortcode}`);
    
    safeLog('url-deleted', () => {
      logger.info('URL deleted', { shortcode });
    });
  };

  return (
    <Container maxWidth="lg">
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h4" gutterBottom>
                Shorten URL
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Create short, memorable links that redirect to your long URLs. 
                Customize shortcodes and set expiration times.
              </Typography>
              
              <ShortenFormCard
                api={api}
                onUrlCreated={handleUrlCreated}
                onError={handleError}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h5" gutterBottom>
                Your Shortened URLs
              </Typography>
              
              {urls.length === 0 ? (
                <Box textAlign="center" py={4}>
                  <Typography variant="body2" color="text.secondary">
                    No URLs shortened yet. Create your first short URL!
                  </Typography>
                </Box>
              ) : (
                <ShortenedList
                  urls={urls}
                  onUrlDeleted={handleUrlDeleted}
                />
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Notifications */}
      <Box sx={{ position: 'fixed', bottom: 16, right: 16, zIndex: 9999 }}>
        {notifications.map((notif) => (
          <Snackbar
            key={notif.id}
            open={true}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          >
            <Alert severity={notif.severity} sx={{ width: '100%' }}>
              {notif.message}
            </Alert>
          </Snackbar>
        ))}
      </Box>
    </Container>
  );
};

export default ShortenPage;